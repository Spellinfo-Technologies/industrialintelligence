import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateReelDto, UpdateReelDto, ReelStockOutDto, ReelQueryDto, ReelStatus } from './dto/reel.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class ReelService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string, query?: ReelQueryDto) {
        const reels = await this.prisma.reel.findMany({
            where: {
                branchId,
                ...(query?.status && { status: query.status }),
                ...(query?.gsm && { gsm: query.gsm }),
                ...(query?.bf && { bf: query.bf }),
                ...(query?.shade && { shade: query.shade }),
                ...(query?.reelSize && { reelSize: query.reelSize }),
            },
            include: {
                supplier: { select: { code: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 500,
        });
        return reels.map(r => this.transform(r));
    }

    async findAvailable(branchId: string, gsm?: number, bf?: number, shade?: string, reelSize?: number) {
        const reels = await this.prisma.reel.findMany({
            where: {
                branchId,
                status: 'available',
                ...(gsm && { gsm }),
                ...(bf && { bf }),
                ...(shade && { shade }),
                ...(reelSize && { reelSize }),
            },
            orderBy: { balanceWeight: 'desc' },
            take: 100,
        });
        return reels.map(r => this.transform(r));
    }

    async findOne(branchId: string, id: string) {
        const reel = await this.prisma.reel.findFirst({
            where: { id, branchId },
            include: {
                supplier: { select: { code: true, name: true } },
                stockOuts: {
                    take: 20,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        batch: { select: { batchNo: true, productName: true } },
                        machine: { select: { code: true, name: true } },
                    },
                },
            },
        });
        if (!reel) throw new NotFoundException('Reel not found');
        return this.transform(reel);
    }

    async findByReelId(branchId: string, reelId: string) {
        const reel = await this.prisma.reel.findFirst({
            where: { branchId, reelId },
            include: {
                supplier: { select: { code: true, name: true } },
                stockOuts: { take: 10, orderBy: { createdAt: 'desc' } },
            },
        });
        if (!reel) throw new NotFoundException(`Reel ${reelId} not found`);
        return this.transform(reel);
    }

    async create(branchId: string, dto: CreateReelDto, userId?: string) {
        const existing = await this.prisma.reel.findFirst({
            where: { branchId, reelId: dto.reelId },
        });
        if (existing) throw new BadRequestException(`Reel ${dto.reelId} already exists`);

        const reel = await this.prisma.reel.create({
            data: {
                branchId,
                reelId: dto.reelId,
                gsm: dto.gsm,
                bf: dto.bf,
                shade: dto.shade,
                reelSize: dto.reelSize,
                weight: new Decimal(dto.weight),
                balanceWeight: new Decimal(dto.weight), // Initially same as weight
                supplierId: dto.supplierId,
                lotNo: dto.lotNo,
                poNo: dto.poNo,
                rate: dto.rate ? new Decimal(dto.rate) : null,
                location: dto.location,
            },
        });

        await this.audit.logCreate('Reel', reel, { branchId, userId });
        return this.transform(reel);
    }

    async update(branchId: string, id: string, dto: UpdateReelDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const reel = await this.prisma.reel.update({
            where: { id },
            data: {
                ...(dto.location !== undefined && { location: dto.location }),
                ...(dto.status && { status: dto.status }),
                ...(dto.balanceWeight !== undefined && { balanceWeight: new Decimal(dto.balanceWeight) }),
                ...(dto.rate !== undefined && { rate: dto.rate ? new Decimal(dto.rate) : null }),
            },
        });

        await this.audit.logUpdate('Reel', id, old, dto, { branchId, userId });
        return this.transform(reel);
    }

    async stockOut(branchId: string, reelId: string, dto: ReelStockOutDto, userId?: string) {
        const reel = await this.findOne(branchId, reelId);

        const usedWeight = new Decimal(dto.usedWeight);
        const currentBalance = new Decimal(reel.balanceWeight);

        if (usedWeight.greaterThan(currentBalance)) {
            throw new BadRequestException(`Cannot use ${dto.usedWeight}kg - only ${reel.balanceWeight}kg available`);
        }

        const newBalance = currentBalance.minus(usedWeight);
        const newStatus = newBalance.lessThanOrEqualTo(0) ? ReelStatus.EMPTY :
            newBalance.lessThan(currentBalance.times(0.1)) ? ReelStatus.IN_USE : reel.status;

        const [updatedReel, stockOut] = await this.prisma.$transaction([
            this.prisma.reel.update({
                where: { id: reelId },
                data: {
                    balanceWeight: newBalance,
                    status: newStatus,
                },
            }),
            this.prisma.reelStockOut.create({
                data: {
                    branchId,
                    reelId,
                    usedWeight,
                    batchId: dto.batchId,
                    machineId: dto.machineId,
                    location: dto.location,
                    usedBy: dto.usedBy || userId,
                    remarks: dto.remarks,
                },
            }),
        ]);

        await this.audit.log('stock_out', 'Reel',
            `Used ${dto.usedWeight}kg from reel ${reel.reelId}, balance: ${newBalance}kg`,
            { branchId, userId, modelId: reelId, newValues: dto }
        );

        return this.transform(updatedReel);
    }

    async getInventorySummary(branchId: string) {
        const reels = await this.prisma.reel.groupBy({
            by: ['gsm', 'bf', 'shade', 'status'],
            where: { branchId },
            _count: { id: true },
            _sum: { balanceWeight: true },
        });

        const available = await this.prisma.reel.aggregate({
            where: { branchId, status: 'available' },
            _sum: { balanceWeight: true },
            _count: { id: true },
        });

        return {
            totalReels: reels.reduce((sum, r) => sum + r._count.id, 0),
            availableReels: available._count.id,
            totalWeight: Number(available._sum.balanceWeight || 0),
            byGsmBf: reels.filter(r => r.status === 'available').map(r => ({
                gsm: r.gsm,
                bf: r.bf,
                shade: r.shade,
                count: r._count.id,
                weight: Number(r._sum.balanceWeight || 0),
            })),
        };
    }

    async getStockHistory(branchId: string, reelId: string) {
        const stockOuts = await this.prisma.reelStockOut.findMany({
            where: { reelId, branchId },
            include: {
                batch: { select: { batchNo: true, productName: true } },
                machine: { select: { code: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return stockOuts.map(s => ({
            ...s,
            usedWeight: Number(s.usedWeight),
        }));
    }

    async delete(branchId: string, id: string, userId?: string) {
        const reel = await this.findOne(branchId, id);

        if (reel.status !== ReelStatus.AVAILABLE && reel.status !== ReelStatus.DAMAGED) {
            throw new BadRequestException('Can only delete available or damaged reels');
        }

        await this.prisma.reel.update({
            where: { id },
            data: { status: 'deleted' as any }, // Soft delete
        });

        await this.audit.logDelete('Reel', id, { reelId: reel.reelId }, { branchId, userId });
        return { success: true };
    }

    private transform(r: any) {
        return {
            ...r,
            weight: Number(r.weight),
            balanceWeight: Number(r.balanceWeight),
            rate: r.rate ? Number(r.rate) : null,
        };
    }
}
