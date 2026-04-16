import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * OEE Service - Overall Equipment Effectiveness Engine
 * 
 * Core manufacturing intelligence:
 * - Real-time OEE calculation: Availability × Performance × Quality
 * - Downtime tracking with Pareto analysis
 * - Production event logging
 * - Shift-based aggregation
 * 
 * OEE Formula:
 * Availability = (Planned Time - Downtime) / Planned Time
 * Performance = (Ideal Cycle Time × Total Count) / Operating Time
 * Quality = Good Count / Total Count
 * OEE = Availability × Performance × Quality
 */

export interface LogProductionDto {
    machineId: string;
    eventType: 'PRODUCTION' | 'WASTE' | 'REWORK' | 'QUALITY_CHECK';
    quantity: number;
    unit?: string;
    speed?: number;
    shift?: string;
    operatorId?: string;
    batchId?: string;
}

export interface StartDowntimeDto {
    machineId: string;
    category: 'PLANNED' | 'UNPLANNED' | 'BREAKDOWN' | 'CHANGEOVER' | 'MAINTENANCE' | 'SETUP';
    reason?: string;
    shift?: string;
    operatorId?: string;
    notes?: string;
}

export interface EndDowntimeDto {
    downtimeId: string;
    notes?: string;
}

export interface OEEResult {
    availability: number;
    performance: number;
    quality: number;
    oee: number;
    plannedTime: number;
    operatingTime: number;
    downtimeTotal: number;
    totalCount: number;
    goodCount: number;
    rejectCount: number;
}

// Shift definitions (configurable per branch)
const SHIFTS: Record<string, { start: number; end: number }> = {
    A: { start: 6, end: 14 },   // 6am - 2pm
    B: { start: 14, end: 22 },  // 2pm - 10pm
    C: { start: 22, end: 6 },   // 10pm - 6am (overnight)
};

@Injectable()
export class OeeService {
    constructor(private readonly prisma: PrismaService) { }

    // =========================================
    // PRODUCTION EVENTS
    // =========================================

    /**
     * Log production output event
     */
    async logProductionEvent(branchId: string, dto: LogProductionDto) {
        const machine = await this.prisma.machine.findFirst({
            where: { id: dto.machineId, branchId },
        });

        if (!machine) {
            throw new BadRequestException('Machine not found or access denied');
        }

        const event = await this.prisma.productionEvent.create({
            data: {
                branchId,
                machineId: dto.machineId,
                batchId: dto.batchId,
                eventType: dto.eventType,
                quantity: dto.quantity,
                unit: dto.unit || 'pcs',
                speed: dto.speed,
                shift: dto.shift || this.getCurrentShift(),
                operatorId: dto.operatorId,
            },
        });

        // Update machine heartbeat
        await this.prisma.machine.update({
            where: { id: dto.machineId },
            data: {
                lastHeartbeat: new Date(),
                heartbeatStatus: 'online',
                status: 'running',
            },
        });

        return event;
    }

    // =========================================
    // DOWNTIME TRACKING
    // =========================================

    /**
     * Start a downtime event
     */
    async startDowntime(branchId: string, dto: StartDowntimeDto) {
        const machine = await this.prisma.machine.findFirst({
            where: { id: dto.machineId, branchId },
        });

        if (!machine) {
            throw new BadRequestException('Machine not found or access denied');
        }

        // Check for existing open downtime
        const existingOpen = await this.prisma.downtimeEvent.findFirst({
            where: { machineId: dto.machineId, isOpen: true },
        });

        if (existingOpen) {
            throw new BadRequestException('Machine already has open downtime event. Close it first.');
        }

        const downtime = await this.prisma.downtimeEvent.create({
            data: {
                branchId,
                machineId: dto.machineId,
                startTime: new Date(),
                category: dto.category,
                reason: dto.reason,
                shift: dto.shift || this.getCurrentShift(),
                operatorId: dto.operatorId,
                notes: dto.notes,
                isOpen: true,
            },
        });

        // Update machine status
        await this.prisma.machine.update({
            where: { id: dto.machineId },
            data: {
                status: dto.category === 'MAINTENANCE' ? 'maintenance' : 'stopped',
                lastHeartbeat: new Date(),
                heartbeatStatus: 'online',
            },
        });

        return downtime;
    }

