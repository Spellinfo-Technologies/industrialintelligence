import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PlatformPrismaService - Database client for Platform Core domain
 * 
 * Handles: Authentication, Tenants, Subscriptions, Billing, User Management
 * 
 * NOTE: Uses lazy connection to avoid startup failures in Railway
 */

// Models that belong to Platform domain
const PLATFORM_MODELS = [
    'Industry',
    'Company',
    'Branch',
    'User',
    'CompanyTheme',
    'Subscription',
    'SaasInvoice',
    'License',
];

@Injectable()
export class PlatformPrismaService extends PrismaClient implements OnModuleDestroy {
    constructor() {
        super({
            log: process.env.NODE_ENV === 'development'
                ? ['query', 'info', 'warn', 'error']
                : ['error'],
        });
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }

    static isPlatformModel(model: string): boolean {
        return PLATFORM_MODELS.includes(model);
    }
}
