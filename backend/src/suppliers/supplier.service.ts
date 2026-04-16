import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateSupplierDto, UpdateSupplierDto } from './dto/supplier.dto';

@Injectable()
export class SupplierService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string) {
        return this.prisma.supplier.findMany({
            where: { branchId, isActive: true },
            orderBy: { name: 'asc' },
        });
    }

    async findOne(branchId: string, id: string) {
        const supplier = await this.prisma.supplier.findFirst({
            where: { id, branchId },
            include: {
                purchaseOrders: { take: 10, orderBy: { createdAt: 'desc' } },
            },
        });
        if (!supplier) throw new NotFoundException('Supplier not found');
        return supplier;
    }

    async create(branchId: string, dto: CreateSupplierDto, userId?: string) {
        const existing = await this.prisma.supplier.findFirst({
            where: { branchId, code: dto.code },
        });
        if (existing) throw new BadRequestException(`Supplier ${dto.code} already exists`);

        const supplier = await this.prisma.supplier.create({
            data: {
                branchId,
                ...dto,
            },
        });

        await this.audit.logCreate('Supplier', supplier, { branchId, userId });
        return supplier;
    }

    async update(branchId: string, id: string, dto: UpdateSupplierDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const supplier = await this.prisma.supplier.update({
            where: { id },
            data: dto,
        });

        await this.audit.logUpdate('Supplier', id, old, dto, { branchId, userId });
        return supplier;
    }

    async delete(branchId: string, id: string, userId?: string) {
        const supplier = await this.findOne(branchId, id);
        await this.prisma.supplier.update({
            where: { id },
            data: { isActive: false },
        });
        await this.audit.logDelete('Supplier', id, { code: supplier.code }, { branchId, userId });
        return { success: true };
    }
}
