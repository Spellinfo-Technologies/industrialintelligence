import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Expansion Revenue Engine — FULL IMPLEMENTATION
 * 
 * Detects upsell opportunities:
 * - Branch growth signals
 * - Multi-facility expansion
 * - CXO engagement
 * - Feature usage patterns
 * - Compliance/governance needs
 * - Integration requests
 * 
 * Triggers:
 * - Proactive upgrade suggestions
 * - Founder follow-up tasks
 * - Advisory conversations
 */
@Injectable()
export class ExpansionService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // EXPANSION SIGNAL DETECTION
    // =========================================

    /**
     * Complete expansion analysis for a company
     */
    async analyzeExpansionSignals(crmCompanyId: string): Promise<ExpansionAnalysis | null> {
        const company = await this.prisma.cRMCompany.findUnique({
            where: { id: crmCompanyId },
            include: {
                subscriptions: true,
                deals: true,
                activities: { orderBy: { createdAt: 'desc' }, take: 50 },
                contacts: true,
                tickets: { orderBy: { createdAt: 'desc' }, take: 20 },
            },
        });

        if (!company) return null;

        const signals: ExpansionSignal[] = [];

        // 1. Branch Expansion Detection
        const branchSignal = this.detectBranchExpansion(company.activities);
        if (branchSignal) signals.push(branchSignal);

        // 2. Multi-Facility Scaling
        const facilitySignal = this.detectMultiFacilityScaling(company);
        if (facilitySignal) signals.push(facilitySignal);

        // 3. CXO Engagement Increase
        const cxoSignal = this.detectCXOEngagement(company.contacts, company.activities);
        if (cxoSignal) signals.push(cxoSignal);

        // 4. Subscription Upgrade Potential
        const subscriptionSignal = this.detectSubscriptionUpgrade(company.subscriptions);
        if (subscriptionSignal) signals.push(subscriptionSignal);

        // 5. High Engagement = Expansion Ready
        const engagementSignal = this.detectHighEngagement(company.activities);
        if (engagementSignal) signals.push(engagementSignal);

        // 6. Governance/Compliance Needs
        const governanceSignal = this.detectGovernanceNeed(company.activities, company.tickets);
        if (governanceSignal) signals.push(governanceSignal);

        // 7. Integration Requests
        const integrationSignal = this.detectIntegrationRequests(company.activities, company.tickets);
        if (integrationSignal) signals.push(integrationSignal);

        // 8. User Growth Signals
        const userGrowthSignal = this.detectUserGrowthSignals(company.activities);
        if (userGrowthSignal) signals.push(userGrowthSignal);

        const totalScore = signals.reduce((sum, s) => sum + s.score, 0);
        const priority = this.calculatePriority(totalScore);

        return {
            companyId: crmCompanyId,
            companyName: company.name,
            industry: company.industry,
            currentTier: company.subscriptions[0]?.planTier || 'UNKNOWN',
            signals,
            totalScore,
            priority,
            recommendation: this.getExpansionRecommendation(signals, totalScore),
            suggestedActions: this.getSuggestedActions(signals, priority),
            estimatedExpansionValue: this.estimateExpansionValue(company, signals),
            analysisDate: new Date().toISOString(),
        };
    }

    private detectBranchExpansion(activities: any[]): ExpansionSignal | null {
        const branchKeywords = ['branch', 'facility', 'plant', 'unit', 'location', 'site', 'factory'];
        const mentions = activities.filter((a: any) =>
            branchKeywords.some(kw =>
                a.description?.toLowerCase().includes(kw) ||
                a.subject?.toLowerCase().includes(kw)
            )
        );

        if (mentions.length >= 2) {
            return {
                type: 'BRANCH_EXPANSION',
                description: 'Multiple mentions of new branches/facilities in conversations',
                score: 30,
                evidence: mentions.slice(0, 3).map((a: any) => a.subject || a.description?.slice(0, 50)),
                actionType: 'SCHEDULE_CALL',
            };
        }
        return null;
    }

    private detectMultiFacilityScaling(company: any): ExpansionSignal | null {
        const scalingKeywords = ['scale', 'expand', 'rollout', 'all plants', 'group-wide', 'corporate', 'replicate'];
        const mentions = company.activities.filter((a: any) =>
            scalingKeywords.some(kw => a.description?.toLowerCase().includes(kw))
        );

        if (mentions.length >= 1) {
            return {
                type: 'MULTI_FACILITY',
                description: 'Interest in multi-facility or group-wide deployment',
                score: 35,
                evidence: mentions.slice(0, 2).map((a: any) => a.subject),
                actionType: 'FOUNDER_CALL',
            };
        }
        return null;
    }

    private detectCXOEngagement(contacts: any[], activities: any[]): ExpansionSignal | null {
        const cxoRoles = ['ceo', 'coo', 'cfo', 'owner', 'founder', 'director', 'md', 'managing'];
        const cxoContacts = contacts.filter((c: any) =>
            cxoRoles.some(role => c.title?.toLowerCase().includes(role))
        );

        const recentActivities = activities.filter((a: any) => {
            const activityDate = new Date(a.createdAt);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            return activityDate >= thirtyDaysAgo;
        });

        const cxoInvolved = recentActivities.filter((a: any) =>
            cxoContacts.some((c: any) =>
                a.description?.toLowerCase().includes(c.name?.toLowerCase()) ||
                a.subject?.toLowerCase().includes(c.name?.toLowerCase())
            )
        );

        if (cxoContacts.length >= 2 && cxoInvolved.length >= 2) {
            return {
                type: 'CXO_ENGAGEMENT',
                description: 'High CXO-level engagement in recent 30 days',
                score: 25,
                evidence: cxoContacts.map((c: any) => `${c.name} (${c.title})`),
                actionType: 'EXECUTIVE_MEETING',
            };
        }
        return null;
    }

    private detectSubscriptionUpgrade(subscriptions: any[]): ExpansionSignal | null {
        const activeSubscription = subscriptions.find((s: any) => s.status === 'ACTIVE');
        if (!activeSubscription) return null;

        if (['FOUNDATION', 'STARTER', 'SMB'].includes(activeSubscription.planTier)) {
            return {
                type: 'TIER_UPGRADE',
                description: `Currently on ${activeSubscription.planTier} tier, eligible for GROWTH/ENTERPRISE upgrade`,
                score: 20,
                evidence: [`Current plan: ${activeSubscription.planName}`, `Monthly: ₹${activeSubscription.monthlyFee}`],
                actionType: 'PROPOSAL',
            };
        }
        return null;
    }

    private detectHighEngagement(activities: any[]): ExpansionSignal | null {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentActivities = activities.filter((a: any) =>
            new Date(a.createdAt) >= thirtyDaysAgo
        );

        if (recentActivities.length >= 15) {
            return {
                type: 'HIGH_ENGAGEMENT',
                description: 'Exceptionally high activity frequency indicates strong adoption',
                score: 15,
                evidence: [`${recentActivities.length} activities in last 30 days`],
                actionType: 'CHECK_IN',
            };
        }
        return null;
    }

    private detectGovernanceNeed(activities: any[], tickets: any[]): ExpansionSignal | null {
        const governanceKeywords = ['audit', 'compliance', 'iso', 'soc', 'gdpr', 'regulatory', 'governance', 'certification'];

        const activityMentions = activities.filter((a: any) =>
            governanceKeywords.some(kw => a.description?.toLowerCase().includes(kw))
        );

        const ticketMentions = tickets.filter((t: any) =>
            governanceKeywords.some(kw =>
                t.subject?.toLowerCase().includes(kw) ||
                t.description?.toLowerCase().includes(kw)
            )
        );

        if (activityMentions.length + ticketMentions.length >= 2) {
            return {
                type: 'COMPLIANCE_NEED',
                description: 'Governance and compliance-related discussions detected',
                score: 25,
                evidence: ['Audit/compliance mentions in conversations', 'Potential need for GOVERNANCE tier'],
                actionType: 'GOVERNANCE_PROPOSAL',
            };
        }
        return null;
    }

    private detectIntegrationRequests(activities: any[], tickets: any[]): ExpansionSignal | null {
        const integrationKeywords = ['api', 'integration', 'connect', 'sync', 'erp', 'sap', 'export', 'import', 'webhook'];

        const mentions = [...activities, ...tickets].filter((item: any) =>
            integrationKeywords.some(kw =>
                item.description?.toLowerCase().includes(kw) ||
                item.subject?.toLowerCase().includes(kw)
            )
        );

        if (mentions.length >= 2) {
            return {
                type: 'INTEGRATION_REQUEST',
                description: 'Integration and API discussions indicate deeper platform adoption',
                score: 20,
                evidence: mentions.slice(0, 2).map((m: any) => m.subject || 'Integration discussion'),
                actionType: 'TECHNICAL_CALL',
            };
        }
        return null;
    }

    private detectUserGrowthSignals(activities: any[]): ExpansionSignal | null {
        const userKeywords = ['more users', 'additional users', 'new team', 'department', 'training', 'onboard more'];

        const mentions = activities.filter((a: any) =>
            userKeywords.some(kw => a.description?.toLowerCase().includes(kw))
        );

        if (mentions.length >= 1) {
            return {
                type: 'USER_GROWTH',
                description: 'Request for additional users or team expansion',
                score: 20,
                evidence: mentions.slice(0, 2).map((a: any) => a.subject || 'User expansion discussion'),
                actionType: 'LICENSE_PROPOSAL',
            };
        }
        return null;
    }

    private calculatePriority(score: number): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' {
        if (score >= 70) return 'CRITICAL';
        if (score >= 50) return 'HIGH';
        if (score >= 25) return 'MEDIUM';
        return 'LOW';
    }

    private getExpansionRecommendation(signals: ExpansionSignal[], score: number): string {
        if (score >= 70) {
            return 'IMMEDIATE ACTION: Schedule founder-led expansion discussion. Multi-facility or enterprise upgrade highly probable.';
        }
        if (score >= 50) {
            return 'PRIORITY: Strong expansion signals detected. Account Manager should schedule strategic review within 1 week.';
        }
        if (score >= 25) {
            return 'MONITOR: Moderate expansion potential. Continue nurturing with value-add touchpoints.';
        }
        return 'NURTURE: Low expansion signals. Focus on adoption and engagement before expansion discussion.';
    }

    private getSuggestedActions(signals: ExpansionSignal[], priority: string): string[] {
        const actions: string[] = [];

        if (priority === 'CRITICAL' || priority === 'HIGH') {
            actions.push('Schedule Founder/CEO strategy call');
            actions.push('Prepare ROI impact summary');
        }

        for (const signal of signals) {
            switch (signal.actionType) {
                case 'FOUNDER_CALL':
                    actions.push('Escalate to Founder for executive discussion');
                    break;
                case 'PROPOSAL':
                    actions.push('Draft upgrade proposal with value justification');
                    break;
                case 'GOVERNANCE_PROPOSAL':
                    actions.push('Present GOVERNANCE tier benefits and compliance features');
                    break;
                case 'LICENSE_PROPOSAL':
                    actions.push('Prepare user license expansion quote');
                    break;
                case 'TECHNICAL_CALL':
                    actions.push('Schedule technical integration discussion');
                    break;
            }
        }

        return [...new Set(actions)].slice(0, 5);
    }

    private estimateExpansionValue(company: any, signals: ExpansionSignal[]): number {
        const currentMRR = Number(company.subscriptions[0]?.monthlyFee || 0);
        let multiplier = 1.0;

        for (const signal of signals) {
            switch (signal.type) {
                case 'MULTI_FACILITY':
                    multiplier += 2.0;
                    break;
                case 'BRANCH_EXPANSION':
                    multiplier += 1.0;
                    break;
                case 'TIER_UPGRADE':
                    multiplier += 0.5;
                    break;
                case 'USER_GROWTH':
                    multiplier += 0.3;
                    break;
                case 'COMPLIANCE_NEED':
                    multiplier += 0.5;
                    break;
            }
        }

        return Math.round(currentMRR * multiplier);
    }

    // =========================================
    // EXPANSION OPPORTUNITIES LIST
    // =========================================

    async getExpansionOpportunities(): Promise<ExpansionAnalysis[]> {
        const activeCompanies = await this.prisma.cRMCompany.findMany({
            where: { status: 'CUSTOMER' },
            include: {
                subscriptions: { where: { status: 'ACTIVE' } },
                contacts: true,
            },
        });

        const opportunities: ExpansionAnalysis[] = [];

        for (const company of activeCompanies) {
            const analysis = await this.analyzeExpansionSignals(company.id);
            if (analysis && analysis.totalScore >= 25) {
                opportunities.push(analysis);
            }
        }

        return opportunities.sort((a, b) => b.totalScore - a.totalScore);
    }

    // =========================================
    // PROACTIVE UPGRADE TRIGGERS
    // =========================================

    /**
     * Create founder follow-up task for high-value expansion
     */
    async createFounderFollowUp(
        crmCompanyId: string,
        analysis: ExpansionAnalysis,
        userId: string,
    ) {
        const task = await this.prisma.activity.create({
            data: {
                type: 'TASK',
                subject: `[EXPANSION] ${analysis.companyName} - ${analysis.priority} Priority`,
                description: `
Expansion Score: ${analysis.totalScore}
Priority: ${analysis.priority}
Estimated Value: ₹${analysis.estimatedExpansionValue?.toLocaleString()}/mo

Signals Detected:
${analysis.signals.map(s => `• ${s.type}: ${s.description}`).join('\n')}

Recommended Actions:
${analysis.suggestedActions.map(a => `• ${a}`).join('\n')}

Recommendation: ${analysis.recommendation}
                `.trim(),
                dueDate: this.getFollowUpDate(analysis.priority),
                companyId: crmCompanyId,
                userId,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'ExpansionTask',
            resourceId: task.id,
            details: { crmCompanyId, score: analysis.totalScore, priority: analysis.priority },
        });

        return task;
    }

    private getFollowUpDate(priority: string): Date {
        const date = new Date();
        switch (priority) {
            case 'CRITICAL':
                date.setDate(date.getDate() + 1);
                break;
            case 'HIGH':
                date.setDate(date.getDate() + 3);
                break;
            case 'MEDIUM':
                date.setDate(date.getDate() + 7);
                break;
            default:
                date.setDate(date.getDate() + 14);
        }
        return date;
    }

    // =========================================
    // UPSELL TRACKING
    // =========================================

    async logUpsellAttempt(
        crmCompanyId: string,
        upsellType: string,
        outcome: 'SUCCESS' | 'PENDING' | 'DECLINED' | 'DEFERRED',
        notes: string,
        valueChange: number,
        userId: string,
    ) {
        await this.prisma.activity.create({
            data: {
                type: 'UPSELL',
                subject: `Upsell: ${upsellType} - ${outcome}`,
                description: notes,
                outcome,
                companyId: crmCompanyId,
                userId,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'UpsellAttempt',
            details: { crmCompanyId, upsellType, outcome, valueChange },
        });

        return { success: true, outcome };
    }

    // =========================================
    // EXPANSION METRICS
    // =========================================

    async getExpansionMetrics() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const upsellActivities = await this.prisma.activity.findMany({
            where: {
                type: 'UPSELL',
                createdAt: { gte: thirtyDaysAgo },
            },
        });

        const successful = upsellActivities.filter(a => a.outcome === 'SUCCESS').length;
        const pending = upsellActivities.filter(a => a.outcome === 'PENDING').length;
        const declined = upsellActivities.filter(a => a.outcome === 'DECLINED').length;

        const opportunities = await this.getExpansionOpportunities();

        return {
            period: 'last_30_days',
            totalOpportunities: opportunities.length,
            byPriority: {
                critical: opportunities.filter(o => o.priority === 'CRITICAL').length,
                high: opportunities.filter(o => o.priority === 'HIGH').length,
                medium: opportunities.filter(o => o.priority === 'MEDIUM').length,
            },
            upsellAttempts: {
                total: upsellActivities.length,
                successful,
                pending,
                declined,
                successRate: upsellActivities.length > 0 ? Math.round((successful / upsellActivities.length) * 100) : 0,
            },
            estimatedPipelineValue: opportunities.reduce((sum, o) => sum + (o.estimatedExpansionValue || 0), 0),
        };
    }
}

export interface ExpansionSignal {
    type: 'BRANCH_EXPANSION' | 'MULTI_FACILITY' | 'CXO_ENGAGEMENT' | 'TIER_UPGRADE' | 'HIGH_ENGAGEMENT' | 'COMPLIANCE_NEED' | 'INTEGRATION_REQUEST' | 'USER_GROWTH';
    description: string;
    score: number;
    evidence: string[];
    actionType: 'SCHEDULE_CALL' | 'FOUNDER_CALL' | 'EXECUTIVE_MEETING' | 'PROPOSAL' | 'GOVERNANCE_PROPOSAL' | 'LICENSE_PROPOSAL' | 'TECHNICAL_CALL' | 'CHECK_IN';
}

export interface ExpansionAnalysis {
    companyId: string;
    companyName: string;
    industry: string;
    currentTier: string;
    signals: ExpansionSignal[];
    totalScore: number;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    recommendation: string;
    suggestedActions: string[];
    estimatedExpansionValue?: number;
    analysisDate: string;
}

