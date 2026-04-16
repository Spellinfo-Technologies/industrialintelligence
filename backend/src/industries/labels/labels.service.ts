import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * LabelsService - Labels & Stickers Industry Logic
 */

export interface LabelsDashboard {
    jobsInProgress: number;
    jobsCompleted: number;
}

@Injectable()
export class LabelsService {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboard(branchId: string): Promise<LabelsDashboard> {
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

        return { jobsInProgress: inProgress, jobsCompleted: completed };
    }

    getProductionStages(): string[] {
        return ['SUBSTRATE_PREP', 'FLEXO_PRINTING', 'DIE_CUTTING', 'LAMINATION', 'INSPECTION', 'DISPATCH'];
    }

    getQcParameters(): string[] {
        return ['ADHESION', 'COLOR_MATCH', 'REGISTRATION', 'BARCODE_READABILITY'];
    }

    async getKpis(branchId: string, startDate: Date, endDate: Date) {
        const batches = await this.prisma.productionBatch.findMany({
            where: { branchId, createdAt: { gte: startDate, lte: endDate } },
        });

        const total = batches.length;
        const completed = batches.filter((b) => b.status === 'COMPLETED').length;

        return {
            period: { startDate, endDate },
            production: {
                totalJobs: total,
                completedJobs: completed,
                completionRate: total > 0 ? (completed / total) * 100 : 0,
            },
        };
    }
}
