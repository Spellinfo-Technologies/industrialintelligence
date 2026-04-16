import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * PerformanceService - Application performance monitoring
 * 
 * Tracks:
 * - Query latencies
 * - API response times
 * - Cache hit rates
 * - Slow query detection
 */

export interface PerformanceMetrics {
    timestamp: Date;
    apiLatency: LatencyStats;
    dbLatency: LatencyStats;
    cacheHitRate: number;
    slowQueries: SlowQuery[];
    memoryUsage: MemoryUsage;
}

export interface LatencyStats {
    p50: number; // milliseconds
    p95: number;
    p99: number;
    avg: number;
    count: number;
}

export interface SlowQuery {
    query: string;
    duration: number;
    timestamp: Date;
}

export interface MemoryUsage {
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
}

@Injectable()
export class PerformanceService {
    private apiLatencies: number[] = [];
    private dbLatencies: number[] = [];
    private cacheHits = 0;
    private cacheMisses = 0;
    private slowQueries: SlowQuery[] = [];
    private readonly maxSamples = 1000;
    private readonly slowQueryThreshold = 100; // ms

    constructor(private readonly prisma: PrismaService) { }

    /**
     * Record API response time
     */
    recordApiLatency(durationMs: number): void {
        this.apiLatencies.push(durationMs);
        if (this.apiLatencies.length > this.maxSamples) {
            this.apiLatencies.shift();
        }
    }

    /**
     * Record database query time
     */
    recordDbLatency(durationMs: number, query?: string): void {
        this.dbLatencies.push(durationMs);
        if (this.dbLatencies.length > this.maxSamples) {
            this.dbLatencies.shift();
        }

        // Track slow queries
        if (durationMs > this.slowQueryThreshold && query) {
            this.slowQueries.push({
                query: query.substring(0, 200),
                duration: durationMs,
                timestamp: new Date(),
            });
            if (this.slowQueries.length > 50) {
                this.slowQueries.shift();
            }
        }
    }

    /**
     * Record cache hit
     */
    recordCacheHit(): void {
        this.cacheHits++;
    }

    /**
     * Record cache miss
     */
    recordCacheMiss(): void {
        this.cacheMisses++;
    }

    /**
     * Get current performance metrics
     */
    getMetrics(): PerformanceMetrics {
        const now = new Date();
        const memUsage = process.memoryUsage();

        return {
            timestamp: now,
            apiLatency: this.calculateStats(this.apiLatencies),
            dbLatency: this.calculateStats(this.dbLatencies),
            cacheHitRate: this.calculateCacheHitRate(),
            slowQueries: this.slowQueries.slice(-10),
            memoryUsage: {
                heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
                heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
                external: Math.round(memUsage.external / 1024 / 1024),
                rss: Math.round(memUsage.rss / 1024 / 1024),
            },
        };
    }

    /**
     * Calculate latency statistics
     */
    private calculateStats(samples: number[]): LatencyStats {
        if (samples.length === 0) {
            return { p50: 0, p95: 0, p99: 0, avg: 0, count: 0 };
        }

        const sorted = [...samples].sort((a, b) => a - b);
        const count = sorted.length;
        const sum = sorted.reduce((a, b) => a + b, 0);

        return {
            p50: sorted[Math.floor(count * 0.5)] || 0,
            p95: sorted[Math.floor(count * 0.95)] || 0,
            p99: sorted[Math.floor(count * 0.99)] || 0,
            avg: Math.round(sum / count),
            count,
        };
    }

    /**
     * Calculate cache hit rate
     */
    private calculateCacheHitRate(): number {
        const total = this.cacheHits + this.cacheMisses;
        if (total === 0) return 0;
        return Math.round((this.cacheHits / total) * 100);
    }

    /**
     * Reset metrics (for testing or periodic cleanup)
     */
    reset(): void {
        this.apiLatencies = [];
        this.dbLatencies = [];
        this.cacheHits = 0;
        this.cacheMisses = 0;
        this.slowQueries = [];
    }

    /**
     * Get database pool stats
     */
    async getDbPoolStats(): Promise<{ connections: number }> {
        try {
            const result = await this.prisma.$queryRaw<Array<{ count: number }>>`
        SELECT count(*) as count FROM pg_stat_activity WHERE state = 'active'
      `;
            return { connections: Number(result[0]?.count || 0) };
        } catch {
            return { connections: 0 };
        }
    }
}
