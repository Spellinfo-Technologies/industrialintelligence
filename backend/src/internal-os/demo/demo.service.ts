import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Demo Service
 * 
 * Manages invite-only demo flow:
 * - NDA workflow
 * - Demo booking
 * - Outcome tracking
 */
@Injectable()
export class DemoService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // NDA WORKFLOW
    // =========================================

    async createNDA(
        data: {
            crmCompanyId: string;
            signedBy: string;
            signerEmail: string;
            signerTitle?: string;
            expiresInDays?: number;
        },
        userId: string,
    ) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (data.expiresInDays || 365));

        const nda = await this.prisma.nDA.create({
            data: {
                crmCompanyId: data.crmCompanyId,
                signedBy: data.signedBy,
                signerEmail: data.signerEmail,
                signerTitle: data.signerTitle,
                status: 'SENT',
                expiresAt,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'NDA',
            resourceId: nda.id,
            details: { crmCompanyId: data.crmCompanyId },
        });

        return nda;
    }

    async signNDA(
        id: string,
        documentUrl: string,
        ipAddress?: string,
    ) {
        const nda = await this.prisma.nDA.update({
            where: { id },
            data: {
                status: 'SIGNED',
                signedAt: new Date(),
                documentUrl,
                ipAddress,
            },
        });

        return nda;
    }

    async getNDAStatus(crmCompanyId: string) {
        return this.prisma.nDA.findFirst({
            where: { crmCompanyId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // DEMO BOOKING
    // =========================================

    async bookDemo(
        data: {
            crmCompanyId: string;
            websiteLeadId?: string;
            scheduledAt: Date;
            duration?: number;
            demoType?: string;
            conductedById?: string;
            meetingUrl?: string;
            industryFocus?: string;
            attendees?: Array<{ name: string; role: string }>;
            notes?: string;
        },
        userId?: string,
    ) {
        // Check if NDA is signed for invite-only flow
        const nda = await this.prisma.nDA.findFirst({
            where: {
                crmCompanyId: data.crmCompanyId,
                status: 'SIGNED',
                expiresAt: { gt: new Date() },
            },
        });

        // NDA is recommended but not strictly required for booking
        const demo = await this.prisma.demoBooking.create({
            data: {
                crmCompanyId: data.crmCompanyId,
                websiteLeadId: data.websiteLeadId,
                scheduledAt: data.scheduledAt,
                duration: data.duration || 60,
                demoType: data.demoType || 'DISCOVERY',
                conductedById: data.conductedById,
                meetingUrl: data.meetingUrl,
                industryFocus: data.industryFocus,
                attendees: data.attendees,
                notes: data.notes,
                status: 'SCHEDULED',
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'CREATE',
                resource: 'DemoBooking',
                resourceId: demo.id,
                details: { crmCompanyId: data.crmCompanyId, scheduledAt: data.scheduledAt },
            });
        }

        return {
            demo,
            ndaSigned: !!nda,
        };
    }

    async completeDemo(
        id: string,
        outcome: string,
        notes?: string,
        userId?: string,
    ) {
        const demo = await this.prisma.demoBooking.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                outcome,
                notes,
                completedAt: new Date(),
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'UPDATE',
                resource: 'DemoBooking',
                resourceId: id,
                details: { outcome },
            });
        }

        return demo;
    }

    async rescheduleDemo(
        id: string,
        newScheduledAt: Date,
        reason?: string,
        userId?: string,
    ) {
        const existing = await this.prisma.demoBooking.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Demo not found');

        const demo = await this.prisma.demoBooking.update({
            where: { id },
            data: {
                scheduledAt: newScheduledAt,
                status: 'RESCHEDULED',
                notes: reason ? `Rescheduled: ${reason}. ${existing.notes || ''}` : existing.notes,
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'UPDATE',
                resource: 'DemoBooking',
                resourceId: id,
                changes: {
                    before: { scheduledAt: existing.scheduledAt },
                    after: { scheduledAt: newScheduledAt },
                },
            });
        }

        return demo;
    }

    // =========================================
    // DEMO QUERIES
    // =========================================

    async getUpcomingDemos(conductedById?: string) {
        return this.prisma.demoBooking.findMany({
            where: {
                scheduledAt: { gte: new Date() },
                status: 'SCHEDULED',
                ...(conductedById && { conductedById }),
            },
            include: {
                crmCompany: { select: { id: true, name: true, industry: true } },
                conductedBy: { select: { id: true, name: true } },
            },
            orderBy: { scheduledAt: 'asc' },
        });
    }

    async getDemosByCompany(crmCompanyId: string) {
        return this.prisma.demoBooking.findMany({
            where: { crmCompanyId },
            include: {
                conductedBy: { select: { id: true, name: true } },
            },
            orderBy: { scheduledAt: 'desc' },
        });
    }

    async getDemoMetrics(startDate: Date, endDate: Date) {
        const demos = await this.prisma.demoBooking.findMany({
            where: {
                scheduledAt: { gte: startDate, lte: endDate },
            },
        });

        const completed = demos.filter(d => d.status === 'COMPLETED');
        const noShow = demos.filter(d => d.status === 'NO_SHOW');
        const proposalRequested = completed.filter(d => d.outcome === 'PROPOSAL_REQUESTED');

        return {
            total: demos.length,
            completed: completed.length,
            noShow: noShow.length,
            proposalRate: completed.length > 0
                ? Math.round((proposalRequested.length / completed.length) * 100)
                : 0,
            byOutcome: completed.reduce((acc, d) => {
                acc[d.outcome || 'UNKNOWN'] = (acc[d.outcome || 'UNKNOWN'] || 0) + 1;
                return acc;
            }, {} as Record<string, number>),
        };
    }
}
