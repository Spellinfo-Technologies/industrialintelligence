import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    CreateVarianceDto,
    VarianceResponseDto,
    VarianceSummaryDto,
    VarianceQueryDto,
    VarianceType,
    VarianceCategory,
} from './dto/variance.dto';
import { PaginationQueryDto, PaginationUtil, PaginatedResponse } from '../common';

@Injectable()
export class VarianceService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new variance record
     */
    async create(branchId: string, dto: CreateVarianceDto): Promise<VarianceResponseDto> {
        // Verify batch exists and belongs to branch
        const batch = await this.prisma.productionBatch.findFirst({
            where: { id: dto.batchId, branchId },
        });

        if (!batch) {
            throw new NotFoundException('Production batch not found');
        }

        const varianceAmount = dto.actualCost - dto.standardCost;
        const variancePercent = dto.standardCost > 0
            ? (varianceAmount / dto.standardCost) * 100
            : 0;

        const category = this.categorizeVariance(varianceAmount, dto.type);

        const variance = await this.prisma.costVariance.create({
            data: {
                branchId,
                batchId: dto.batchId,
                type: dto.type,
                standardCost: dto.standardCost,
                actualCost: dto.actualCost,
                varianceAmount,
                variancePercent,
                category,
                standardQty: dto.standardQty,
                actualQty: dto.actualQty,
                unit: dto.unit,
                notes: dto.notes,
            },
        });

        return this.mapToResponse(variance);
    }

    /**
     * Get paginated list of variances with filters
     */
    async findAll(
        branchId: string,
        query: VarianceQueryDto,
        pagination: PaginationQueryDto,
    ): Promise<PaginatedResponse<VarianceResponseDto>> {
        const where: any = { branchId };

        if (query.type) {
            where.type = query.type;
        }
        if (query.category) {
            where.category = query.category;
        }
        if (query.startDate || query.endDate) {
            where.createdAt = {};
            if (query.startDate) where.createdAt.gte = new Date(query.startDate);
            if (query.endDate) where.createdAt.lte = new Date(query.endDate);
        }
        if (query.minAmount) {
            where.OR = [
                { varianceAmount: { gte: query.minAmount } },
                { varianceAmount: { lte: -query.minAmount } },
            ];
        }

        const [variances, total] = await Promise.all([
            this.prisma.costVariance.findMany({
                where,
                skip: PaginationUtil.getSkip(pagination.page || 1, pagination.limit || 20),
                take: pagination.limit || 20,
                orderBy: PaginationUtil.getOrderBy(pagination.sortBy, pagination.sortOrder) || { createdAt: 'desc' },
                include: {
                    batch: {
                        select: { batchNo: true, productName: true },
                    },
                },
            }),
            this.prisma.costVariance.count({ where }),
        ]);

        return PaginationUtil.createResponse(
            variances.map(v => this.mapToResponse(v)),
            total,
            pagination.page || 1,
            pagination.limit || 20,
        );
    }

    /**
     * Get variance summary for branch
     */
    async getSummary(branchId: string, startDate?: string, endDate?: string): Promise<VarianceSummaryDto> {
        const where: any = { branchId };

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate);
            if (endDate) where.createdAt.lte = new Date(endDate);
        }

        // Get all variances for the period
        const variances = await this.prisma.costVariance.findMany({
            where,
            orderBy: { varianceAmount: 'desc' },
        });

        // Calculate totals
        let totalFavorable = 0;
        let totalUnfavorable = 0;
        const byType: Record<string, { total: number; count: number; sumPercent: number }> = {};

        for (const v of variances) {
            if (v.category === 'favorable') {
                totalFavorable += Math.abs(Number(v.varianceAmount));
            } else if (v.category === 'unfavorable') {
                totalUnfavorable += Math.abs(Number(v.varianceAmount));
            }

            // Aggregate by type
            if (!byType[v.type]) {
                byType[v.type] = { total: 0, count: 0, sumPercent: 0 };
            }
            byType[v.type].total += Number(v.varianceAmount);
            byType[v.type].count++;
            byType[v.type].sumPercent += Number(v.variancePercent);
        }

        // Format byType with avgPercent
        const formattedByType: any = {};
        for (const [type, data] of Object.entries(byType)) {
            formattedByType[type] = {
                total: data.total,
                count: data.count,
                avgPercent: data.count > 0 ? data.sumPercent / data.count : 0,
            };
        }

        // Get top 5 variances by absolute amount
        const sortedVariances = [...variances]
            .sort((a, b) => Math.abs(Number(b.varianceAmount)) - Math.abs(Number(a.varianceAmount)))
            .slice(0, 5);

        return {
            totalFavorable,
            totalUnfavorable,
            netVariance: totalFavorable - totalUnfavorable,
            byType: formattedByType,
            topVariances: sortedVariances.map(v => this.mapToResponse(v)),
        };
    }

    /**
     * Get variance by ID
     */
    async findOne(branchId: string, id: string): Promise<VarianceResponseDto> {
        const variance = await this.prisma.costVariance.findFirst({
            where: { id, branchId },
            include: {
                batch: {
                    select: { batchNo: true, productName: true },
                },
            },
        });

        if (!variance) {
            throw new NotFoundException('Variance record not found');
        }

        return this.mapToResponse(variance);
    }

    /**
     * Categorize variance as favorable, unfavorable, or neutral
     */
    private categorizeVariance(amount: number, type: VarianceType): VarianceCategory {
        // For costs, negative variance (under budget) is favorable
        // For scrap/quality, any variance is unfavorable
        if (type === VarianceType.SCRAP || type === VarianceType.QUALITY) {
            return amount > 0 ? VarianceCategory.UNFAVORABLE : VarianceCategory.NEUTRAL;
        }

        if (Math.abs(amount) < 0.01) {
            return VarianceCategory.NEUTRAL;
        }

        return amount < 0 ? VarianceCategory.FAVORABLE : VarianceCategory.UNFAVORABLE;
    }

    /**
     * Map database record to response DTO
     */
    private mapToResponse(variance: any): VarianceResponseDto {
        return {
            id: variance.id,
            batchId: variance.batchId,
            type: variance.type as VarianceType,
            standardCost: Number(variance.standardCost),
            actualCost: Number(variance.actualCost),
            varianceAmount: Number(variance.varianceAmount),
            variancePercent: Number(variance.variancePercent),
            category: variance.category as VarianceCategory,
            standardQty: variance.standardQty ? Number(variance.standardQty) : undefined,
            actualQty: variance.actualQty ? Number(variance.actualQty) : undefined,
            unit: variance.unit || undefined,
            notes: variance.notes || undefined,
            createdAt: variance.createdAt,
        };
    }
}
