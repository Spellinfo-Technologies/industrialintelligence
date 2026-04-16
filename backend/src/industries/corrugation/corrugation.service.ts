import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * CorrugationService - Corrugated Packaging Industry Logic
 */

export interface ReelStockSummary {
    totalReels: number;
    totalWeight: number;
    byPaperType: Record<string, { count: number; weight: number }>;
}

export interface CorrugationDashboard {
    reelStock: ReelStockSummary;
    productionStats: {
        batchesInProgress: number;
        batchesCompleted: number;
    };
}

@Injectable()
export class CorrugationService {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboard(branchId: string): Promise<CorrugationDashboard> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const reelStock = await this.getReelStockSummary(branchId);

        const [inProgress, completed] = await Promise.all([
            this.prisma.productionBatch.count({
                where: {
                    branchId,
                    status: { in: ['IN_PROGRESS', 'STARTED'] },
                },
            }),
            this.prisma.productionBatch.count({
                where: {
                    branchId,
                    status: 'COMPLETED',
                    updatedAt: { gte: today },
                },
            }),
        ]);

        return {
            reelStock,
            productionStats: {
                batchesInProgress: inProgress,
                batchesCompleted: completed,
            },
        };
    }

    async getReelStockSummary(branchId: string): Promise<ReelStockSummary> {
        const reels = await this.prisma.reel.findMany({
            where: { branchId, status: 'IN_STOCK' },
        });

        const byPaperType: Record<string, { count: number; weight: number }> = {};
        let totalWeight = 0;

        reels.forEach((reel) => {
            const type = reel.shade || 'UNKNOWN';
            if (!byPaperType[type]) {
                byPaperType[type] = { count: 0, weight: 0 };
            }
            byPaperType[type].count++;
            byPaperType[type].weight += reel.weight?.toNumber() || 0;
            totalWeight += reel.weight?.toNumber() || 0;
        });

        return { totalReels: reels.length, totalWeight, byPaperType };
    }

    async getKpis(branchId: string, startDate: Date, endDate: Date) {
        const batches = await this.prisma.productionBatch.findMany({
            where: { branchId, createdAt: { gte: startDate, lte: endDate } },
        });

        const total = batches.length;
        const completed = batches.filter((b) => b.status === 'COMPLETED').length;
        const rejected = batches.filter((b) => b.status === 'REJECTED').length;

        return {
            period: { startDate, endDate },
            production: {
                totalBatches: total,
                completedBatches: completed,
                rejectedBatches: rejected,
                completionRate: total > 0 ? (completed / total) * 100 : 0,
            },
        };
    }

    getProductionStages(): string[] {
        return ['REEL_STOCK', 'CORRUGATION', 'PRINTING', 'DIE_CUTTING', 'STITCHING', 'DISPATCH'];
    }

    getQcParameters(): string[] {
        return ['BF', 'GSM', 'MOISTURE', 'ECT', 'BCT', 'ADHESION'];
    }
}
