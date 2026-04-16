import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class KpiService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a daily KPI snapshot for a branch
     * Call this at end of day or via scheduled job
     */
    async createDailySnapshot(branchId: string, date?: Date) {
        const snapshotDate = date || new Date();
        snapshotDate.setHours(0, 0, 0, 0); // Start of day

        // Get production metrics for the day
        const startOfDay = new Date(snapshotDate);
        const endOfDay = new Date(snapshotDate);
        endOfDay.setHours(23, 59, 59, 999);

        // Aggregate production batches for the day
        const batchStats = await this.prisma.productionBatch.aggregate({
            where: {
                branchId,
                createdAt: { gte: startOfDay, lte: endOfDay },
            },
            _sum: {
                targetQty: true,
                producedQty: true,
                rejectedQty: true,
            },
        });

        // Get machine counts
        const machines = await this.prisma.machine.findMany({
            where: { branchId, isActive: true },
            select: { status: true },
        });

        const totalMachines = machines.length;
        const runningMachines = machines.filter(m => m.status === 'running').length;

        // Calculate quality rate
        const producedQty = batchStats._sum.producedQty || 0;
        const rejectedQty = batchStats._sum.rejectedQty || 0;
        const qualityRate = producedQty > 0
            ? ((producedQty - rejectedQty) / producedQty) * 100
            : 0;

        // Get order metrics
        const ordersReceived = await this.prisma.productionOrder.count({
            where: { branchId, createdAt: { gte: startOfDay, lte: endOfDay } },
        });

        const ordersCompleted = await this.prisma.productionOrder.count({
            where: { branchId, status: 'completed', updatedAt: { gte: startOfDay, lte: endOfDay } },
        });

        const ordersDispatched = await this.prisma.productionOrder.count({
            where: { branchId, status: 'dispatched', updatedAt: { gte: startOfDay, lte: endOfDay } },
        });

        // Calculate OEE components (simplified)
        const targetQty = batchStats._sum.targetQty || 0;
        const availability = totalMachines > 0 ? (runningMachines / totalMachines) * 100 : 0;
        const performance = targetQty > 0 ? (producedQty / targetQty) * 100 : 0;
        const quality = qualityRate;
        const oee = (availability * performance * quality) / 10000;

        // Upsert the snapshot (one per branch per day)
        return this.prisma.dailyKpiSnapshot.upsert({
            where: {
                branchId_snapshotDate: { branchId, snapshotDate },
            },
            create: {
                branchId,
                snapshotDate,
                targetQty,
                producedQty,
                rejectedQty,
                totalMachines,
                runningMachines,
                downtimeMinutes: 0, // TODO: Calculate from downtime logs
                qualityRate: new Decimal(qualityRate.toFixed(2)),
                availability: new Decimal(availability.toFixed(2)),
                performance: new Decimal(Math.min(performance, 100).toFixed(2)),
                quality: new Decimal(quality.toFixed(2)),
                oee: new Decimal(Math.min(oee, 100).toFixed(2)),
                ordersReceived,
                ordersCompleted,
                ordersDispatched,
            },
            update: {
                targetQty,
                producedQty,
                rejectedQty,
                totalMachines,
                runningMachines,
                qualityRate: new Decimal(qualityRate.toFixed(2)),
                availability: new Decimal(availability.toFixed(2)),
                performance: new Decimal(Math.min(performance, 100).toFixed(2)),
                quality: new Decimal(quality.toFixed(2)),
                oee: new Decimal(Math.min(oee, 100).toFixed(2)),
                ordersReceived,
                ordersCompleted,
                ordersDispatched,
            },
        });
    }

    /**
     * Get KPI snapshots for a date range
     */
    async getSnapshots(
        branchId: string,
        startDate: Date,
        endDate: Date
    ) {
        return this.prisma.dailyKpiSnapshot.findMany({
            where: {
                branchId,
                snapshotDate: { gte: startDate, lte: endDate },
            },
            orderBy: { snapshotDate: 'asc' },
        });
    }

    /**
     * Get the last N days of KPI data for trend charts
     */
    async getRecentSnapshots(branchId: string, days: number = 30) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        return this.getSnapshots(branchId, startDate, endDate);
    }

    /**
     * Get KPI comparison (today vs yesterday vs last week)
     */
    async getKpiComparison(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const lastWeek = new Date(today);
        lastWeek.setDate(lastWeek.getDate() - 7);

        const [todayData, yesterdayData, lastWeekData] = await Promise.all([
            this.prisma.dailyKpiSnapshot.findFirst({
                where: { branchId, snapshotDate: today },
            }),
            this.prisma.dailyKpiSnapshot.findFirst({
                where: { branchId, snapshotDate: yesterday },
            }),
            this.prisma.dailyKpiSnapshot.findFirst({
                where: { branchId, snapshotDate: lastWeek },
            }),
        ]);

        return {
            today: todayData,
            yesterday: yesterdayData,
            lastWeek: lastWeekData,
            trends: {
                oee: this.calculateTrend(todayData?.oee, yesterdayData?.oee),
                quality: this.calculateTrend(todayData?.qualityRate, yesterdayData?.qualityRate),
                production: this.calculateTrend(todayData?.producedQty, yesterdayData?.producedQty),
            },
        };
    }

    private calculateTrend(current: any, previous: any): number | null {
        if (!current || !previous) return null;
        const curr = Number(current);
        const prev = Number(previous);
        if (prev === 0) return null;
        return ((curr - prev) / prev) * 100;
    }
}
