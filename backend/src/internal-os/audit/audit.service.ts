import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface AuditEntry {
    userId?: string;
    userEmail?: string;
    tenantId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: Record<string, any>;
    changes?: { before?: any; after?: any };
    ipAddress?: string;
    userAgent?: string;
    success?: boolean;
    errorMessage?: string;
}

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    /**
     * Log an audit entry (immutable)
     */
    async log(entry: AuditEntry): Promise<void> {
        await this.prisma.internalAuditLog.create({
            data: {
                userId: entry.userId,
                userEmail: entry.userEmail,
                tenantId: entry.tenantId,
                action: entry.action,
                resource: entry.resource,
                resourceId: entry.resourceId,
                details: entry.details,
                changes: entry.changes,
                ipAddress: entry.ipAddress,
                userAgent: entry.userAgent,
                success: entry.success ?? true,
                errorMessage: entry.errorMessage,
            },
        });
    }

    /**
     * Log a login attempt
     */
    async logLogin(
        userId: string,
        email: string,
        success: boolean,
        ipAddress?: string,
        userAgent?: string,
        errorMessage?: string,
    ): Promise<void> {
        await this.log({
            userId,
            userEmail: email,
            action: success ? 'LOGIN' : 'LOGIN_FAILED',
            resource: 'InternalUser',
            resourceId: userId,
            ipAddress,
            userAgent,
            success,
            errorMessage,
        });
    }

    /**
     * Log a data export action
     */
    async logExport(
        userId: string,
        email: string,
        resource: string,
        exportDetails: { format: string; recordCount: number; filters?: any },
        ipAddress?: string,
    ): Promise<void> {
        await this.log({
            userId,
            userEmail: email,
            action: 'EXPORT',
            resource,
            details: exportDetails,
            ipAddress,
        });
    }

    /**
     * Log an admin override action (high-priority audit)
     */
    async logAdminOverride(
        userId: string,
        email: string,
        action: string,
        resource: string,
        resourceId: string,
        reason: string,
        ipAddress?: string,
    ): Promise<void> {
        await this.log({
            userId,
            userEmail: email,
            action: 'ADMIN_OVERRIDE',
            resource,
            resourceId,
            details: { originalAction: action, reason },
            ipAddress,
        });
    }

    /**
     * Log a billing-related action
     */
    async logBillingAction(
        userId: string,
        email: string,
        action: string,
        resourceId: string,
        amount?: number,
        details?: Record<string, any>,
        ipAddress?: string,
    ): Promise<void> {
        await this.log({
            userId,
            userEmail: email,
            action,
            resource: 'Billing',
            resourceId,
            details: { ...details, amount },
            ipAddress,
        });
    }

    /**
     * Query audit logs with filters
     */
    async query(filters: {
        userId?: string;
        action?: string;
        resource?: string;
        tenantId?: string;
        startDate?: Date;
        endDate?: Date;
        limit?: number;
        offset?: number;
    }) {
        const { limit = 100, offset = 0, ...where } = filters;

        return this.prisma.internalAuditLog.findMany({
            where: {
                ...(where.userId && { userId: where.userId }),
                ...(where.action && { action: where.action }),
                ...(where.resource && { resource: where.resource }),
                ...(where.tenantId && { tenantId: where.tenantId }),
                ...(where.startDate || where.endDate
                    ? {
                        timestamp: {
                            ...(where.startDate && { gte: where.startDate }),
                            ...(where.endDate && { lte: where.endDate }),
                        },
                    }
                    : {}),
            },
            orderBy: { timestamp: 'desc' },
            take: limit,
            skip: offset,
            include: {
                user: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
        });
    }

    /**
     * Get audit summary stats
     */
    async getStats(startDate: Date, endDate: Date) {
        const logs = await this.prisma.internalAuditLog.groupBy({
            by: ['action'],
            where: {
                timestamp: { gte: startDate, lte: endDate },
            },
            _count: { id: true },
        });

        const failedLogins = await this.prisma.internalAuditLog.count({
            where: {
                action: 'LOGIN_FAILED',
                timestamp: { gte: startDate, lte: endDate },
            },
        });

        const exports = await this.prisma.internalAuditLog.count({
            where: {
                action: 'EXPORT',
                timestamp: { gte: startDate, lte: endDate },
            },
        });

        const adminOverrides = await this.prisma.internalAuditLog.count({
            where: {
                action: 'ADMIN_OVERRIDE',
                timestamp: { gte: startDate, lte: endDate },
            },
        });

        return {
            actionCounts: logs.reduce(
                (acc, log) => {
                    acc[log.action] = log._count.id;
                    return acc;
                },
                {} as Record<string, number>,
            ),
            securityAlerts: {
                failedLogins,
                exports,
                adminOverrides,
            },
        };
    }
}
