import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { KpiSnapshotJobData } from './kpi-snapshot.processor';
import { ReportJobData } from './report.processor';

@Injectable()
export class JobSchedulerService {
    constructor(
        @InjectQueue('kpi-snapshots') private kpiQueue: Queue<KpiSnapshotJobData>,
        @InjectQueue('reports') private reportQueue: Queue<ReportJobData>,
        private prisma: PrismaService,
    ) { }

    /**
     * Run daily at midnight to capture yesterday's KPIs
     */
    @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async scheduleDailyKpiSnapshots(): Promise<void> {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        // Get all active branches
        const branches = await this.prisma.branch.findMany({
            where: { isActive: true },
            select: { id: true },
        });

        // Queue KPI snapshot job for each branch
        for (const branch of branches) {
            await this.kpiQueue.add('daily-snapshot', {
                branchId: branch.id,
                snapshotDate: yesterday,
            }, {
                jobId: `kpi-${branch.id}-${yesterday.toISOString().split('T')[0]}`,
            });
        }
    }

    /**
     * Queue a report generation job
     */
    async queueReport(data: ReportJobData): Promise<string> {
        const job = await this.reportQueue.add('generate', data, {
            priority: data.type === 'executive_dashboard' ? 1 : 5, // Executive reports get priority
        });
        return job.id!;
    }

    /**
     * Queue KPI snapshot for a specific branch
     */
    async queueKpiSnapshot(branchId: string, date?: Date): Promise<string> {
        const snapshotDate = date || new Date();
        const job = await this.kpiQueue.add('manual-snapshot', {
            branchId,
            snapshotDate,
        });
        return job.id!;
    }
}
