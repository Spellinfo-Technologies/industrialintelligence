import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    CreateEnergyReadingDto,
    EnergyReadingResponseDto,
    EnergySummaryDto,
    EnergyQueryDto,
} from './dto/energy.dto';

@Injectable()
export class EnergyService {
    // Default electricity rate per kWh (configurable per branch)
    private readonly DEFAULT_RATE_PER_KWH = 8.5; // INR

    constructor(private prisma: PrismaService) { }

    async createReading(branchId: string, dto: CreateEnergyReadingDto): Promise<EnergyReadingResponseDto> {
        // Verify machine belongs to branch
        const machine = await this.prisma.machine.findFirst({
            where: { id: dto.machineId, branchId },
        });

        if (!machine) {
            throw new NotFoundException('Machine not found');
        }

        const kwhPerUnit = dto.unitsProduced && dto.unitsProduced > 0
            ? dto.kwhConsumed / dto.unitsProduced
            : null;

        const reading = await this.prisma.energyReading.create({
            data: {
                branchId,
                machineId: dto.machineId,
                kwhConsumed: dto.kwhConsumed,
                unitsProduced: dto.unitsProduced,
                kwhPerUnit,
                shift: dto.shift,
                readingTime: dto.readingTime ? new Date(dto.readingTime) : new Date(),
            },
            include: {
                machine: { select: { name: true } },
            },
        });

        return this.mapToResponse(reading);
    }

    async getReadings(branchId: string, query: EnergyQueryDto): Promise<EnergyReadingResponseDto[]> {
        const where: any = { branchId };

        if (query.machineId) where.machineId = query.machineId;
        if (query.shift) where.shift = query.shift;
        if (query.startDate || query.endDate) {
            where.readingTime = {};
            if (query.startDate) where.readingTime.gte = new Date(query.startDate);
            if (query.endDate) where.readingTime.lte = new Date(query.endDate);
        }

        const readings = await this.prisma.energyReading.findMany({
            where,
            include: { machine: { select: { name: true } } },
            orderBy: { readingTime: 'desc' },
            take: 100,
        });

        return readings.map(r => this.mapToResponse(r));
    }

    async getSummary(branchId: string, startDate?: string, endDate?: string): Promise<EnergySummaryDto> {
        const where: any = { branchId };

        if (startDate || endDate) {
            where.readingTime = {};
            if (startDate) where.readingTime.gte = new Date(startDate);
            if (endDate) where.readingTime.lte = new Date(endDate);
        }

        const readings = await this.prisma.energyReading.findMany({
            where,
            include: { machine: { select: { id: true, name: true } } },
            orderBy: { readingTime: 'asc' },
        });

        // Calculate totals
        let totalKwh = 0;
        let totalUnits = 0;
        const byMachine: Record<string, { name: string; kwh: number; units: number }> = {};
        const byShift: Record<string, { kwh: number; units: number }> = {};
        const byDate: Record<string, { kwh: number; units: number }> = {};

        for (const r of readings) {
            const kwh = Number(r.kwhConsumed);
            const units = r.unitsProduced || 0;

            totalKwh += kwh;
            totalUnits += units;

            // By machine
            if (!byMachine[r.machineId]) {
                byMachine[r.machineId] = { name: r.machine.name, kwh: 0, units: 0 };
            }
            byMachine[r.machineId].kwh += kwh;
            byMachine[r.machineId].units += units;

            // By shift
            const shift = r.shift || 'Unknown';
            if (!byShift[shift]) {
                byShift[shift] = { kwh: 0, units: 0 };
            }
            byShift[shift].kwh += kwh;
            byShift[shift].units += units;

            // By date
            const dateKey = r.readingTime.toISOString().split('T')[0];
            if (!byDate[dateKey]) {
                byDate[dateKey] = { kwh: 0, units: 0 };
            }
            byDate[dateKey].kwh += kwh;
            byDate[dateKey].units += units;
        }

        return {
            totalKwh,
            totalUnits,
            avgKwhPerUnit: totalUnits > 0 ? totalKwh / totalUnits : 0,
            costEstimate: totalKwh * this.DEFAULT_RATE_PER_KWH,
            byMachine: Object.entries(byMachine).map(([machineId, data]) => ({
                machineId,
                machineName: data.name,
                totalKwh: data.kwh,
                avgKwhPerUnit: data.units > 0 ? data.kwh / data.units : 0,
            })),
            byShift: Object.fromEntries(
                Object.entries(byShift).map(([shift, data]) => [
                    shift,
                    {
                        totalKwh: data.kwh,
                        unitsProduced: data.units,
                        kwhPerUnit: data.units > 0 ? data.kwh / data.units : 0,
                    },
                ])
            ),
            trend: Object.entries(byDate).map(([date, data]) => ({
                date,
                totalKwh: data.kwh,
                kwhPerUnit: data.units > 0 ? data.kwh / data.units : 0,
            })),
        };
    }

    private mapToResponse(reading: any): EnergyReadingResponseDto {
        return {
            id: reading.id,
            machineId: reading.machineId,
            machineName: reading.machine?.name || 'Unknown',
            kwhConsumed: Number(reading.kwhConsumed),
            kwhPerUnit: reading.kwhPerUnit ? Number(reading.kwhPerUnit) : null,
            unitsProduced: reading.unitsProduced,
            shift: reading.shift,
            readingTime: reading.readingTime,
            createdAt: reading.createdAt,
        };
    }
}
