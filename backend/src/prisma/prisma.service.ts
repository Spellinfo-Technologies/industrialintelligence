import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';

/**
 * PrismaService - Core database access layer
 * 
 * Provides:
 * - Connection management
 * - Tenant context setting for RLS
 * - Query helpers
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        super({
            log: process.env.NODE_ENV === 'development'
                ? ['query', 'info', 'warn', 'error']
                : ['error'],
        });
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }

    /**
     * Set tenant context for Row-Level Security
     * Call this at the start of each tenant-scoped request
     * 
     * @param branchId - The branch UUID to set as tenant context
     */
    async setTenantContext(branchId: string): Promise<void> {
        await this.$executeRaw`SELECT set_tenant_context(${branchId}::uuid)`;
    }

    /**
     * Clear tenant context (for admin operations)
     */
    async clearTenantContext(): Promise<void> {
        await this.$executeRaw`SELECT set_config('app.tenant_id', '', true)`;
    }

    /**
     * Execute a callback within a tenant context
     * Automatically sets and clears tenant context
     */
    async withTenant<T>(branchId: string, callback: () => Promise<T>): Promise<T> {
        await this.setTenantContext(branchId);
        try {
            return await callback();
        } finally {
            await this.clearTenantContext();
        }
    }

    /**
     * Execute raw SQL within a transaction with tenant context
     */
    async tenantTransaction<T>(
        branchId: string,
        callback: (tx: Prisma.TransactionClient) => Promise<T>
    ): Promise<T> {
        return this.$transaction(async (tx) => {
            // Set tenant context within transaction
            await tx.$executeRaw`SELECT set_tenant_context(${branchId}::uuid)`;
            return callback(tx);
        });
    }

    /**
     * Legacy tenant-scoped query helper
     * @deprecated Use Prisma tenant extension instead
     */
    tenantScope(branchId: string) {
        return {
            where: { branchId },
        };
    }

    /**
     * Health check - verify database connection
     */
    async healthCheck(): Promise<{ status: string; latency: number }> {
        const start = Date.now();
        await this.$queryRaw`SELECT 1`;
        return {
            status: 'ok',
            latency: Date.now() - start,
        };
    }
}

