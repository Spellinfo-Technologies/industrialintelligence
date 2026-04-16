import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Lead Intelligence Service
 * 
 * Manages B2B lead qualification with:
 * - Multi-stakeholder mapping
 * - Signal-based scoring
 * - Authority verification
 * - Hot lead identification (score ≥70)
 */
@Injectable()
export class LeadIntelligenceService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // SCORING MATRIX
    // =========================================

    private readonly ROLE_SCORES: Record<string, number> = {
        owner: 25,
        ceo: 25,
        coo: 20,
        cfo: 15,
        cto: 15,
        'plant head': 20,
        'it head': 10,
        purchase: 10,
        manager: 8,
        other: 5,
    };

    private readonly REVENUE_SCORES: Record<string, number> = {
        '100cr+': 25,
        '50-100cr': 20,
        '10-50cr': 15,
        '1-10cr': 10,
        'under 1cr': 5,
    };

    private readonly URGENCY_SCORES: Record<string, number> = {
        'evaluating now': 20,
        '1 month': 15,
        '3 months': 10,
        '6 months': 5,
        'just exploring': 2,
    };

    private readonly PAIN_SCORES: Record<string, number> = {
        oee: 15,
        waste: 15,
        quality: 12,
        visibility: 10,
        compliance: 10,
        cost: 8,
        other: 5,
    };

    private readonly SIGNAL_SCORES: Record<string, number> = {
        PAGE_VIEW: 2,
        DOWNLOAD: 10,
        DEMO_REQUEST: 25,
        EMAIL_OPEN: 3,
        EMAIL_CLICK: 5,
        WHATSAPP: 8,
        CALL: 15,
        MEETING: 20,
    };

    // =========================================
    // LEAD SCORING
    // =========================================

    /**
     * Calculate lead score based on form data + signals
     */
    async calculateScore(leadId: string): Promise<number> {
        const lead = await this.prisma.websiteLead.findUnique({
            where: { id: leadId },
            include: { signals: true, stakeholders: true },
        });

        if (!lead) return 0;

        let score = 0;

        // Role score
        score += this.ROLE_SCORES[lead.role.toLowerCase()] || 5;

        // Revenue band score
        score += this.REVENUE_SCORES[lead.revenueband.toLowerCase()] || 10;

        // Urgency score
        score += this.URGENCY_SCORES[lead.urgency.toLowerCase()] || 5;

        // Pain point score
        score += this.PAIN_SCORES[lead.pain.toLowerCase()] || 5;

        // Signal scores (sum of all engagement signals)
        for (const signal of lead.signals) {
            score += signal.score;
        }

        // Stakeholder bonus (multiple decision makers = serious buyer)
        if (lead.stakeholders.length >= 2) {
            score += 10;
        }

        // Cap at 100
        return Math.min(score, 100);
    }

    /**
     * Recalculate and update lead score
     */
    async updateLeadScore(leadId: string): Promise<{ leadId: string; score: number; isHot: boolean }> {
        const score = await this.calculateScore(leadId);

        await this.prisma.websiteLead.update({
            where: { id: leadId },
            data: { score },
        });

        return {
            leadId,
            score,
            isHot: score >= 70,
        };
    }

    // =========================================
    // STAKEHOLDER MANAGEMENT
    // =========================================

    async addStakeholder(
        leadId: string,
        data: {
            name: string;
            role: string;
            email?: string;
            phone?: string;
            decisionPower?: string;
            linkedIn?: string;
            notes?: string;
        },
        userId?: string,
    ) {
        const stakeholder = await this.prisma.leadStakeholder.create({
            data: {
                websiteLeadId: leadId,
                name: data.name,
                role: data.role,
                email: data.email,
                phone: data.phone,
                decisionPower: data.decisionPower || 'EVALUATOR',
                linkedIn: data.linkedIn,
                notes: data.notes,
            },
        });

        // Recalculate score
        await this.updateLeadScore(leadId);

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'CREATE',
                resource: 'LeadStakeholder',
                resourceId: stakeholder.id,
                details: { leadId, role: data.role },
            });
        }

        return stakeholder;
    }

    async getStakeholders(leadId: string) {
        return this.prisma.leadStakeholder.findMany({
            where: { websiteLeadId: leadId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // SIGNAL TRACKING
    // =========================================

    async trackSignal(
        leadId: string,
        signalType: string,
        signalValue?: string,
        metadata?: Record<string, any>,
    ) {
        const score = this.SIGNAL_SCORES[signalType] || 1;

        const signal = await this.prisma.leadSignal.create({
            data: {
                websiteLeadId: leadId,
                signalType,
                signalValue,
                score,
                metadata,
            },
        });

        // Recalculate lead score
        await this.updateLeadScore(leadId);

        return signal;
    }

    async getSignals(leadId: string) {
        return this.prisma.leadSignal.findMany({
            where: { websiteLeadId: leadId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // HOT LEAD IDENTIFICATION
    // =========================================

    /**
     * Get all leads with score >= 70 (qualified for demo)
     */
    async getHotLeads() {
        return this.prisma.websiteLead.findMany({
            where: {
                score: { gte: 70 },
                status: { notIn: ['WON', 'LOST'] },
            },
            include: {
                stakeholders: true,
                assignedTo: { select: { id: true, name: true, email: true } },
            },
            orderBy: { score: 'desc' },
        });
    }

    /**
     * Get leads that need follow-up (contacted but not yet qualified)
     */
    async getFollowUpLeads() {
        return this.prisma.websiteLead.findMany({
            where: {
                status: 'CONTACTED',
                score: { lt: 70 },
                nextFollowUp: { lte: new Date() },
            },
            orderBy: { nextFollowUp: 'asc' },
        });
    }

    // =========================================
    // PIPELINE METRICS
    // =========================================

    async getLeadFunnel() {
        const leads = await this.prisma.websiteLead.findMany();

        const funnel = {
            total: leads.length,
            new: leads.filter(l => l.status === 'NEW').length,
            contacted: leads.filter(l => l.status === 'CONTACTED').length,
            qualified: leads.filter(l => l.status === 'QUALIFIED').length,
            demo: leads.filter(l => l.status === 'DEMO_SCHEDULED').length,
            proposal: leads.filter(l => l.status === 'PROPOSAL').length,
            won: leads.filter(l => l.status === 'WON').length,
            lost: leads.filter(l => l.status === 'LOST').length,
            hotLeads: leads.filter(l => l.score >= 70 && !['WON', 'LOST'].includes(l.status)).length,
            avgScore: leads.length > 0
                ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length)
                : 0,
        };

        return funnel;
    }

    /**
     * Industry breakdown for ABM targeting
     */
    async getIndustryBreakdown() {
        const leads = await this.prisma.websiteLead.findMany();

        const byIndustry: Record<string, { count: number; avgScore: number; hotCount: number }> = {};

        for (const lead of leads) {
            if (!byIndustry[lead.industry]) {
                byIndustry[lead.industry] = { count: 0, avgScore: 0, hotCount: 0 };
            }
            byIndustry[lead.industry].count++;
            byIndustry[lead.industry].avgScore += lead.score;
            if (lead.score >= 70) byIndustry[lead.industry].hotCount++;
        }

        // Calculate averages
        for (const industry of Object.keys(byIndustry)) {
            byIndustry[industry].avgScore = Math.round(
                byIndustry[industry].avgScore / byIndustry[industry].count,
            );
        }

        return byIndustry;
    }
}
