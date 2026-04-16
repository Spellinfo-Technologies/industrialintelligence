import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * CacheService - Redis-based caching for API responses and computed data
 * 
 * Features:
 * - Configurable TTL per cache type
 * - Tenant-scoped cache keys
 * - Cache invalidation on data changes
 * - Fallback to in-memory when Redis unavailable
 */

export interface CacheOptions {
    ttl?: number; // Time to live in seconds
    prefix?: string;
    tenantScoped?: boolean;
}

const DEFAULT_TTL = 300; // 5 minutes

// Cache key prefixes
export const CACHE_PREFIXES = {
    DASHBOARD: 'dash:',
    KPI: 'kpi:',
    REPORT: 'report:',
    USER: 'user:',
    INDUSTRY: 'industry:',
    REEL_STOCK: 'reel:',
};

// TTL configurations (in seconds)
export const CACHE_TTLS = {
    SHORT: 60,        // 1 minute - real-time data
    MEDIUM: 300,      // 5 minutes - dashboard stats
    LONG: 3600,       // 1 hour - reports
    DAY: 86400,       // 24 hours - static configs
};

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
    private redis: Redis | null = null;
    private inMemoryCache: Map<string, { value: any; expiry: number }> = new Map();
    private isConnected = false;

    constructor(private readonly configService: ConfigService) { }

    async onModuleInit() {
        const redisUrl = this.configService.get<string>('REDIS_URL');

        if (!redisUrl) {
            console.log('[CacheService] No REDIS_URL configured, using in-memory cache');
            return;
        }

        try {
            this.redis = new Redis(redisUrl, {
                maxRetriesPerRequest: 3,
                lazyConnect: true,
            });

            await this.redis.connect();
            this.isConnected = true;
            console.log('[CacheService] Redis connected successfully');
        } catch (error) {
            console.warn('[CacheService] Redis connection failed, using in-memory cache:', error);
            this.redis = null;
        }
    }

    async onModuleDestroy() {
        if (this.redis) {
            await this.redis.quit();
        }
    }

    /**
     * Build cache key with optional tenant scoping
     */
    private buildKey(key: string, options?: CacheOptions, branchId?: string): string {
        const prefix = options?.prefix || '';
        if (options?.tenantScoped && branchId) {
            return `${prefix}${branchId}:${key}`;
        }
        return `${prefix}${key}`;
    }

    /**
     * Get cached value
     */
    async get<T>(key: string, options?: CacheOptions, branchId?: string): Promise<T | null> {
        const cacheKey = this.buildKey(key, options, branchId);

        if (this.isConnected && this.redis) {
            try {
                const value = await this.redis.get(cacheKey);
                if (value) {
                    return JSON.parse(value) as T;
                }
            } catch (error) {
                console.warn('[CacheService] Redis get error:', error);
            }
        }

        // Fallback to in-memory
        const cached = this.inMemoryCache.get(cacheKey);
        if (cached && cached.expiry > Date.now()) {
            return cached.value as T;
        }
        return null;
    }

    /**
     * Set cached value
     */
    async set<T>(
        key: string,
        value: T,
        options?: CacheOptions,
        branchId?: string,
    ): Promise<void> {
        const cacheKey = this.buildKey(key, options, branchId);
        const ttl = options?.ttl || DEFAULT_TTL;

        if (this.isConnected && this.redis) {
            try {
                await this.redis.setex(cacheKey, ttl, JSON.stringify(value));
                return;
            } catch (error) {
                console.warn('[CacheService] Redis set error:', error);
            }
        }

        // Fallback to in-memory
        this.inMemoryCache.set(cacheKey, {
            value,
            expiry: Date.now() + ttl * 1000,
        });
    }

    /**
     * Delete cached value
     */
    async del(key: string, options?: CacheOptions, branchId?: string): Promise<void> {
        const cacheKey = this.buildKey(key, options, branchId);

        if (this.isConnected && this.redis) {
            try {
                await this.redis.del(cacheKey);
            } catch (error) {
                console.warn('[CacheService] Redis del error:', error);
            }
        }

        this.inMemoryCache.delete(cacheKey);
    }

    /**
     * Invalidate all cache for a tenant
     */
    async invalidateTenant(branchId: string): Promise<void> {
        if (this.isConnected && this.redis) {
            try {
                const keys = await this.redis.keys(`*:${branchId}:*`);
                if (keys.length > 0) {
                    await this.redis.del(...keys);
                }
            } catch (error) {
                console.warn('[CacheService] Redis invalidate error:', error);
            }
        }

        // Clear matching in-memory entries
        for (const key of this.inMemoryCache.keys()) {
            if (key.includes(`:${branchId}:`)) {
                this.inMemoryCache.delete(key);
            }
        }
    }

    /**
     * Invalidate by prefix
     */
    async invalidatePrefix(prefix: string, branchId?: string): Promise<void> {
        const pattern = branchId ? `${prefix}${branchId}:*` : `${prefix}*`;

        if (this.isConnected && this.redis) {
            try {
                const keys = await this.redis.keys(pattern);
                if (keys.length > 0) {
                    await this.redis.del(...keys);
                }
            } catch (error) {
                console.warn('[CacheService] Redis invalidate prefix error:', error);
            }
        }

        // Clear matching in-memory entries
        for (const key of this.inMemoryCache.keys()) {
            if (key.startsWith(prefix)) {
                if (!branchId || key.includes(`:${branchId}:`)) {
                    this.inMemoryCache.delete(key);
                }
            }
        }
    }

    /**
     * Get or set pattern - fetch from cache or compute
     */
    async getOrSet<T>(
        key: string,
        factory: () => Promise<T>,
        options?: CacheOptions,
        branchId?: string,
    ): Promise<T> {
        const cached = await this.get<T>(key, options, branchId);
        if (cached !== null) {
            return cached;
        }

        const value = await factory();
        await this.set(key, value, options, branchId);
        return value;
    }

    /**
     * Health check
     */
    async health(): Promise<{ status: string; type: string }> {
        if (this.isConnected && this.redis) {
            try {
                await this.redis.ping();
                return { status: 'ok', type: 'redis' };
            } catch {
                return { status: 'degraded', type: 'in-memory' };
            }
        }
        return { status: 'ok', type: 'in-memory' };
    }
}
