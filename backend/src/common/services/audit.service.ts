import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface AuditLogOptions {
    branchId: string;
    userId?: string;
    modelType?: string;
    modelId?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
}

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    /**
     * Log an audit event
     * @param action - The action performed (create, update, delete, login, override, approve, reject)
     * @param module - The module/entity name (e.g., 'ProductionBatch', 'Machine', 'Invoice')
     * @param details - Human-readable description of what happened
     * @param options - Additional options including branchId, userId, old/new values, etc.
     */
    async log(
        action: string,
        module: string,
        details: string,
        options: AuditLogOptions
    ): Promise<void> {
        try {
            await this.prisma.auditLog.create({
                data: {
                    branchId: options.branchId,
                    userId: options.userId,
                    action,
                    module,
                    modelType: options.modelType,
                    modelId: options.modelId,
                    details,
                    oldValues: options.oldValues,
                    newValues: options.newValues,
                    ipAddress: options.ipAddress,
                    userAgent: options.userAgent,
                },
            });
        } catch (error) {
            // Log to console but don't throw - audit logging should never break the main operation
            console.error('Audit Log Failed:', error.message);
        }
    }

    /**
     * Log a create event
     */
    async logCreate(
        module: string,
        record: any,
        options: AuditLogOptions
    ): Promise<void> {
        return this.log(
            'create',
            module,
            `Created ${module} #${record.id || record.code || 'unknown'}`,
            {
                ...options,
                modelType: module,
                modelId: record.id,
                newValues: record,
            }
        );
    }

    /**
     * Log an update event
     */
    async logUpdate(
        module: string,
        recordId: string,
        oldValues: Record<string, any>,
        newValues: Record<string, any>,
        options: AuditLogOptions
    ): Promise<void> {
        const changedFields = Object.keys(newValues).filter(
            key => oldValues[key] !== newValues[key]
        );

        return this.log(
            'update',
            module,
            `Updated ${module} #${recordId}: changed ${changedFields.join(', ')}`,
            {
                ...options,
                modelType: module,
                modelId: recordId,
                oldValues,
                newValues,
            }
        );
    }

    /**
     * Log a delete event
     */
    async logDelete(
        module: string,
        recordId: string,
        oldValues: Record<string, any>,
        options: AuditLogOptions
    ): Promise<void> {
        return this.log(
            'delete',
            module,
            `Deleted ${module} #${recordId}`,
            {
                ...options,
                modelType: module,
                modelId: recordId,
                oldValues,
            }
        );
    }

    /**
     * Log a login event
     */
    async logLogin(
        userId: string,
        branchId: string,
        success: boolean,
        options: Partial<AuditLogOptions> = {}
    ): Promise<void> {
        return this.log(
            'login',
            'Auth',
            success ? 'User logged in successfully' : 'Failed login attempt',
            {
                branchId,
                userId: success ? userId : undefined,
                ...options,
            }
        );
    }

    /**
     * Get audit logs for a branch with filtering
     */
    async getAuditLogs(
        branchId: string,
        filters?: {
            module?: string;
            action?: string;
            userId?: string;
            startDate?: Date;
            endDate?: Date;
            limit?: number;
        }
    ) {
        const where: any = { branchId };

        if (filters?.module) where.module = filters.module;
        if (filters?.action) where.action = filters.action;
        if (filters?.userId) where.userId = filters.userId;
        if (filters?.startDate || filters?.endDate) {
            where.createdAt = {};
            if (filters.startDate) where.createdAt.gte = filters.startDate;
            if (filters.endDate) where.createdAt.lte = filters.endDate;
        }

        return this.prisma.auditLog.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: filters?.limit || 100,
        });
    }
}
