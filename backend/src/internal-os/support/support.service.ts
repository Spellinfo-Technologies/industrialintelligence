import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SupportService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // SLA definitions (hours)
    private readonly SLA_HOURS: Record<string, number> = {
        CRITICAL: 4,
        HIGH: 8,
        MEDIUM: 24,
        LOW: 72,
    };

    // =========================================
    // TICKET OPERATIONS
    // =========================================

    async createTicket(
        data: {
            crmCompanyId: string;
            contactEmail: string;
            subject: string;
            description: string;
            category: string;
            severity?: string;
            priority?: string;
        },
        userId?: string,
    ) {
        const ticketNumber = await this.generateTicketNumber();
        const severity = data.severity || 'MEDIUM';
        const slaDeadline = this.calculateSLADeadline(severity);

        const ticket = await this.prisma.ticket.create({
            data: {
                ticketNumber,
                crmCompanyId: data.crmCompanyId,
                contactEmail: data.contactEmail,
                subject: data.subject,
                description: data.description,
                category: data.category,
                severity,
                priority: data.priority || 'NORMAL',
                slaDeadline,
                createdById: userId,
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'CREATE',
                resource: 'Ticket',
                resourceId: ticket.id,
                details: { ticketNumber, severity, category: data.category },
            });
        }

        return ticket;
    }

    private async generateTicketNumber(): Promise<string> {
        const date = new Date();
        const prefix = `TKT-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;

        const lastTicket = await this.prisma.ticket.findFirst({
            where: { ticketNumber: { startsWith: prefix } },
            orderBy: { ticketNumber: 'desc' },
        });

        let sequence = 1;
        if (lastTicket) {
            const lastSeq = parseInt(lastTicket.ticketNumber.split('-').pop() || '0');
            sequence = lastSeq + 1;
        }

        return `${prefix}-${String(sequence).padStart(4, '0')}`;
    }

    private calculateSLADeadline(severity: string): Date {
        const hours = this.SLA_HOURS[severity] || 24;
        const deadline = new Date();
        deadline.setHours(deadline.getHours() + hours);
        return deadline;
    }

    async updateTicket(
        id: string,
        data: Partial<{
            status: string;
            severity: string;
            priority: string;
            assignedToId: string;
            resolution: string;
            rootCause: string;
        }>,
        userId: string,
    ) {
        const existing = await this.prisma.ticket.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Ticket not found');

        const updates: any = { ...data };

        // Track first response
        if (data.status === 'IN_PROGRESS' && !existing.firstResponse) {
            updates.firstResponse = new Date();
        }

        // Track resolution
        if (data.status === 'RESOLVED' && !existing.resolvedAt) {
            updates.resolvedAt = new Date();
        }

        // Track closure
        if (data.status === 'CLOSED' && !existing.closedAt) {
            updates.closedAt = new Date();
        }

        // Check SLA breach
        if (existing.slaDeadline && new Date() > existing.slaDeadline && !existing.firstResponse) {
            updates.slaBreach = true;
        }

        const updated = await this.prisma.ticket.update({
            where: { id },
            data: updates,
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'Ticket',
            resourceId: id,
            changes: { before: existing, after: updated },
        });

        return updated;
    }

    async assignTicket(id: string, assignedToId: string, userId: string) {
        return this.updateTicket(id, { assignedToId, status: 'IN_PROGRESS' }, userId);
    }

    async addComment(
        ticketId: string,
        content: string,
        authorId: string,
        isInternal: boolean = false,
    ) {
        const comment = await this.prisma.ticketComment.create({
            data: {
                ticketId,
                content,
                authorId,
                isInternal,
            },
        });

        // Update ticket's first response if this is the first reply
        const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
        if (ticket && !ticket.firstResponse) {
            await this.prisma.ticket.update({
                where: { id: ticketId },
                data: { firstResponse: new Date() },
            });
        }

        return comment;
    }

    async getTicket(id: string) {
        return this.prisma.ticket.findUnique({
            where: { id },
            include: {
                crmCompany: { select: { id: true, name: true } },
                assignedTo: { select: { id: true, name: true, email: true } },
                comments: {
                    include: { author: { select: { id: true, name: true } } },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
    }

    async listTickets(filters?: {
        status?: string;
        severity?: string;
        crmCompanyId?: string;
        assignedToId?: string;
        slaBreach?: boolean;
    }) {
        return this.prisma.ticket.findMany({
            where: {
                ...(filters?.status && { status: filters.status }),
                ...(filters?.severity && { severity: filters.severity }),
                ...(filters?.crmCompanyId && { crmCompanyId: filters.crmCompanyId }),
                ...(filters?.assignedToId && { assignedToId: filters.assignedToId }),
                ...(filters?.slaBreach && { slaBreach: true }),
            },
            include: {
                crmCompany: { select: { id: true, name: true } },
                assignedTo: { select: { id: true, name: true } },
            },
            orderBy: [
                { severity: 'desc' },
                { createdAt: 'desc' },
            ],
        });
    }

    // =========================================
    // SUPPORT METRICS
    // =========================================

    async getMetrics(startDate: Date, endDate: Date) {
        const tickets = await this.prisma.ticket.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
        });

        const resolved = tickets.filter((t) => t.resolvedAt);
        const breached = tickets.filter((t) => t.slaBreach);

        // Average resolution time (hours)
        const resolutionTimes = resolved
            .filter((t) => t.resolvedAt)
            .map((t) => (t.resolvedAt!.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60));

        const avgResolutionTime = resolutionTimes.length > 0
            ? Math.round(resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length)
            : 0;

        // Average first response time (hours)
        const responseTimes = tickets
            .filter((t) => t.firstResponse)
            .map((t) => (t.firstResponse!.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60));

        const avgFirstResponse = responseTimes.length > 0
            ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
            : 0;

        // Category breakdown
        const byCategory: Record<string, number> = {};
        for (const ticket of tickets) {
            byCategory[ticket.category] = (byCategory[ticket.category] || 0) + 1;
        }

        // Severity breakdown
        const bySeverity: Record<string, number> = {};
        for (const ticket of tickets) {
            bySeverity[ticket.severity] = (bySeverity[ticket.severity] || 0) + 1;
        }

        return {
            total: tickets.length,
            resolved: resolved.length,
            open: tickets.filter((t) => ['OPEN', 'IN_PROGRESS'].includes(t.status)).length,
            slaBreaches: breached.length,
            slaComplianceRate: tickets.length > 0
                ? Math.round(((tickets.length - breached.length) / tickets.length) * 100)
                : 100,
            avgResolutionTimeHours: avgResolutionTime,
            avgFirstResponseHours: avgFirstResponse,
            byCategory,
            bySeverity,
        };
    }
}
