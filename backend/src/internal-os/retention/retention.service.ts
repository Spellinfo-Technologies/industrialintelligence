import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Retention Intelligence Service
 * 
 * Tracks customer health and renewal readiness:
 * - Adoption depth
 * - Executive engagement
 * - Churn risk signals
 * - QBR automation
 */
@Injectable()
export class RetentionService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // HEALTH SCORE CALCULATION
    // =========================================

    /**
     * Calculate comprehensive health score for a company
     */
    async calculateHealthScore(crmCompanyId: string): Promise<HealthAssessment> {
        const company = await this.prisma.cRMCompany.findUnique({
            where: { id: crmCompanyId },
            include: {
                subscriptions: { where: { status: 'ACTIVE' } },
                activities: { orderBy: { createdAt: 'desc' }, take: 50 },
                tickets: { orderBy: { createdAt: 'desc' }, take: 20 },
                contacts: true,
            },
        });

        if (!company) {
            throw new Error('Company not found');
        }

        // Calculate component scores
        const adoptionScore = this.calculateAdoptionScore(company.activities);
        const engagementScore = this.calculateEngagementScore(company.activities, company.contacts);
        const supportScore = this.calculateSupportScore(company.tickets);
        const contractScore = this.calculateContractScore(company.subscriptions);

        // Weighted health score
        const healthScore = Math.round(
            adoptionScore * 0.30 +
            engagementScore * 0.25 +
            supportScore * 0.25 +
            contractScore * 0.20
        );

        // Determine risk level
        const riskLevel = healthScore >= 70 ? 'LOW' : healthScore >= 40 ? 'MEDIUM' : 'HIGH';

        return {
            companyId: crmCompanyId,
            companyName: company.name,
            healthScore,
            riskLevel,
            trend: 'STABLE',
            components: {
                adoption: adoptionScore,
                engagement: engagementScore,
                support: supportScore,
                contract: contractScore,
            },
            riskFactors: this.identifyRiskFactors(company, healthScore),
            recommendations: this.getRetentionRecommendations(healthScore, riskLevel),
        };
    }

    private calculateAdoptionScore(activities: any[]): number {
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);

        const recentActivities = activities.filter(a => new Date(a.createdAt) >= last30Days);
        const uniqueDays = new Set(recentActivities.map(a =>
            new Date(a.createdAt).toDateString()
        )).size;

        return Math.min(100, Math.round((uniqueDays / 15) * 100));
    }

    private calculateEngagementScore(activities: any[], contacts: any[]): number {
        const cxoRoles = ['ceo', 'coo', 'cfo', 'owner', 'founder', 'director'];
        const hasCXOContact = contacts.some(c =>
            cxoRoles.some(role => c.title?.toLowerCase().includes(role))
        );

        const meetings = activities.filter(a => a.type === 'MEETING');
        const last90Days = new Date();
        last90Days.setDate(last90Days.getDate() - 90);
        const recentMeetings = meetings.filter(m => new Date(m.createdAt) >= last90Days);

        let score = 50;
        if (hasCXOContact) score += 25;
        if (recentMeetings.length >= 2) score += 25;

        return Math.min(100, score);
    }

    private calculateSupportScore(tickets: any[]): number {
        if (tickets.length === 0) return 80;

        const resolvedTickets = tickets.filter(t => t.status === 'RESOLVED');
        const resolutionRate = resolvedTickets.length / tickets.length;

        const criticalTickets = tickets.filter(t => t.severity === 'CRITICAL');

        let score = Math.round(resolutionRate * 100);
        score -= criticalTickets.length * 10;

        return Math.max(0, Math.min(100, score));
    }

    private calculateContractScore(subscriptions: any[]): number {
        const active = subscriptions.find(s => s.status === 'ACTIVE');
        if (!active) return 0;

        const endDate = new Date(active.endDate);
        const daysToRenewal = Math.floor((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

        if (daysToRenewal > 90) return 100;
        if (daysToRenewal > 60) return 80;
        if (daysToRenewal > 30) return 60;
        return 40;
    }

    private identifyRiskFactors(company: any, healthScore: number): string[] {
        const risks: string[] = [];

        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        const recentActivities = company.activities.filter((a: any) =>
            new Date(a.createdAt) >= last30Days
        );

        if (recentActivities.length < 5) {
            risks.push('Low activity in last 30 days');
        }

        const criticalTickets = company.tickets.filter(
            (t: any) => t.status !== 'RESOLVED' && t.severity === 'CRITICAL'
        );
        if (criticalTickets.length > 0) {
            risks.push('Unresolved critical support tickets');
        }

        const cxoRoles = ['ceo', 'coo', 'cfo', 'owner', 'director'];
        const hasCXO = company.contacts.some((c: any) =>
            cxoRoles.some(r => c.title?.toLowerCase().includes(r))
        );
        if (!hasCXO) {
            risks.push('No executive stakeholder identified');
        }

        const activeSub = company.subscriptions.find((s: any) => s.status === 'ACTIVE');
        if (activeSub) {
            const daysToRenewal = Math.floor(
                (new Date(activeSub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );
            if (daysToRenewal < 30) {
                risks.push('Approaching renewal in less than 30 days');
            }
        }

        return risks;
    }

    private getRetentionRecommendations(healthScore: number, riskLevel: string): string[] {
        const recs: string[] = [];

        if (riskLevel === 'HIGH') {
            recs.push('Schedule executive check-in call immediately');
            recs.push('Identify and address blockers to adoption');
            recs.push('Consider CSM escalation');
        } else if (riskLevel === 'MEDIUM') {
            recs.push('Increase touchpoint frequency');
            recs.push('Share success stories and best practices');
        } else {
            recs.push('Explore expansion opportunities');
            recs.push('Consider case study or testimonial request');
        }

        return recs;
    }

    // =========================================
    // CUSTOMER HEALTH DASHBOARD
    // =========================================

    async getHealthDashboard() {
        const customers = await this.prisma.cRMCompany.findMany({
            where: { status: 'CUSTOMER' },
            include: {
                subscriptions: { where: { status: 'ACTIVE' } },
                activities: { orderBy: { createdAt: 'desc' }, take: 20 },
                tickets: { where: { status: { not: 'RESOLVED' } } },
                contacts: true,
            },
        });

        const healthData = await Promise.all(
            customers.map(async c => {
                const health = await this.calculateHealthScore(c.id);
                return { ...c, health };
            })
        );

        const atRisk = healthData.filter(c => c.health.riskLevel === 'HIGH');
        const healthy = healthData.filter(c => c.health.riskLevel === 'LOW');

        const avgHealthScore = healthData.reduce((sum, c) =>
            sum + c.health.healthScore, 0
        ) / healthData.length || 0;

        return {
            totalCustomers: customers.length,
            atRiskCount: atRisk.length,
            healthyCount: healthy.length,
            avgHealthScore: Math.round(avgHealthScore),
            atRiskCustomers: atRisk.map(c => ({
                id: c.id,
                name: c.name,
                healthScore: c.health.healthScore,
                riskFactors: c.health.riskFactors,
            })),
            renewingIn30Days: customers.filter(c => {
                const sub = c.subscriptions[0];
                if (!sub || !sub.endDate) return false;
                const days = Math.floor(
                    (new Date(sub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                return days <= 30;
            }).map(c => ({ id: c.id, name: c.name })),
        };
    }

    // =========================================
    // QBR AUTOMATION
    // =========================================

    async getQBRDue() {
        // Get all customers and find those who need QBR
        const customers = await this.prisma.cRMCompany.findMany({
            where: { status: 'CUSTOMER' },
            include: {
                subscriptions: { where: { status: 'ACTIVE' } },
                activities: {
                    where: { type: 'MEETING', subject: { contains: 'QBR' } },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });

        const qbrDue = customers.filter(c => {
            const lastQBR = c.activities[0];
            if (!lastQBR) return true; // Never had a QBR

            const daysSinceQBR = Math.floor(
                (Date.now() - new Date(lastQBR.createdAt).getTime()) / (1000 * 60 * 60 * 24)
            );
            return daysSinceQBR >= 90; // QBR every 90 days
        });

        return qbrDue.map(c => ({
            companyId: c.id,
            companyName: c.name,
            lastQBR: c.activities[0]?.createdAt || null,
            daysSinceQBR: c.activities[0]
                ? Math.floor((Date.now() - new Date(c.activities[0].createdAt).getTime()) / (1000 * 60 * 60 * 24))
                : null,
        }));
    }

    async scheduleQBR(
        crmCompanyId: string,
        scheduledDate: Date,
        attendees: string[],
        userId: string,
    ) {
        await this.prisma.activity.create({
            data: {
                type: 'MEETING',
                subject: 'Quarterly Business Review',
                description: `QBR scheduled with attendees: ${attendees.join(', ')}`,
                dueDate: scheduledDate,
                companyId: crmCompanyId,
                userId,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'QBR',
            details: { crmCompanyId, scheduledDate, attendees },
        });

        return { success: true, scheduledDate };
    }
}

export interface HealthAssessment {
    companyId: string;
    companyName: string;
    healthScore: number;
    riskLevel: string;
    trend: string;
    components: {
        adoption: number;
        engagement: number;
        support: number;
        contract: number;
    };
    riskFactors: string[];
    recommendations: string[];
}
