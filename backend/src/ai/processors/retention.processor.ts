import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AI_QUEUES } from '../ai.constants';

/**
 * RetentionProcessor - Churn Prevention & Expansion
 * 
 * Monitors customer health using AISignal model for risk detection.
 */

interface RetentionJob {
    branchId: string;
    crmCompanyId?: string;
    checkType: 'usage_drop' | 'kpi_regression' | 'error_spike' | 'expansion_check' | 'full_health';
}

interface HealthIndicator {
    metric: string;
    current: number;
    baseline: number;
    trend: 'up' | 'down' | 'stable';
    risk: 'low' | 'medium' | 'high';
}

@Injectable()
@Processor(AI_QUEUES.RETENTION)
export class RetentionProcessor extends WorkerHost {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    async process(job: Job<RetentionJob>): Promise<any> {
        const { branchId, crmCompanyId, checkType } = job.data;

        console.log(`[AI:Retention] Running ${checkType} check for ${branchId}`);

        try {
            const indicators = await this.collectHealthIndicators(branchId);
            const riskLevel = this.calculateRiskLevel(indicators);

            if (riskLevel === 'high' && crmCompanyId) {
                await this.createChurnAlert(crmCompanyId, indicators);
            }

            // Check for expansion opportunities
            if ((checkType === 'expansion_check' || checkType === 'full_health') && crmCompanyId) {
                const expansionScore = await this.checkExpansionOpportunity(branchId);
                if (expansionScore > 0.7) {
                    await this.createExpansionSignal(crmCompanyId, expansionScore);
                }
            }

            return {
                success: true,
                branchId,
                riskLevel,
                indicators: indicators.length,
            };
        } catch (error) {
            console.error('[AI:Retention] Error:', error);
            throw error;
        }
    }

    private async collectHealthIndicators(branchId: string): Promise<HealthIndicator[]> {
        const indicators: HealthIndicator[] = [];

        // Login frequency
        const recentLogins = await this.prisma.auditLog.count({
            where: {
                branchId,
                action: 'LOGIN',
                createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            },
        });

        const previousLogins = await this.prisma.auditLog.count({
            where: {
                branchId,
                action: 'LOGIN',
                createdAt: {
                    gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
                    lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                },
            },
        });

        const loginTrend = recentLogins < previousLogins * 0.7 ? 'down' :
            recentLogins > previousLogins * 1.3 ? 'up' : 'stable';

        indicators.push({
            metric: 'login_frequency',
            current: recentLogins,
            baseline: previousLogins,
            trend: loginTrend,
            risk: loginTrend === 'down' ? 'high' : 'low',
        });

        return indicators;
    }

    private calculateRiskLevel(indicators: HealthIndicator[]): 'low' | 'medium' | 'high' {
        const highRiskCount = indicators.filter(i => i.risk === 'high').length;
        const mediumRiskCount = indicators.filter(i => i.risk === 'medium').length;

        if (highRiskCount >= 2) return 'high';
        if (highRiskCount >= 1 || mediumRiskCount >= 2) return 'medium';
        return 'low';
    }

    private async createChurnAlert(crmCompanyId: string, indicators: HealthIndicator[]): Promise<void> {
        console.log(`[AI:Retention] CHURN RISK DETECTED for company ${crmCompanyId}`);

        const filteredIndicators = indicators
            .filter(i => i.risk !== 'low')
            .map(i => ({ metric: i.metric, current: i.current, baseline: i.baseline, trend: i.trend, risk: i.risk }));

        await this.prisma.aISignal.create({
            data: {
                crmCompanyId,
                signalType: 'RISK',
                signalValue: 'High churn probability - multiple declining health indicators',
                confidence: 0.85,
                impact: 'HIGH',
                actionRequired: true,
                metadata: { indicators: filteredIndicators },
            },
        });
    }

    private async checkExpansionOpportunity(branchId: string): Promise<number> {
        let score = 0.5;

        // High production volume
        const batchCount = await this.prisma.productionBatch.count({
            where: {
                branchId,
                createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            },
        });

        if (batchCount > 100) score += 0.2;
        if (batchCount > 500) score += 0.1;

        return Math.min(1, score);
    }

    private async createExpansionSignal(crmCompanyId: string, score: number): Promise<void> {
        console.log(`[AI:Retention] EXPANSION OPPORTUNITY for company ${crmCompanyId}, score: ${score}`);

        await this.prisma.aISignal.create({
            data: {
                crmCompanyId,
                signalType: 'EXPANSION',
                signalValue: 'High usage indicates expansion opportunity',
                confidence: score,
                impact: 'HIGH',
                actionRequired: true,
            },
        });
    }
}
