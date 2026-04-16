import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * FoodService - Food Processing Industry Logic
 * 
 * Compliance: HACCP, FSSAI, ISO 22000
 */

@Injectable()
export class FoodService {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboard(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [inProgress, completed] = await Promise.all([
            this.prisma.productionBatch.count({
                where: { branchId, status: { in: ['IN_PROGRESS', 'STARTED'] } },
            }),
            this.prisma.productionBatch.count({
                where: { branchId, status: 'COMPLETED', updatedAt: { gte: today } },
            }),
        ]);

        return {
            batchesInProgress: inProgress,
            batchesCompleted: completed,
            ccpStatus: 'GREEN', // TODO: Calculate from CCP data
            temperatureAlerts: 0,
        };
    }

    getProductionStages(): string[] {
        return [
            'RAW_MATERIAL_RECEIVING',
            'PROCESSING',
            'COOKING',
            'COOLING',
            'PACKAGING',
            'METAL_DETECTION',
            'LABELING',
            'DISPATCH',
        ];
    }

    getQcParameters(): string[] {
        return ['TEMPERATURE', 'PH', 'MOISTURE', 'MICROBIAL', 'ALLERGENS', 'FOREIGN_MATTER'];
    }

    async getKpis(branchId: string, startDate: Date, endDate: Date) {
        const batches = await this.prisma.productionBatch.findMany({
            where: { branchId, createdAt: { gte: startDate, lte: endDate } },
        });
        const total = batches.length;
        const completed = batches.filter((b) => b.status === 'COMPLETED').length;
        return {
            period: { startDate, endDate },
            production: { total, completed, completionRate: total > 0 ? (completed / total) * 100 : 0 },
        };
    }
}