    /**
     * End a downtime event
     */
    async endDowntime(branchId: string, dto: EndDowntimeDto) {
        const downtime = await this.prisma.downtimeEvent.findFirst({
            where: { id: dto.downtimeId, branchId, isOpen: true },
        });

        if (!downtime) {
            throw new BadRequestException('Open downtime event not found');
        }

        const endTime = new Date();
        const duration = Math.round((endTime.getTime() - downtime.startTime.getTime()) / 60000);

        const updated = await this.prisma.downtimeEvent.update({
            where: { id: dto.downtimeId },
            data: {
                endTime,
                duration,
                isOpen: false,
                notes: dto.notes || downtime.notes,
            },
        });

        // Update machine status back to idle
        await this.prisma.machine.update({
            where: { id: downtime.machineId },
            data: {
                status: 'idle',
                lastHeartbeat: new Date(),
            },
        });

        return updated;
    }

    // =========================================
    // OEE CALCULATIONS
    // =========================================

    /**
     * Calculate real-time OEE for a machine
     */
    async calculateLiveOEE(branchId: string, machineId: string, shiftStart?: Date, shiftEnd?: Date): Promise<OEEResult> {
        const machine = await this.prisma.machine.findFirst({
            where: { id: machineId, branchId },
        });

        if (!machine) {
            throw new BadRequestException('Machine not found');
        }

        // Default to current shift if not specified
        const now = new Date();
        const shift = this.getCurrentShift();
        const { start, end } = this.getShiftBoundaries(now, shift);

        const periodStart = shiftStart || start;
        const periodEnd = shiftEnd || (now < end ? now : end);

        // 1. Calculate Availability
        const plannedTime = Math.round((periodEnd.getTime() - periodStart.getTime()) / 60000);

        const downtimeEvents = await this.prisma.downtimeEvent.findMany({
            where: {
                machineId,
                branchId,
                startTime: { gte: periodStart },
                OR: [
                    { endTime: { lte: periodEnd } },
                    { isOpen: true },
                ],
            },
        });

        let downtimeTotal = 0;
        for (const dt of downtimeEvents) {
            const dtEnd = dt.endTime || now;
            const dtStart = dt.startTime < periodStart ? periodStart : dt.startTime;
            const dtEndCapped = dtEnd > periodEnd ? periodEnd : dtEnd;
            downtimeTotal += Math.round((dtEndCapped.getTime() - dtStart.getTime()) / 60000);
        }

        const operatingTime = Math.max(0, plannedTime - downtimeTotal);
        const availability = plannedTime > 0 ? (operatingTime / plannedTime) * 100 : 0;

        // 2. Calculate Performance
        const events = await this.prisma.productionEvent.findMany({
            where: {
                machineId,
                branchId,
                timestamp: { gte: periodStart, lte: periodEnd },
            },
        });

        const totalCount = events.reduce((sum, e) => sum + e.quantity, 0);
        const goodCount = events
            .filter(e => e.eventType === 'PRODUCTION')
            .reduce((sum, e) => sum + e.quantity, 0);
        const rejectCount = events
            .filter(e => e.eventType === 'WASTE' || e.eventType === 'REWORK')
            .reduce((sum, e) => sum + e.quantity, 0);

        // Ideal cycle time in seconds per unit
        const idealCycleTime = machine.idealCycleTime || 60; // default 1 min/unit
        const idealOutput = (operatingTime * 60) / idealCycleTime; // expected units
        const performance = idealOutput > 0 ? Math.min(100, (totalCount / idealOutput) * 100) : 0;

        // 3. Calculate Quality
        const quality = totalCount > 0 ? (goodCount / totalCount) * 100 : 100;

        // 4. Calculate OEE
        const oee = (availability * performance * quality) / 10000;

        return {
            availability: Math.round(availability * 10) / 10,
            performance: Math.round(performance * 10) / 10,
            quality: Math.round(quality * 10) / 10,
            oee: Math.round(oee * 10) / 10,
            plannedTime,
            operatingTime,
            downtimeTotal,
            totalCount,
            goodCount,
            rejectCount,
        };
    }

