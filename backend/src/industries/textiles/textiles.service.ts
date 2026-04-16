import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TextilesService {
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
        return { jobsInProgress: inProgress, jobsCompleted: completed };
    }

    getProductionStages(): string[] {
        return ['YARN_RECEIVING', 'WEAVING', 'DYEING', 'PRINTING', 'FINISHING', 'CUTTING', 'STITCHING', 'INSPECTION', 'PACKING'];
    }

    getQcParameters(): string[] {
        return ['GSM', 'SHRINKAGE', 'COLOR_FASTNESS', 'TENSILE_STRENGTH', 'PILLING'];
    }

    async getKpis(branchId: string, startDate: Date, endDate: Date) {
        const batches = await this.prisma.productionBatch.findMany({
            where: { branchId, createdAt: { gte: startDate, lte: endDate } },
        });
        const total = batches.length;
        const completed = batches.filter((b) => b.status === 'COMPLETED').length;
        return { period: { startDate, endDate }, production: { total, completed, completionRate: total > 0 ? (completed / total) * 100 : 0 } };
    }
}
