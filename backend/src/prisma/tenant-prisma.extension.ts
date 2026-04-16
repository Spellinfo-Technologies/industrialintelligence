import { PrismaClient, Prisma } from '@prisma/client';
import { AsyncLocalStorage } from 'async_hooks';

/**
 * TenantPrismaExtension - Automatic Tenant Scoping
 * 
 * This extension automatically adds branchId filtering to all queries
 * on tenant-scoped models. Security at the ORM layer.
 * 
 * Usage:
 * 1. Set tenant context using setTenantContext() at request start
 * 2. All queries on tenant-scoped models auto-filter by branchId
 * 3. Context is isolated per async request (uses AsyncLocalStorage)
 */

// AsyncLocalStorage for request-scoped tenant context
const tenantStore = new AsyncLocalStorage<TenantContext>();

export interface TenantContext {
    branchId: string;
    companyId: string;
    userId?: string;
}

/**
 * Set tenant context for current async context
 * Call this at the start of each request
 */
export function setTenantContext(context: TenantContext): void {
    tenantStore.enterWith(context);
}

/**
 * Get current tenant context
 * Returns undefined if not in tenant context
 */
export function getTenantContext(): TenantContext | undefined {
    return tenantStore.getStore();
}

/**
 * Run a function within a tenant context
 * Useful for background jobs
 */
export function runWithTenant<T>(context: TenantContext, fn: () => T): T {
    return tenantStore.run(context, fn);
}

/**
 * Models that require tenant scoping (have branchId)
 */
const TENANT_SCOPED_MODELS = [
    'ProductionBatch',
    'ProductionOrder',
    'Machine',
    'Staff',
    'QCTest',
    'QCResult',
    'Invoice',
    'ProformaInvoice',
    'Customer',
    'Lead',
    'Alert',
    'AuditLog',
    'DailyKpiSnapshot',
    'Material',
    'Part',
    'Supplier',
    'PurchaseOrder',
    'Dispatch',
    'ShiftLog',
    'Reel',
    'CostVariance',
    'EnergyReading',
    'Webhook',
];

/**
 * Create a Prisma client with tenant scoping
 */
export function createTenantPrismaClient(basePrisma: PrismaClient) {
    return basePrisma.$extends({
        name: 'tenantScoping',
        query: {
            $allModels: {
                async findMany({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async findFirst({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async findUnique({ model, args, query }) {
                    // findUnique uses unique fields, but still validate access
                    const result = await query(args);
                    if (result && shouldApplyTenantFilter(model)) {
                        validateTenantAccess(result);
                    }
                    return result;
                },
                async count({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async aggregate({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async create({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        // Auto-inject branchId on create
                        args.data = injectTenantId(args.data);
                    }
                    return query(args);
                },
                async update({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async updateMany({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async delete({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
                async deleteMany({ model, args, query }) {
                    if (shouldApplyTenantFilter(model)) {
                        args.where = addTenantFilter(args.where);
                    }
                    return query(args);
                },
            },
        },
    });
}

function shouldApplyTenantFilter(model: string): boolean {
    const context = getTenantContext();
    // Don't apply for internal operations
    if (!context || context.branchId === 'internal') {
        return false;
    }
    return TENANT_SCOPED_MODELS.includes(model);
}

function addTenantFilter(where: any): any {
    const context = getTenantContext();
    if (!context) {
        throw new Error('Tenant context required for this operation');
    }
    return {
        ...where,
        branchId: context.branchId,
    };
}

function injectTenantId(data: any): any {
    const context = getTenantContext();
    if (!context) {
        throw new Error('Tenant context required for this operation');
    }
    return {
        ...data,
        branchId: context.branchId,
    };
}

function validateTenantAccess(record: any): void {
    const context = getTenantContext();
    if (!context) return;

    if (record.branchId && record.branchId !== context.branchId) {
        throw new Error('Access denied: Cross-tenant access attempt');
    }
}

export type TenantPrismaClient = ReturnType<typeof createTenantPrismaClient>;
