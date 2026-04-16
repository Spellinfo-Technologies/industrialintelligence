import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Executive Dashboard - All key metrics in one view
     */
    async getExecutiveDashboard() {
        const [
            revenue,
            pipeline,
            support,
            leads,
            subscriptions,
            health,
        ] = await Promise.all([
            this.getRevenueMetrics(),
            this.getPipelineMetrics(),
            this.getSupportMetrics(),
            this.getLeadMetrics(),
            this.getSubscriptionMetrics(),
            this.getCustomerHealthDistribution(),
        ]);

        return {
            revenue,
            pipeline,
            support,
            leads,
            subscriptions,
            customerHealth: health,
            generatedAt: new Date().toISOString(),
        };
    }

    /**
     * Revenue metrics - MRR, ARR, trends
     */
    private async getRevenueMetrics() {
        const activeSubscriptions = await this.prisma.subscription.findMany({
            where: { status: 'ACTIVE' },
        });

        const mrr = activeSubscriptions.reduce((sum, sub) => {
            let monthlyValue = Number(sub.monthlyFee);
            if (sub.billingCycle === 'QUARTERLY') monthlyValue = monthlyValue / 3;
            if (sub.billingCycle === 'ANNUAL') monthlyValue = monthlyValue / 12;
            return sum + monthlyValue;
        }, 0);

        // Get last month's invoices for actual revenue
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);

        const paidInvoices = await this.prisma.saasInvoice.findMany({
            where: {
                status: 'PAID',
                paidAt: { gte: lastMonth },
            },
        });

        const lastMonthRevenue = paidInvoices.reduce(
            (sum, inv) => sum + Number(inv.total),
            0,
        );

        return {
            mrr: Math.round(mrr),
            arr: Math.round(mrr * 12),
            lastMonthRevenue: Math.round(lastMonthRevenue),
            activeSubscriptions: activeSubscriptions.length,
        };
    }

    /**
     * Sales pipeline metrics
     */
    private async getPipelineMetrics() {
        const deals = await this.prisma.deal.findMany({
            where: { wonLost: null },
        });

        const totalValue = deals.reduce((sum, d) => sum + Number(d.value), 0);
        const weightedValue = deals.reduce(
            (sum, d) => sum + Number(d.value) * (d.probability / 100),
            0,
        );

        // Stage distribution
        const byStage: Record<string, { count: number; value: number }> = {};
        for (const deal of deals) {
            if (!byStage[deal.stage]) {
                byStage[deal.stage] = { count: 0, value: 0 };
            }
            byStage[deal.stage].count++;
            byStage[deal.stage].value += Number(deal.value);
        }

        // Win rate (last 90 days)
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const closedDeals = await this.prisma.deal.findMany({
            where: {
                actualClose: { gte: ninetyDaysAgo },
                wonLost: { not: null },
            },
        });

        const won = closedDeals.filter((d) => d.wonLost === 'WON').length;
        const winRate = closedDeals.length > 0
            ? Math.round((won / closedDeals.length) * 100)
            : 0;

        return {
            activeDeals: deals.length,
            totalValue: Math.round(totalValue),
            weightedValue: Math.round(weightedValue),
            byStage,
            winRate,
        };
    }

    /**
     * Support metrics
     */
    private async getSupportMetrics() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const tickets = await this.prisma.ticket.findMany({
            where: { createdAt: { gte: thirtyDaysAgo } },
        });

        const open = tickets.filter((t) =>
            ['OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER'].includes(t.status),
        ).length;

        const resolved = tickets.filter((t) => t.status === 'RESOLVED').length;
        const breached = tickets.filter((t) => t.slaBreach).length;

        return {
            last30Days: tickets.length,
            openTickets: open,
            resolvedTickets: resolved,
            slaBreaches: breached,
            slaComplianceRate: tickets.length > 0
                ? Math.round(((tickets.length - breached) / tickets.length) * 100)
                : 100,
        };
    }

    /**
     * Lead metrics
     */
    private async getLeadMetrics() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const leads = await this.prisma.websiteLead.findMany({
            where: { createdAt: { gte: thirtyDaysAgo } },
        });

        const byStatus: Record<string, number> = {};
        for (const lead of leads) {
            byStatus[lead.status] = (byStatus[lead.status] || 0) + 1;
        }

        const avgScore = leads.length > 0
            ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length)
            : 0;

        return {
            last30Days: leads.length,
            byStatus,
            avgScore,
            qualified: leads.filter((l) => l.score >= 70).length,
        };
    }

    /**
     * Subscription metrics
     */
    private async getSubscriptionMetrics() {
        const subscriptions = await this.prisma.subscription.findMany();

        const byStatus: Record<string, number> = {};
        const byTier: Record<string, number> = {};

        for (const sub of subscriptions) {
            byStatus[sub.status] = (byStatus[sub.status] || 0) + 1;
            byTier[sub.planTier] = (byTier[sub.planTier] || 0) + 1;
        }

        // Churn (cancelled in last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const churned = await this.prisma.subscription.count({
            where: {
                status: 'CANCELLED',
                updatedAt: { gte: thirtyDaysAgo },
            },
        });

        const active = subscriptions.filter((s) => s.status === 'ACTIVE').length;
        const churnRate = active + churned > 0
            ? Math.round((churned / (active + churned)) * 100)
            : 0;

        return {
            total: subscriptions.length,
            byStatus,
            byTier,
            churnRate,
        };
    }

    /**
     * Customer health distribution
     */
    private async getCustomerHealthDistribution() {
        // Get latest health score for each company
        const healthScores = await this.prisma.customerHealth.findMany({
            distinct: ['crmCompanyId'],
            orderBy: { lastAssessment: 'desc' },
        });

        const byRisk: Record<string, number> = { GREEN: 0, YELLOW: 0, RED: 0 };
        for (const h of healthScores) {
            byRisk[h.riskLevel] = (byRisk[h.riskLevel] || 0) + 1;
        }

        const avgHealth = healthScores.length > 0
            ? Math.round(
                healthScores.reduce((sum, h) => sum + h.healthScore, 0) /
                healthScores.length,
            )
            : 0;

        return {
            total: healthScores.length,
            byRisk,
            avgHealthScore: avgHealth,
        };
    }

    /**
     * Trend data for charts
     */
    async getRevenueTrend(months: number = 6) {
        const data: Array<{ month: string; revenue: number; mrr: number }> = [];

        for (let i = months - 1; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
            const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

            const invoices = await this.prisma.saasInvoice.findMany({
                where: {
                    status: 'PAID',
                    paidAt: { gte: startOfMonth, lte: endOfMonth },
                },
            });

            const revenue = invoices.reduce((sum, inv) => sum + Number(inv.total), 0);

            data.push({
                month: startOfMonth.toISOString().slice(0, 7),
                revenue: Math.round(revenue),
                mrr: Math.round(revenue), // Simplified, should calculate actual MRR
            });
        }

        return data;
    }
}
