import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * InternalPrismaService - Database client for Internal OS domain
 * 
 * Handles: Internal Users, CRM, Billing, Support, Audit
 * 
 * NOTE: Uses lazy connection to avoid startup failures in Railway
 */

// Models that belong to Internal OS domain
const INTERNAL_MODELS = [
    'InternalUser',
    'InternalAuditLog',
    'Ticket',
    'TicketComment',
    'CustomerHealth',
    'Activity',
    'CRMCompany',
    'CRMContact',
    'Deal',
    'Opportunity',
    'WebsiteLead',
];

@Injectable()
export class InternalPrismaService extends PrismaClient implements OnModuleDestroy {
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

    static isInternalModel(model: string): boolean {
        return INTERNAL_MODELS.includes(model);
    }
}
