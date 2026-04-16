import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { KpiService } from './kpi.service';
import { AuditService } from '../common/services/audit.service';

/**
 * KPI Scheduler Service
 * 
 * Pattern: Inspired by Laravel FactoryBrain::runDailyChecks()
 * Improvement: Non-blocking async, per-branch isolation, proper error handling
 */
@Injectable()
export class KpiSchedulerService {
    private readonly logger = new Logger(KpiSchedulerService.name);

    constructor(
        private prisma: PrismaService,
        private kpiService: KpiService,
        private audit: AuditService,
    ) { }

    /**
     * Create daily KPI snapshots for all active branches
     * Runs at 11:55 PM every day (before midnight rollover)
     */
    @Cron('55 23 * * *')
    async createDailySnapshots(): Promise<void> {
        this.logger.log('Starting daily KPI snapshot creation...');

        try {
            // Get all active branches
            const branches = await this.prisma.branch.findMany({
                where: { isActive: true },
                select: { id: true, name: true, companyId: true },
            });

            this.logger.log(`Found ${branches.length} active branches`);

            let successCount = 0;
            let errorCount = 0;

            for (const branch of branches) {
                try {
                    await this.kpiService.createDailySnapshot(branch.id);
                    successCount++;
                    this.logger.log(`✓ KPI snapshot created for: ${branch.name}`);
                } catch (error) {
                    errorCount++;
                    this.logger.error(`✗ Failed to create KPI for ${branch.name}: ${error.message}`);

                    // Log failure to audit (don't await - fire and forget)
                    this.audit.log(
                        'system_error',
                        'KpiSnapshot',
                        `Failed to create daily KPI snapshot: ${error.message}`,
                        { branchId: branch.id }
                    ).catch(() => { }); // Swallow audit errors
                }
            }

            this.logger.log(`Daily KPI snapshots complete: ${successCount} success, ${errorCount} failed`);
        } catch (error) {
            this.logger.error(`Critical error in daily KPI job: ${error.message}`);
        }
    }

    /**
     * Run daily health checks at 6 AM
     * Pattern: Laravel FactoryBrain daily checks
     * - Stale machines (no heartbeat 24h+)
     * - Zombie batches (active but no updates 7+ days)
     * - Upcoming deadlines
     */
    @Cron('0 6 * * *')
    async runDailyHealthChecks(): Promise<void> {
        this.logger.log('Running daily health checks...');

        try {
            await Promise.all([
                this.checkStaleMachines(),
                this.checkZombieBatches(),
                this.checkUpcomingDeadlines(),
            ]);

            this.logger.log('Daily health checks completed');
        } catch (error) {
            this.logger.error(`Health check error: ${error.message}`);
        }
    }

    /**
     * Check for machines with no heartbeat in 24+ hours
     */
    private async checkStaleMachines(): Promise<void> {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const staleMachines = await this.prisma.machine.findMany({
            where: {
                isActive: true,
                OR: [
                    { lastHeartbeat: { lt: twentyFourHoursAgo } },
                    { lastHeartbeat: null },
                ],
            },
            select: { id: true, name: true, branchId: true },
        });

        if (staleMachines.length > 0) {
            this.logger.warn(`Found ${staleMachines.length} stale machines`);

            // Update heartbeat status to offline
            await this.prisma.machine.updateMany({
                where: { id: { in: staleMachines.map(m => m.id) } },
                data: { heartbeatStatus: 'offline' },
            });

            // Create alerts for each branch with stale machines
            const branchGroups = staleMachines.reduce((acc, m) => {
                if (!acc[m.branchId]) acc[m.branchId] = [];
                acc[m.branchId].push(m.name);
                return acc;
            }, {} as Record<string, string[]>);

            for (const [branchId, machineNames] of Object.entries(branchGroups)) {
                await this.createAlert(
                    branchId,
                    'warning',
                    'machine',
                    `${machineNames.length} machines offline for 24+ hours`,
                    `Machines: ${machineNames.join(', ')}`,
                );
            }
        }
    }

