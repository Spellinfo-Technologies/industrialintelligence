import { Global, Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuditService } from './services/audit.service';
import { IndustryContextService } from './services/industry-context.service';
import { CacheService } from './services/cache.service';
import { PerformanceService } from './services/performance.service';
import { PrismaModule } from '../prisma/prisma.module';
import { TenantMiddleware } from './middleware/tenant.middleware';
import { CorrelationMiddleware } from './middleware/correlation.middleware';

@Global()
@Module({
    imports: [PrismaModule, ConfigModule],
    providers: [
        AuditService,
        IndustryContextService,
        CacheService,
        PerformanceService,
        TenantMiddleware,
        CorrelationMiddleware,
    ],
    exports: [
        AuditService,
        IndustryContextService,
        CacheService,
        PerformanceService,
        TenantMiddleware,
        CorrelationMiddleware,
    ],
})
export class CommonModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        // Correlation ID first - needed for logging
        consumer
            .apply(CorrelationMiddleware)
            .forRoutes('*');

        // Tenant context second - depends on auth
        consumer
            .apply(TenantMiddleware)
            .forRoutes('*');
    }
}
