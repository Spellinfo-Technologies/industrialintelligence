import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * PharmaService - Pharmaceutical Manufacturing Logic
 * 
 * Compliance: FDA 21 CFR Part 11, GMP, WHO GMP
 * 
 * Production Stages:
 * 1. RAW_MATERIAL_SAMPLING - API and excipient testing
 * 2. WEIGHING_DISPENSING - Controlled dispensing
 * 3. GRANULATION - Wet/dry granulation
 * 4. COMPRESSION - Tablet pressing
 * 5. COATING - Film/sugar coating
 * 6. BLISTER_PACKING - Primary packaging
 * 7. SECONDARY_PACKING - Carton packing
 * 8. QUARANTINE - Hold for QC release
 * 9. QC_RELEASE - Final release
 */

export interface PharmaDashboard {
    batchesInQuarantine: number;
    batchesReleased: number;
    deviationsOpen: number;
    complianceScore: number;
}

@Injectable()
export class PharmaService {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboard(branchId: string): Promise<PharmaDashboard> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [quarantine, released] = await Promise.all([
            this.prisma.productionBatch.count({
                where: { branchId, status: 'QUARANTINE' },
            }),
            this.prisma.productionBatch.count({
                where: { branchId, status: 'RELEASED', updatedAt: { gte: today } },
            }),
        ]);

        return {
            batchesInQuarantine: quarantine,
            batchesReleased: released,
            deviationsOpen: 0, // TODO: Implement deviation tracking
            complianceScore: 98.5, // TODO: Calculate from audit data
        };
    }

    getProductionStages(): string[] {
        return [
            'RAW_MATERIAL_SAMPLING',
            'WEIGHING_DISPENSING',
            'GRANULATION',
            'COMPRESSION',
            'COATING',
            'BLISTER_PACKING',
            'SECONDARY_PACKING',
            'QUARANTINE',
            'QC_RELEASE',
        ];
    }

    getQcParameters(): string[] {
        return [
            'POTENCY',
            'DISSOLUTION',
            'DISINTEGRATION',
            'HARDNESS',
            'FRIABILITY',
            'WEIGHT_VARIATION',
            'CONTENT_UNIFORMITY',
            'MICROBIAL_LIMIT',
        ];
    }

    getComplianceRequirements(): string[] {
        return ['FDA_CFR21_11', 'GMP', 'WHO_GMP', 'ICH_GUIDELINES'];
    }

    async getKpis(branchId: string, startDate: Date, endDate: Date) {
        const batches = await this.prisma.productionBatch.findMany({
            where: { branchId, createdAt: { gte: startDate, lte: endDate } },
        });

        const total = batches.length;
        const released = batches.filter((b) => b.status === 'RELEASED').length;
        const rejected = batches.filter((b) => b.status === 'REJECTED').length;

        return {
            period: { startDate, endDate },
            batch: {
                total,
                released,
                rejected,
                releaseRate: total > 0 ? (released / total) * 100 : 0,
            },
            compliance: {
                deviationRate: 0, // Per 100 batches
                capaClosureRate: 95, // % CAPA closed on time
            },
        };
    }
}
