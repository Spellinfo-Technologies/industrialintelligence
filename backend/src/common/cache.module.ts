import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheService } from './services/cache.service';

/**
 * CacheModule - Redis caching infrastructure
 * 
 * Provides:
 * - CacheService for get/set/invalidate operations
 * - Fallback to in-memory when Redis unavailable
 */
@Global()
@Module({
    imports: [ConfigModule],
    providers: [CacheService],
    exports: [CacheService],
})
export class CacheModule { }
