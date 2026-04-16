import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    IndustryType,
    IndustryKpiConfig,
    KpiDefinition,
    getIndustryConfig,
    getKpiDefinition,
    evaluateKpiStatus,
} from './industry-kpi.config';

export interface KpiValue {
    id: string;
    name: string;
    value: number;
    unit: string;
    status: 'critical' | 'warning' | 'on_target' | 'excellent';
    trend: 'up' | 'down' | 'flat';
    previousValue?: number;
}

export interface IndustryDashboard {
    industryType: IndustryType;
    industryName: string;
    branchId: string;
    branchName: string;
    generatedAt: Date;
    kpis: KpiValue[];
    alerts: Array<{
        severity: string;
        message: string;
        kpiId: string;
        value: number;
    }>;
}

@Injectable()
export class IndustryKpiService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get industry-specific dashboard with KPIs
     */
    async getIndustryDashboard(branchId: string): Promise<IndustryDashboard> {
        // Get branch with industry info
        const branch = await this.prisma.branch.findUnique({
            where: { id: branchId },
            include: {
                company: {
                    include: { industry: true },
                },
            },
        });

        if (!branch) {
            throw new Error('Branch not found');
        }

        const industryCode = branch.company.industry.code.toLowerCase() as IndustryType;
        const config = getIndustryConfig(industryCode);

        // Calculate current KPIs
        const kpis = await this.calculateKpis(branchId, config);

        // Check for alerts
        const alerts = this.checkAlerts(kpis, config);

        return {
            industryType: industryCode,
            industryName: config.displayName,
            branchId,
            branchName: branch.name,
            generatedAt: new Date(),
            kpis,
            alerts,
        };
    }

    /**
     * Get available KPIs for an industry
     */
    getAvailableKpis(industryType: IndustryType): KpiDefinition[] {
        const config = getIndustryConfig(industryType);
        return config.kpis;
    }

    /**
     * Calculate KPIs for a branch
     */
    private async calculateKpis(branchId: string, config: IndustryKpiConfig): Promise<KpiValue[]> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Get today's data
        const [todaySnapshot, yesterdaySnapshot] = await Promise.all([
            this.prisma.dailyKpiSnapshot.findUnique({
                where: { branchId_snapshotDate: { branchId, snapshotDate: today } },
            }),
            this.prisma.dailyKpiSnapshot.findUnique({
                where: { branchId_snapshotDate: { branchId, snapshotDate: yesterday } },
            }),
        ]);

        const kpis: KpiValue[] = [];

        // Calculate each KPI from the dashboard defaults
        for (const kpiId of config.defaultDashboardKpis) {
            const kpiDef = getKpiDefinition(config.industryType, kpiId);
            if (!kpiDef) continue;

            let value = 0;
            let previousValue: number | undefined;

            // Map KPI IDs to snapshot fields
            switch (kpiId) {
                case 'oee':
                    value = todaySnapshot ? Number(todaySnapshot.oee) : 0;
                    previousValue = yesterdaySnapshot ? Number(yesterdaySnapshot.oee) : undefined;
                    break;
                case 'linear_meters_per_hour':
                case 'batch_yield':
                    value = todaySnapshot ? Number(todaySnapshot.performance) : 0;
                    previousValue = yesterdaySnapshot ? Number(yesterdaySnapshot.performance) : undefined;
                    break;
                case 'board_waste_percent':
                case 'deviation_rate':
                    const produced = todaySnapshot?.producedQty || 0;
                    const rejected = todaySnapshot?.rejectedQty || 0;
                    value = produced > 0 ? (rejected / produced) * 100 : 0;
                    break;
                case 'on_time_delivery':
                case 'right_first_time':
                    value = todaySnapshot ? Number(todaySnapshot.qualityRate) : 0;
                    previousValue = yesterdaySnapshot ? Number(yesterdaySnapshot.qualityRate) : undefined;
                    break;
                default:
                    value = 0;
            }

            const status = evaluateKpiStatus(kpiDef, value);
            const trend = this.calculateTrend(value, previousValue);

            kpis.push({
                id: kpiId,
                name: kpiDef.name,
                value: Math.round(value * 10) / 10,
                unit: kpiDef.unit,
                status,
                trend,
                previousValue,
            });
        }

        return kpis;
    }

    /**
     * Check for alerts based on current KPI values
     */
    private checkAlerts(kpis: KpiValue[], config: IndustryKpiConfig): IndustryDashboard['alerts'] {
        const alerts: IndustryDashboard['alerts'] = [];

        for (const alertConfig of config.alerts) {
            const kpi = kpis.find(k => k.id === alertConfig.kpiId);
            if (!kpi) continue;

            let triggered = false;
            switch (alertConfig.condition) {
                case 'above':
                    triggered = kpi.value > alertConfig.values[0];
                    break;
                case 'below':
                    triggered = kpi.value < alertConfig.values[0];
                    break;
                case 'between':
                    triggered = kpi.value >= alertConfig.values[0] && kpi.value <= alertConfig.values[1];
                    break;
            }

            if (triggered) {
                alerts.push({
                    severity: alertConfig.severity,
                    message: alertConfig.message,
                    kpiId: alertConfig.kpiId,
                    value: kpi.value,
                });
            }
        }

        return alerts;
    }

    /**
     * Calculate trend based on current vs previous value
     */
    private calculateTrend(current: number, previous?: number): 'up' | 'down' | 'flat' {
        if (previous === undefined) return 'flat';
        const change = ((current - previous) / previous) * 100;
        if (change > 2) return 'up';
        if (change < -2) return 'down';
        return 'flat';
    }
}