    /**
     * Check for production batches stuck in active state with no updates
     */
    private async checkZombieBatches(): Promise<void> {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        const zombieBatches = await this.prisma.productionBatch.findMany({
            where: {
                status: { in: ['in_progress', 'pending'] },
                updatedAt: { lt: sevenDaysAgo },
            },
            select: { id: true, batchNo: true, branchId: true, productName: true },
        });

        if (zombieBatches.length > 0) {
            this.logger.warn(`Found ${zombieBatches.length} zombie batches`);

            const branchGroups = zombieBatches.reduce((acc, b) => {
                if (!acc[b.branchId]) acc[b.branchId] = [];
                acc[b.branchId].push(b.batchNo);
                return acc;
            }, {} as Record<string, string[]>);

            for (const [branchId, batchNos] of Object.entries(branchGroups)) {
                await this.createAlert(
                    branchId,
                    'warning',
                    'production',
                    `${batchNos.length} batches stuck with no updates for 7+ days`,
                    `Batches: ${batchNos.slice(0, 5).join(', ')}${batchNos.length > 5 ? '...' : ''}`,
                );
            }
        }
    }

    /**
     * Check for orders with deadlines in next 24 hours
     */
    private async checkUpcomingDeadlines(): Promise<void> {
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        const urgentOrders = await this.prisma.productionOrder.findMany({
            where: {
                status: { notIn: ['completed', 'cancelled', 'dispatched'] },
                dueDate: { gte: now, lte: tomorrow },
            },
            select: { id: true, orderNo: true, branchId: true, customerName: true, dueDate: true },
        });

        if (urgentOrders.length > 0) {
            this.logger.log(`Found ${urgentOrders.length} orders due within 24 hours`);

            const branchGroups = urgentOrders.reduce((acc, o) => {
                if (!acc[o.branchId]) acc[o.branchId] = [];
                acc[o.branchId].push(o);
                return acc;
            }, {} as Record<string, typeof urgentOrders>);

            for (const [branchId, orders] of Object.entries(branchGroups)) {
                await this.createAlert(
                    branchId,
                    'critical',
                    'order',
                    `${orders.length} orders due within 24 hours`,
                    `Orders: ${orders.map(o => o.orderNo).join(', ')}`,
                );
            }
        }
    }

    /**
     * Create an alert in the database
     */
    private async createAlert(
        branchId: string,
        type: string,
        category: string,
        title: string,
        detail: string,
    ): Promise<void> {
        try {
            await this.prisma.alert.create({
                data: {
                    branchId,
                    type,
                    category,
                    title,
                    detail,
                    actionLabel: 'View Dashboard',
                    actionLink: '/dashboard',
                },
            });
        } catch (error) {
            this.logger.error(`Failed to create alert: ${error.message}`);
        }
    }

    /**
     * Update machine heartbeat statuses based on last heartbeat time
     * Runs every 5 minutes to keep status accurate
     */
    @Cron(CronExpression.EVERY_5_MINUTES)
    async updateHeartbeatStatuses(): Promise<void> {
        const now = new Date();
        const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);
        const thirtyMinAgo = new Date(now.getTime() - 30 * 60 * 1000);

        // Update to 'online' - heartbeat within 5 min
        await this.prisma.machine.updateMany({
            where: {
                isActive: true,
                lastHeartbeat: { gte: fiveMinAgo },
            },
            data: { heartbeatStatus: 'online' },
        });

        // Update to 'stale' - heartbeat 5-30 min ago
        await this.prisma.machine.updateMany({
            where: {
                isActive: true,
                lastHeartbeat: { lt: fiveMinAgo, gte: thirtyMinAgo },
            },
            data: { heartbeatStatus: 'stale' },
        });

        // Update to 'offline' - heartbeat > 30 min ago
        await this.prisma.machine.updateMany({
            where: {
                isActive: true,
                lastHeartbeat: { lt: thirtyMinAgo },
            },
            data: { heartbeatStatus: 'offline' },
        });
    }
}
