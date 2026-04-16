import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';

@Injectable()
export class MachineService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    /**
     * Get machines for a branch with heartbeat status calculated
     */
    async getMachines(branchId: string) {
        const machines = await this.prisma.machine.findMany({
            where: { branchId, isActive: true },
            orderBy: { name: 'asc' },
        });

        // Calculate heartbeat status based on lastHeartbeat
        return machines.map(machine => ({
            ...machine,
            heartbeatStatus: this.calculateHeartbeatStatus(machine.lastHeartbeat),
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
     * Update machine heartbeat - called by operators or IoT sensors
     */
    async updateHeartbeat(
        machineId: string,
        branchId: string,
        data?: {
            currentProduct?: string;
            currentSpeed?: string;
            efficiency?: number;
            status?: string;
        }
    ) {
        const now = new Date();
        const heartbeatStatus = 'online';

        const updateData: any = {
            lastHeartbeat: now,
            heartbeatStatus,
            lastUpdated: now,
        };

        if (data?.currentProduct) updateData.currentProduct = data.currentProduct;
        if (data?.currentSpeed) updateData.currentSpeed = data.currentSpeed;
        if (data?.efficiency !== undefined) updateData.efficiency = data.efficiency;
        if (data?.status) updateData.status = data.status;

        const machine = await this.prisma.machine.update({
            where: { id: machineId },
            data: updateData,
        });

        return machine;
    }

    /**
     * Get machine by ID
     */
    async getMachine(machineId: string, branchId: string) {
        return this.prisma.machine.findFirst({
            where: { id: machineId, branchId },
        });
    }

    /**
     * Update machine status with audit logging
     */
    async updateMachineStatus(
        machineId: string,
        branchId: string,
        status: string,
        userId?: string
    ) {
        const oldMachine = await this.getMachine(machineId, branchId);
        if (!oldMachine) return null;

        const machine = await this.prisma.machine.update({
            where: { id: machineId },
            data: { status, lastUpdated: new Date() },
        });

        // Log the status change
        await this.audit.logUpdate(
            'Machine',
            machineId,
            { status: oldMachine.status },
            { status },
            { branchId, userId }
        );

        return machine;
    }

    /**
     * Get machine health summary for dashboard
     */
    async getMachineHealthSummary(branchId: string) {
        const machines = await this.getMachines(branchId);

        const summary = {
            total: machines.length,
            running: 0,
            idle: 0,
            maintenance: 0,
            stopped: 0,
            online: 0,
            stale: 0,
            offline: 0,
            unknown: 0,
        };

        machines.forEach(machine => {
            // Status counts
            if (machine.status === 'running') summary.running++;
            else if (machine.status === 'idle') summary.idle++;
            else if (machine.status === 'maintenance') summary.maintenance++;
            else summary.stopped++;

            // Heartbeat counts
            if (machine.heartbeatStatus === 'online') summary.online++;
            else if (machine.heartbeatStatus === 'stale') summary.stale++;
            else if (machine.heartbeatStatus === 'offline') summary.offline++;
            else summary.unknown++;
        });

        return summary;
    }

    /**
     * Background job: Update all machine heartbeat statuses
     * Call this periodically (e.g., every minute)
     */
    async updateAllHeartbeatStatuses(branchId: string) {
        const machines = await this.prisma.machine.findMany({
            where: { branchId, isActive: true },
            select: { id: true, lastHeartbeat: true, heartbeatStatus: true },
        });

        for (const machine of machines) {
            const newStatus = this.calculateHeartbeatStatus(machine.lastHeartbeat);
            if (newStatus !== machine.heartbeatStatus) {
                await this.prisma.machine.update({
                    where: { id: machine.id },
                    data: { heartbeatStatus: newStatus },
                });
            }
        }
    }
}
