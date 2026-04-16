import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface KpiSnapshotJobData {
    branchId: string;
    snapshotDate: Date;
}

@Injectable()
@Processor('kpi-snapshots')
export class KpiSnapshotProcessor extends WorkerHost {
    private readonly logger = new Logger(KpiSnapshotProcessor.name);

    constructor(private prisma: PrismaService) {
        super();
    }

    async process(job: Job<KpiSnapshotJobData>): Promise<void> {
        const { branchId, snapshotDate } = job.data;
        this.logger.log(`Processing KPI snapshot for branch ${branchId}`);

        try {
            const today = new Date(snapshotDate);
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            // Get production data
            const batches = await this.prisma.productionBatch.findMany({
                where: {
                    branchId,
                    createdAt: { gte: today, lt: tomorrow },
                },
            });

            let targetQty = 0;
            let producedQty = 0;
            let rejectedQty = 0;

            for (const batch of batches) {
                targetQty += batch.targetQty;
                producedQty += batch.producedQty;
                rejectedQty += batch.rejectedQty;
            }

            // Get machine data
            const machines = await this.prisma.machine.findMany({
                where: { branchId, isActive: true },
            });

            const totalMachines = machines.length;
            const runningMachines = machines.filter(m => m.status === 'running').length;

            // Calculate KPIs
            const qualityRate = producedQty > 0
                ? ((producedQty - rejectedQty) / producedQty) * 100
                : 100;
            const availability = totalMachines > 0
                ? (runningMachines / totalMachines) * 100
                : 0;
            const performance = targetQty > 0
                ? (producedQty / targetQty) * 100
                : 0;
            const oee = (availability / 100) * (performance / 100) * (qualityRate / 100) * 100;

            // Get order data
            const orders = await this.prisma.productionOrder.findMany({
                where: {
                    branchId,
                    createdAt: { gte: today, lt: tomorrow },
                },
            });

            const ordersReceived = orders.length;
            const ordersCompleted = orders.filter(o => o.status === 'completed').length;
            const ordersDispatched = orders.filter(o => o.status === 'dispatched').length;

            // Upsert snapshot
            await this.prisma.dailyKpiSnapshot.upsert({
                where: {
                    branchId_snapshotDate: {
                        branchId,
                        snapshotDate: today,
                    },
                },
                update: {
                    targetQty,
                    producedQty,
                    rejectedQty,
                    totalMachines,
                    runningMachines,
                    qualityRate,
                    availability,
                    performance,
                    quality: qualityRate,
                    oee,
                    ordersReceived,
                    ordersCompleted,
                    ordersDispatched,
                },
                create: {
                    branchId,
                    snapshotDate: today,
                    targetQty,
                    producedQty,
                    rejectedQty,
                    totalMachines,
                    runningMachines,
                    qualityRate,
                    availability,
                    performance,
                    quality: qualityRate,
                    oee,
                    ordersReceived,
                    ordersCompleted,
                    ordersDispatched,
                },
            });

            this.logger.log(`KPI snapshot saved for branch ${branchId}: OEE=${oee.toFixed(1)}%`);
        } catch (error) {
            this.logger.error(`Failed to process KPI snapshot for branch ${branchId}`, error);
            throw error;
        }
    }
}
