import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductionStatsDto, MachineStatusDto, AlertDto, OrderDto } from './dto/dashboard.dto';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get production stats for today - filtered by branchId
     * Simple tenant isolation: just filter by branchId from JWT
     */
    async getProductionStats(branchId: string): Promise<ProductionStatsDto> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Get today's production batches
        const batches = await this.prisma.productionBatch.aggregate({
            where: {
                branchId,
                createdAt: { gte: today, lt: tomorrow },
            },
            _sum: {
                targetQty: true,
                producedQty: true,
                rejectedQty: true,
            },
            _count: true,
        });

        // Get machine counts
        const machines = await this.prisma.machine.groupBy({
            by: ['status'],
            where: { branchId, isActive: true },
            _count: true,
        });

        const totalMachines = machines.reduce((sum, m) => sum + m._count, 0);
        const runningMachines = machines.find(m => m.status === 'running')?._count || 0;

        // Get order counts for today
        const ordersToday = await this.prisma.productionOrder.count({
            where: {
                branchId,
                createdAt: { gte: today, lt: tomorrow },
            },
        });

        const completedToday = await this.prisma.productionOrder.count({
            where: {
                branchId,
                createdAt: { gte: today, lt: tomorrow },
                status: { in: ['completed', 'dispatched'] },
            },
        });

        // Calculate stats
        const targetQty = batches._sum.targetQty || 0;
        const achievedQty = batches._sum.producedQty || 0;
        const rejectedQty = batches._sum.rejectedQty || 0;
        const progress = targetQty > 0 ? (achievedQty / targetQty) * 100 : 0;
        const qualityRate = achievedQty > 0 ? ((achievedQty - rejectedQty) / achievedQty) * 100 : 100;

        // OEE calculation (simplified: availability * performance * quality)
        const oee = runningMachines > 0
            ? (runningMachines / totalMachines) * (progress / 100) * (qualityRate / 100) * 100
            : 0;

        return {
            targetQty,
            achievedQty,
            unit: 'boxes', // Will be overridden by frontend based on industry
            progress: Math.round(progress * 10) / 10,
            oee: Math.round(oee * 10) / 10,
            qualityRate: Math.round(qualityRate * 10) / 10,
            runningMachines,
            totalMachines,
            ordersToday,
            completedToday,
        };
    }

    /**
     * Get machine status - filtered by branchId
     * Includes heartbeat status based on last heartbeat time
     */
    async getMachines(branchId: string): Promise<MachineStatusDto[]> {
        const machines = await this.prisma.machine.findMany({
            where: { branchId, isActive: true },
            orderBy: { name: 'asc' },
            take: 10,
        });

        return machines.map(m => ({
            id: m.id,
            name: m.name,
            status: m.status,
            currentProduct: m.currentProduct || undefined,
            speed: m.currentSpeed ? `${m.currentSpeed} ${m.speedUnit || ''}`.trim() : undefined,
            efficiency: Number(m.efficiency) || 0,
            heartbeatStatus: this.calculateHeartbeatStatus(m.lastHeartbeat),
            lastHeartbeat: m.lastHeartbeat?.toISOString(),
        }));
    }

    /**
     * Calculate heartbeat status based on last heartbeat time
     * - Within 5 min → "online" (green)
     * - 5-30 min ago → "stale" (yellow)
     * - > 30 min ago → "offline" (red)
     * - Never → "unknown" (gray)
     */
    private calculateHeartbeatStatus(lastHeartbeat: Date | null): string {
        if (!lastHeartbeat) return 'unknown';

        const now = new Date();
        const diffMs = now.getTime() - lastHeartbeat.getTime();
        const diffMinutes = diffMs / (1000 * 60);

        if (diffMinutes <= 5) return 'online';
        if (diffMinutes <= 30) return 'stale';
        return 'offline';
    }

    /**
     * Get active alerts - filtered by branchId
     */
    async getAlerts(branchId: string): Promise<AlertDto[]> {
        const alerts = await this.prisma.alert.findMany({
            where: {
                branchId,
                isResolved: false,
            },
            orderBy: [
                { type: 'asc' }, // critical first
                { createdAt: 'desc' },
            ],
            take: 5,
        });

        return alerts.map(a => ({
            id: a.id,
            type: a.type,
            category: a.category,
            title: a.title,
            detail: a.detail || undefined,
            timeAgo: this.getTimeAgo(a.createdAt),
            actionLabel: a.actionLabel || undefined,
            actionLink: a.actionLink || undefined,
        }));
    }

    /**
     * Get urgent orders - filtered by branchId
     */
    async getUrgentOrders(branchId: string): Promise<OrderDto[]> {
        const now = new Date();
        const twoDaysLater = new Date(now);
        twoDaysLater.setDate(twoDaysLater.getDate() + 2);

        const orders = await this.prisma.productionOrder.findMany({
            where: {
                branchId,
                status: { notIn: ['completed', 'dispatched', 'cancelled'] },
                dueDate: { lte: twoDaysLater },
            },
            orderBy: [
                { priority: 'asc' },
                { dueDate: 'asc' },
            ],
            take: 5,
        });

        return orders.map(o => ({
            id: o.id,
            orderNo: o.orderNo,
            customerName: o.customerName,
            quantity: o.quantity,
            dueDate: this.formatDueDate(o.dueDate),
            status: o.status,
            progress: o.progress,
        }));
    }

    /**
     * Get complete dashboard summary
     */
    async getDashboardSummary(branchId: string) {
        const [stats, machines, alerts, urgentOrders] = await Promise.all([
            this.getProductionStats(branchId),
            this.getMachines(branchId),
            this.getAlerts(branchId),
            this.getUrgentOrders(branchId),
        ]);

        return { stats, machines, alerts, urgentOrders };
    }

    // Helper: Get human-readable time ago
    private getTimeAgo(date: Date): string {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
        return `${Math.floor(seconds / 86400)} days ago`;
    }

    // Helper: Format due date
    private formatDueDate(date: Date): string {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date < tomorrow) {
            return `Today ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
        }

        const dayAfterTomorrow = new Date(tomorrow);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

        if (date < dayAfterTomorrow) {
            return 'Tomorrow';
        }

        return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    }
}
