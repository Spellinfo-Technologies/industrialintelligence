import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreatePartDto, UpdatePartDto, PartQueryDto } from './dto/part.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class PartService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string, query?: PartQueryDto) {
        const parts = await this.prisma.part.findMany({
            where: {
                branchId,
                isActive: true,
                ...(query?.category && { category: query.category }),
                ...(query?.customerId && { customerId: query.customerId }),
                ...(query?.search && {
                    OR: [
                        { partNo: { contains: query.search, mode: 'insensitive' } },
                        { name: { contains: query.search, mode: 'insensitive' } },
                    ],
                }),
            },
            include: {
                customer: { select: { code: true, name: true } },
            },
            orderBy: { partNo: 'asc' },
            take: 500,
        });
        return parts.map(p => this.transform(p));
    }

    async findOne(branchId: string, id: string) {
        const part = await this.prisma.part.findFirst({
            where: { id, branchId },
            include: {
                customer: { select: { code: true, name: true } },
            },
        });
        if (!part) throw new NotFoundException('Part not found');
        return this.transform(part);
    }

    async findByPartNo(branchId: string, partNo: string) {
        const part = await this.prisma.part.findFirst({
            where: { branchId, partNo },
        });
        if (!part) throw new NotFoundException(`Part ${partNo} not found`);
        return this.transform(part);
    }

    async create(branchId: string, dto: CreatePartDto, userId?: string) {
        const existing = await this.prisma.part.findFirst({
            where: { branchId, partNo: dto.partNo },
        });
        if (existing) throw new BadRequestException(`Part ${dto.partNo} already exists`);

        const part = await this.prisma.part.create({
            data: {
                branchId,
                partNo: dto.partNo,
                name: dto.name,
                description: dto.description,
                category: dto.category,
                dimensions: dto.dimensions,
                weight: dto.weight ? new Decimal(dto.weight) : null,
                costPrice: dto.costPrice ? new Decimal(dto.costPrice) : null,
                sellPrice: dto.sellPrice ? new Decimal(dto.sellPrice) : null,
                customerId: dto.customerId,
                imageUrl: dto.imageUrl,
            },
        });

        await this.audit.logCreate('Part', part, { branchId, userId });
        return this.transform(part);
    }

    async update(branchId: string, id: string, dto: UpdatePartDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const part = await this.prisma.part.update({
            where: { id },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.category !== undefined && { category: dto.category }),
                ...(dto.dimensions && { dimensions: dto.dimensions }),
                ...(dto.weight !== undefined && { weight: dto.weight ? new Decimal(dto.weight) : null }),
                ...(dto.costPrice !== undefined && { costPrice: dto.costPrice ? new Decimal(dto.costPrice) : null }),
                ...(dto.sellPrice !== undefined && { sellPrice: dto.sellPrice ? new Decimal(dto.sellPrice) : null }),
                ...(dto.customerId !== undefined && { customerId: dto.customerId }),
                ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl }),
            },
        });

        await this.audit.logUpdate('Part', id, old, dto, { branchId, userId });
        return this.transform(part);
    }

    async duplicate(branchId: string, id: string, newPartNo: string, userId?: string) {
        const source = await this.findOne(branchId, id);

        const newPart = await this.prisma.part.create({
            data: {
                branchId,
                partNo: newPartNo,
                name: `${source.name} (Copy)`,
                description: source.description,
                category: source.category,
                dimensions: source.dimensions as object,
                weight: source.weight ? new Decimal(source.weight) : null,
                costPrice: source.costPrice ? new Decimal(source.costPrice) : null,
                sellPrice: source.sellPrice ? new Decimal(source.sellPrice) : null,
                customerId: source.customerId,
            },
        });

        await this.audit.logCreate('Part', newPart, { branchId, userId });
        return this.transform(newPart);
    }

    async delete(branchId: string, id: string, userId?: string) {
        const part = await this.findOne(branchId, id);
        await this.prisma.part.update({
            where: { id },
            data: { isActive: false },
        });
        await this.audit.logDelete('Part', id, { partNo: part.partNo }, { branchId, userId });
        return { success: true };
    }

    async getCategories(branchId: string) {
        const parts = await this.prisma.part.findMany({
            where: { branchId, isActive: true },
            select: { category: true },
            distinct: ['category'],
        });
        return parts.map(p => p.category).filter(Boolean);
    }

    private transform(p: any) {
        return {
            ...p,
            weight: p.weight ? Number(p.weight) : null,
            costPrice: p.costPrice ? Number(p.costPrice) : null,
            sellPrice: p.sellPrice ? Number(p.sellPrice) : null,
        };
    }
}
