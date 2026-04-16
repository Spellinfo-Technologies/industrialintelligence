import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateMaterialDto, UpdateMaterialDto, StockAdjustmentDto } from './dto/material.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class MaterialService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string, category?: string) {
        const materials = await this.prisma.material.findMany({
            where: {
                branchId,
                ...(category && { category }),
                isActive: true,
            },
            orderBy: { name: 'asc' },
        });
        return materials.map(m => this.transform(m));
    }

    async findOne(branchId: string, id: string) {
        const material = await this.prisma.material.findFirst({
            where: { id, branchId },
            include: {
                stockMovements: { take: 20, orderBy: { createdAt: 'desc' } },
            },
        });
        if (!material) throw new NotFoundException('Material not found');
        return this.transform(material);
    }

    async create(branchId: string, dto: CreateMaterialDto, userId?: string) {
        const existing = await this.prisma.material.findFirst({
            where: { branchId, code: dto.code },
        });
        if (existing) throw new BadRequestException(`Material ${dto.code} already exists`);

        const material = await this.prisma.material.create({
            data: {
                branchId,
                code: dto.code,
                name: dto.name,
                category: dto.category,
                unit: dto.unit,
                currentStock: new Decimal(dto.currentStock || 0),
                minStock: new Decimal(dto.minStock || 0),
                maxStock: dto.maxStock ? new Decimal(dto.maxStock) : null,
                reorderPoint: dto.reorderPoint ? new Decimal(dto.reorderPoint) : null,
                location: dto.location,
            },
        });

        await this.audit.logCreate('Material', material, { branchId, userId });
        return this.transform(material);
    }

    async update(branchId: string, id: string, dto: UpdateMaterialDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const material = await this.prisma.material.update({
            where: { id },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.category && { category: dto.category }),
                ...(dto.unit && { unit: dto.unit }),
                ...(dto.minStock !== undefined && { minStock: new Decimal(dto.minStock) }),
                ...(dto.maxStock !== undefined && { maxStock: dto.maxStock ? new Decimal(dto.maxStock) : null }),
                ...(dto.reorderPoint !== undefined && { reorderPoint: dto.reorderPoint ? new Decimal(dto.reorderPoint) : null }),
                ...(dto.location !== undefined && { location: dto.location }),
            },
        });

        await this.audit.logUpdate('Material', id, old, dto, { branchId, userId });
        return this.transform(material);
    }

    async adjustStock(branchId: string, id: string, dto: StockAdjustmentDto, userId?: string) {
        const material = await this.findOne(branchId, id);

        let newStock: Decimal;
        const qty = new Decimal(dto.quantity);
        const current = new Decimal(material.currentStock);

        if (dto.type === 'in') {
            newStock = current.plus(qty);
        } else if (dto.type === 'out') {
            if (current.lessThan(qty)) {
                throw new BadRequestException('Insufficient stock');
            }
            newStock = current.minus(qty);
        } else {
            newStock = qty; // Direct adjustment
        }

        const [updated] = await this.prisma.$transaction([
            this.prisma.material.update({
                where: { id },
                data: { currentStock: newStock },
            }),
            this.prisma.stockMovement.create({
                data: {
                    materialId: id,
                    type: dto.type,
                    quantity: dto.type === 'out' ? qty.negated() : qty,
                    reference: dto.reference,
                    remarks: dto.remarks,
                    createdBy: userId,
                },
            }),
        ]);

        await this.audit.log('stock_adjustment', 'Material',
            `${dto.type === 'in' ? '+' : '-'}${dto.quantity} ${material.unit} of ${material.name}`,
            { branchId, userId, modelId: id, newValues: { type: dto.type, quantity: dto.quantity } }
        );

        return this.transform(updated);
    }

    async getLowStock(branchId: string) {
        const materials = await this.prisma.material.findMany({
            where: {
                branchId,
                isActive: true,
            },
        });

        return materials
            .filter(m => {
                const current = new Decimal(m.currentStock);
                const min = m.reorderPoint ? new Decimal(m.reorderPoint) : new Decimal(m.minStock);
                return current.lessThanOrEqualTo(min);
            })
            .map(m => this.transform(m));
    }

    async delete(branchId: string, id: string, userId?: string) {
        const material = await this.findOne(branchId, id);
        await this.prisma.material.update({
            where: { id },
            data: { isActive: false },
        });
        await this.audit.logDelete('Material', id, { code: material.code, name: material.name }, { branchId, userId });
        return { success: true };
    }

    private transform(m: any) {
        return {
            ...m,
            currentStock: Number(m.currentStock),
            minStock: Number(m.minStock),
            maxStock: m.maxStock ? Number(m.maxStock) : null,
            reorderPoint: m.reorderPoint ? Number(m.reorderPoint) : null,
            avgCost: m.avgCost ? Number(m.avgCost) : 0,
        };
    }
}
