import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ABM_TEMPLATES, getABMTemplate, IndustryTemplate } from './abm-templates';

/**
 * ABM (Account-Based Marketing) Service
 * 
 * Industry-specific sales enablement:
 * - Demo scripts
 * - ROI narratives
 * - Messaging templates
 * - Objection handling
 */
@Injectable()
export class ABMService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get ABM template for an industry
     */
    getTemplate(industry: string): IndustryTemplate | null {
        return getABMTemplate(industry);
    }

    /**
     * List all available industry templates
     */
    listIndustries() {
        return Object.entries(ABM_TEMPLATES).map(([key, template]) => ({
            key,
            displayName: template.displayName,
            painPointCount: template.painPoints.length,
        }));
    }

    /**
     * Get demo script for an industry
     */
    getDemoScript(industry: string) {
        const template = getABMTemplate(industry);
        if (!template) return null;

        return {
            industry: template.displayName,
            script: template.demoScript,
            keyMetrics: template.keyMetrics,
            caseStudy: template.caseStudySummary,
        };
    }

    /**
     * Get objection handling guide for an industry
     */
    getObjectionHandling(industry: string) {
        const template = getABMTemplate(industry);
        if (!template) return null;

        return {
            industry: template.displayName,
            objections: template.objectionHandling,
        };
    }

    /**
     * Get ROI narrative for company preparation
     */
    async prepareCompanyBrief(crmCompanyId: string) {
        const company = await this.prisma.cRMCompany.findUnique({
            where: { id: crmCompanyId },
            include: {
                contacts: true,
                deals: { orderBy: { createdAt: 'desc' }, take: 1 },
                demos: { orderBy: { scheduledAt: 'desc' }, take: 3 },
                activities: { orderBy: { createdAt: 'desc' }, take: 10 },
            },
        });

        if (!company) return null;

        const template = getABMTemplate(company.industry);

        return {
            company: {
                id: company.id,
                name: company.name,
                industry: company.industry,
                website: company.website,
                revenue: company.annualRevenue,
                employees: company.employeeCount,
            },
            contacts: company.contacts.map(c => ({
                name: c.name,
                role: c.title,
                isPrimary: c.isPrimary,
            })),
            recentDeal: company.deals[0] ? {
                title: company.deals[0].title,
                value: company.deals[0].value,
                stage: company.deals[0].stage,
            } : null,
            demoHistory: company.demos.map(d => ({
                date: d.scheduledAt,
                type: d.demoType,
                outcome: d.outcome,
            })),
            abmGuidance: template ? {
                painPoints: template.painPoints,
                roiNarrative: template.roiNarrative,
                demoScript: template.demoScript,
                keyMetrics: template.keyMetrics,
                objectionHandling: template.objectionHandling,
            } : null,
        };
    }

    /**
     * Get thought leadership content for an industry
     */
    getThoughtLeadership(industry: string) {
        const template = getABMTemplate(industry);
        if (!template) return null;

        return {
            industry: template.displayName,
            topics: template.thoughtLeadershipTopics,
            caseStudySummary: template.caseStudySummary,
        };
    }

    /**
     * Get leads by industry for ABM targeting
     */
    async getLeadsByIndustry() {
        const leads = await this.prisma.websiteLead.findMany({
            where: { status: { notIn: ['WON', 'LOST'] } },
            select: { industry: true, score: true, status: true },
        });

        const byIndustry: Record<string, { count: number; hotCount: number; avgScore: number }> = {};

        for (const lead of leads) {
            if (!byIndustry[lead.industry]) {
                byIndustry[lead.industry] = { count: 0, hotCount: 0, avgScore: 0 };
            }
            byIndustry[lead.industry].count++;
            byIndustry[lead.industry].avgScore += lead.score;
            if (lead.score >= 70) byIndustry[lead.industry].hotCount++;
        }

        // Calculate averages and add template availability
        return Object.entries(byIndustry).map(([industry, data]) => ({
            industry,
            count: data.count,
            hotCount: data.hotCount,
            avgScore: Math.round(data.avgScore / data.count),
            hasTemplate: !!getABMTemplate(industry),
        })).sort((a, b) => b.count - a.count);
    }
}