    /**
     * Get live OEE for all machines in a branch
     */
    async getLiveOEEDashboard(branchId: string) {
        const machines = await this.prisma.machine.findMany({
            where: { branchId, isActive: true },
            orderBy: { name: 'asc' },
        });

        const results = await Promise.all(
            machines.map(async (machine) => {
                try {
                    const oee = await this.calculateLiveOEE(branchId, machine.id);
                    return {
                        machineId: machine.id,
                        machineCode: machine.code,
                        machineName: machine.name,
                        machineType: machine.type,
                        status: machine.status,
                        heartbeatStatus: machine.heartbeatStatus,
                        ...oee,
                    };
                } catch {
                    return {
                        machineId: machine.id,
                        machineCode: machine.code,
                        machineName: machine.name,
                        machineType: machine.type,
                        status: machine.status,
                        heartbeatStatus: machine.heartbeatStatus,
                        oee: 0,
                        error: 'Failed to calculate OEE',
                    };
                }
            }),
        );

        // Calculate aggregate OEE
        const validResults = results.filter(r => !r.error && r.oee > 0);
        const avgOEE = validResults.length > 0
            ? validResults.reduce((sum, r) => sum + (r.oee as number), 0) / validResults.length
            : 0;

        return {
            timestamp: new Date(),
            shift: this.getCurrentShift(),
            branchId,
            averageOEE: Math.round(avgOEE * 10) / 10,
            machineCount: machines.length,
            runningCount: machines.filter(m => m.status === 'running').length,
            machines: results,
        };
    }

    /**
     * Get historical OEE trends
     */
    async getOEEHistory(branchId: string, machineId?: string, days = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);

        const snapshots = await this.prisma.oEESnapshot.findMany({
            where: {
                branchId,
                ...(machineId && { machineId }),
                date: { gte: startDate },
            },
            orderBy: { date: 'asc' },
            include: { machine: { select: { code: true, name: true } } },
        });

        return snapshots;
    }

    /**
     * Get downtime Pareto analysis
     */
    async getDowntimeAnalysis(branchId: string, machineId?: string, days = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const downtimeEvents = await this.prisma.downtimeEvent.findMany({
            where: {
                branchId,
                ...(machineId && { machineId }),
                startTime: { gte: startDate },
                isOpen: false,
            },
        });

        // Group by category
        const byCategory: Record<string, { count: number; totalMinutes: number }> = {};
        for (const dt of downtimeEvents) {
            if (!byCategory[dt.category]) {
                byCategory[dt.category] = { count: 0, totalMinutes: 0 };
            }
            byCategory[dt.category].count++;
            byCategory[dt.category].totalMinutes += dt.duration || 0;
        }

        // Group by reason
        const byReason: Record<string, { count: number; totalMinutes: number }> = {};
        for (const dt of downtimeEvents) {
            const reason = dt.reason || 'Unknown';
            if (!byReason[reason]) {
                byReason[reason] = { count: 0, totalMinutes: 0 };
            }
            byReason[reason].count++;
            byReason[reason].totalMinutes += dt.duration || 0;
        }

        // Sort by total minutes (Pareto)
        const categoryPareto = Object.entries(byCategory)
            .map(([category, data]) => ({ category, ...data }))
            .sort((a, b) => b.totalMinutes - a.totalMinutes);

        const reasonPareto = Object.entries(byReason)
            .map(([reason, data]) => ({ reason, ...data }))
            .sort((a, b) => b.totalMinutes - a.totalMinutes)
            .slice(0, 10); // Top 10 reasons

        return {
            period: { start: startDate, end: new Date() },
            totalDowntimeMinutes: downtimeEvents.reduce((sum, d) => sum + (d.duration || 0), 0),
            totalEvents: downtimeEvents.length,
            byCategory: categoryPareto,
            topReasons: reasonPareto,
        };
    }

    // =========================================
    // HELPERS
    // =========================================

    private getCurrentShift(): string {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 14) return 'A';
        if (hour >= 14 && hour < 22) return 'B';
        return 'C';
    }

    private getShiftBoundaries(date: Date, shift: string): { start: Date; end: Date } {
        const shiftDef = SHIFTS[shift] || SHIFTS.A;
        const start = new Date(date);
        const end = new Date(date);

        start.setHours(shiftDef.start, 0, 0, 0);

        if (shiftDef.end < shiftDef.start) {
            // Overnight shift
            if (date.getHours() < shiftDef.end) {
                start.setDate(start.getDate() - 1);
            } else {
                end.setDate(end.getDate() + 1);
            }
        }
        end.setHours(shiftDef.end, 0, 0, 0);

        return { start, end };
    }
}
