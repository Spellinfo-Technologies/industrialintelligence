import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * IndustryPrismaService - Database client for Industry/Manufacturing domain
 * 
 * Handles: Production Batches, Machines, QC, Materials, Parts, etc.
 * 
 * NOTE: Uses lazy connection to avoid startup failures in Railway
 */

// Models that belong to Industry/Manufacturing domain
const INDUSTRY_MODELS = [
    'ProductionBatch',
    'ProductionOrder',
    'Machine',
    'MachineOEE',
    'Staff',
    'StaffAttendance',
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
    'MaterialStock',
    'Part',
    'PartStock',
    'Supplier',
    'PurchaseOrder',
    'PurchaseOrderItem',
    'Dispatch',
    'DispatchItem',
    'ShiftLog',
    'Reel',
    'ReelStockOut',
    'ReelProduction',
    'ProductionStage',
    'CostVariance',
    'EnergyReading',
    'Webhook',
];

@Injectable()
export class IndustryPrismaService extends PrismaClient implements OnModuleDestroy {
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

    static isIndustryModel(model: string): boolean {
        return INDUSTRY_MODELS.includes(model);
    }
}
