import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class CRMService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // COMPANY OPERATIONS
    // =========================================

    async createCompany(
        data: {
            name: string;
            industry: string;
            website?: string;
            employeeCount?: string;
            annualRevenue?: string;
            address?: string;
            city?: string;
            state?: string;
            country?: string;
            source?: string;
            ownerId?: string;
            convertedFrom?: string;
        },
        userId: string,
    ) {
        const company = await this.prisma.cRMCompany.create({
            data: {
                ...data,
                country: data.country || 'India',
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'CRMCompany',
            resourceId: company.id,
            details: { name: company.name, industry: company.industry },
        });

        return company;
    }

    async updateCompany(
        id: string,
        data: Partial<{
            name: string;
            industry: string;
            website: string;
            status: string;
            ownerId: string;
        }>,
        userId: string,
    ) {
        const existing = await this.prisma.cRMCompany.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Company not found');

        const updated = await this.prisma.cRMCompany.update({
            where: { id },
            data,
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'CRMCompany',
            resourceId: id,
            changes: { before: existing, after: updated },
        });

        return updated;
    }

    async getCompany(id: string) {
        return this.prisma.cRMCompany.findUnique({
            where: { id },
            include: {
                contacts: true,
                deals: { orderBy: { createdAt: 'desc' } },
                owner: { select: { id: true, name: true, email: true } },
                healthScores: { orderBy: { lastAssessment: 'desc' }, take: 1 },
            },
        });
    }

    async listCompanies(filters?: {
        status?: string;
        industry?: string;
        ownerId?: string;
        search?: string;
    }) {
        return this.prisma.cRMCompany.findMany({
            where: {
                ...(filters?.status && { status: filters.status }),
                ...(filters?.industry && { industry: filters.industry }),
                ...(filters?.ownerId && { ownerId: filters.ownerId }),
                ...(filters?.search && {
                    OR: [
                        { name: { contains: filters.search, mode: 'insensitive' } },
                        { city: { contains: filters.search, mode: 'insensitive' } },
                    ],
                }),
            },
            include: {
                owner: { select: { id: true, name: true } },
                _count: { select: { deals: true, contacts: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });
    }

    // =========================================
    // DEAL / PIPELINE OPERATIONS
    // =========================================

    async createDeal(
        data: {
            title: string;
            companyId: string;
            contactId?: string;
            value: number;
            stage?: string;
            probability?: number;
            expectedClose?: Date;
            ownerId?: string;
        },
        userId: string,
    ) {
        const deal = await this.prisma.deal.create({
            data: {
                title: data.title,
                companyId: data.companyId,
                contactId: data.contactId,
                value: data.value,
                stage: data.stage || 'LEAD',
                probability: data.probability || 10,
                expectedClose: data.expectedClose,
                ownerId: data.ownerId,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'Deal',
            resourceId: deal.id,
            details: { title: deal.title, value: deal.value.toString() },
        });

        return deal;
    }

    async updateDealStage(
        id: string,
        stage: string,
        userId: string,
        lostReason?: string,
    ) {
        const existing = await this.prisma.deal.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Deal not found');

        const updates: any = {
            stage,
            probability: this.getStageProbability(stage),
        };

        if (stage === 'WON') {
            updates.wonLost = 'WON';
            updates.actualClose = new Date();
        } else if (stage === 'LOST') {
            updates.wonLost = 'LOST';
            updates.actualClose = new Date();
            updates.lostReason = lostReason;
        }

        const updated = await this.prisma.deal.update({
            where: { id },
            data: updates,
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'Deal',
            resourceId: id,
            changes: { before: { stage: existing.stage }, after: { stage } },
        });

        return updated;
    }

    private getStageProbability(stage: string): number {
        const probabilities: Record<string, number> = {
            LEAD: 10,
            QUALIFIED: 20,
            STRATEGY_CALL: 40,
            DEMO: 60,
            PROPOSAL: 75,
            NEGOTIATION: 85,
            WON: 100,
            LOST: 0,
        };
        return probabilities[stage] ?? 10;
    }

    async getPipeline(ownerId?: string) {
        const where = ownerId ? { ownerId } : {};

        const deals = await this.prisma.deal.findMany({
            where: {
                ...where,
                wonLost: null, // Active deals only
            },
            include: {
                company: { select: { id: true, name: true } },
                owner: { select: { id: true, name: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });

        // Group by stage
        const pipeline: Record<string, typeof deals> = {};
        for (const deal of deals) {
            if (!pipeline[deal.stage]) pipeline[deal.stage] = [];
            pipeline[deal.stage].push(deal);
        }

        // Calculate totals
        const totals = deals.reduce(
            (acc, deal) => {
                acc.count++;
                acc.value += Number(deal.value);
                acc.weightedValue += Number(deal.value) * (deal.probability / 100);
                return acc;
            },
            { count: 0, value: 0, weightedValue: 0 },
        );

        return { pipeline, totals };
    }

    async getForecast(startDate: Date, endDate: Date) {
        const deals = await this.prisma.deal.findMany({
            where: {
                expectedClose: { gte: startDate, lte: endDate },
                wonLost: null,
            },
        });

        const forecast = deals.reduce(
            (acc, deal) => {
                acc.totalValue += Number(deal.value);
                acc.weightedValue += Number(deal.value) * (deal.probability / 100);
                acc.dealCount++;
                return acc;
            },
            { totalValue: 0, weightedValue: 0, dealCount: 0 },
        );

        return forecast;
    }

    // =========================================
    // LEAD CONVERSION (Lead → Company + Deal)
    // =========================================

    async convertLead(leadId: string, userId: string) {
        const lead = await this.prisma.websiteLead.findUnique({ where: { id: leadId } });
        if (!lead) throw new NotFoundException('Lead not found');
        if (lead.status === 'WON') throw new BadRequestException('Lead already converted');

        // Create CRM Company
        const company = await this.createCompany(
            {
                name: lead.company,
                industry: lead.industry,
                source: lead.source || 'website',
                convertedFrom: leadId,
            },
            userId,
        );

        // Create primary contact
        await this.prisma.cRMContact.create({
            data: {
                companyId: company.id,
                name: lead.name,
                email: lead.email,
                phone: lead.phone,
                title: lead.role,
                isPrimary: true,
            },
        });

        // Create deal
        const deal = await this.createDeal(
            {
                title: `${lead.company} - Initial Deal`,
                companyId: company.id,
                value: this.estimateDealValue(lead.revenueband),
                stage: 'QUALIFIED',
            },
            userId,
        );

        // Update lead status
        await this.prisma.websiteLead.update({
            where: { id: leadId },
            data: { status: 'WON' },
        });

        return { company, deal };
    }

    private estimateDealValue(revenueband: string): number {
        const estimates: Record<string, number> = {
            '1-10cr': 200000,
            '10-50cr': 500000,
            '50-100cr': 1000000,
            '100cr+': 2000000,
        };
        return estimates[revenueband] || 300000;
    }

    // =========================================
    // METRICS
    // =========================================

    async getSalesMetrics(startDate: Date, endDate: Date) {
        const [won, lost, created] = await Promise.all([
            this.prisma.deal.findMany({
                where: { wonLost: 'WON', actualClose: { gte: startDate, lte: endDate } },
            }),
            this.prisma.deal.findMany({
                where: { wonLost: 'LOST', actualClose: { gte: startDate, lte: endDate } },
            }),
            this.prisma.deal.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
            }),
        ]);

        const wonValue = won.reduce((sum, d) => sum + Number(d.value), 0);
        const lostValue = lost.reduce((sum, d) => sum + Number(d.value), 0);

        return {
            dealsWon: won.length,
            dealsLost: lost.length,
            dealsCreated: created.length,
            wonValue,
            lostValue,
            winRate: won.length + lost.length > 0
                ? Math.round((won.length / (won.length + lost.length)) * 100)
                : 0,
        };
    }
}
