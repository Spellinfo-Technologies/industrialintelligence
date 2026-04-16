import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProformaDto, UpdateProformaDto, AddItemDto } from './dto/proforma.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class ProformaService {
    constructor(private prisma: PrismaService) { }

    async findAll(branchId: string, filters?: { status?: string; customerId?: string }) {
        const proformas = await this.prisma.proformaInvoice.findMany({
            where: {
                branchId,
                ...(filters?.status && { status: filters.status }),
                ...(filters?.customerId && { customerId: filters.customerId }),
            },
            include: {
                customer: { select: { code: true, name: true } },
                items: true,
            },
            orderBy: { piDate: 'desc' },
        });
        return proformas.map(p => this.transformProforma(p));
    }

    async findOne(branchId: string, id: string) {
        const proforma = await this.prisma.proformaInvoice.findFirst({
            where: { id, branchId },
            include: {
                customer: { select: { code: true, name: true, email: true, phone: true, address: true } },
                items: true,
            },
        });
        if (!proforma) throw new NotFoundException('Proforma Invoice not found');
        return this.transformProforma(proforma);
    }

    async create(branchId: string, userId: string, dto: CreateProformaDto) {
        // Generate PI number
        const count = await this.prisma.proformaInvoice.count({ where: { branchId } });
        const piNo = `PI-${String(count + 1).padStart(5, '0')}`;

        // Calculate totals from items
        const items = dto.items || [];
        let subtotal = new Decimal(0);
        const itemsData = items.map(item => {
            const amount = new Decimal(item.quantity).times(item.rate);
            subtotal = subtotal.plus(amount);
            return {
                partName: item.partName,
                description: item.description,
                quantity: item.quantity,
                rate: new Decimal(item.rate),
                amount,
            };
        });

        const taxRate = 0.18; // 18% GST
        const taxAmount = subtotal.times(taxRate);
        const grandTotal = subtotal.plus(taxAmount);

        // Default valid until 30 days
        const validUntil = dto.validUntil
            ? new Date(dto.validUntil)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        const proforma = await this.prisma.proformaInvoice.create({
            data: {
                branchId,
                piNo,
                customerId: dto.customerId,
                validUntil,
                subtotal,
                taxAmount,
                grandTotal,
                status: 'draft',
                notes: dto.notes,
                createdBy: userId,
                items: { create: itemsData },
            },
            include: { customer: { select: { name: true } }, items: true },
        });

        return this.transformProforma(proforma);
    }

    async update(branchId: string, id: string, dto: UpdateProformaDto) {
        await this.findOne(branchId, id);

        const proforma = await this.prisma.proformaInvoice.update({
            where: { id },
            data: {
                ...(dto.status && { status: dto.status }),
                ...(dto.validUntil && { validUntil: new Date(dto.validUntil) }),
                ...(dto.notes !== undefined && { notes: dto.notes }),
            },
            include: { customer: { select: { name: true } }, items: true },
        });

        return this.transformProforma(proforma);
    }

    async addItem(branchId: string, proformaId: string, dto: AddItemDto) {
        const proforma = await this.findOne(branchId, proformaId);

        const amount = new Decimal(dto.quantity).times(dto.rate);

        await this.prisma.proformaItem.create({
            data: {
                proformaId,
                partName: dto.partName,
                description: dto.description,
                quantity: dto.quantity,
                rate: new Decimal(dto.rate),
                amount,
            },
        });

        // Recalculate totals
        return this.recalculateTotals(proformaId);
    }

    async removeItem(branchId: string, proformaId: string, itemId: string) {
        await this.findOne(branchId, proformaId);
        await this.prisma.proformaItem.delete({ where: { id: itemId } });
        return this.recalculateTotals(proformaId);
    }

    async delete(branchId: string, id: string) {
        await this.findOne(branchId, id);
        await this.prisma.proformaInvoice.delete({ where: { id } });
        return { success: true };
    }

    async getDashboardStats(branchId: string) {
        const statuses = ['draft', 'sent', 'accepted', 'rejected', 'expired', 'converted'];
        const stats: Record<string, number> = {};

        for (const status of statuses) {
            stats[status] = await this.prisma.proformaInvoice.count({ where: { branchId, status } });
        }

        const acceptedValue = await this.prisma.proformaInvoice.aggregate({
            where: { branchId, status: { in: ['accepted', 'converted'] } },
            _sum: { grandTotal: true },
        });

        return {
            byStatus: stats,
            total: Object.values(stats).reduce((a, b) => a + b, 0),
            acceptedValue: Number(acceptedValue._sum.grandTotal || 0),
        };
    }

    private async recalculateTotals(proformaId: string) {
        const items = await this.prisma.proformaItem.findMany({ where: { proformaId } });

        const subtotal = items.reduce((sum, item) => sum.plus(item.amount), new Decimal(0));
        const taxAmount = subtotal.times(0.18);
        const grandTotal = subtotal.plus(taxAmount);

        const proforma = await this.prisma.proformaInvoice.update({
            where: { id: proformaId },
            data: { subtotal, taxAmount, grandTotal },
            include: { customer: { select: { name: true } }, items: true },
        });

        return this.transformProforma(proforma);
    }

    private transformProforma(proforma: any) {
        return {
            ...proforma,
            subtotal: Number(proforma.subtotal),
            taxAmount: Number(proforma.taxAmount),
            grandTotal: Number(proforma.grandTotal),
            items: proforma.items?.map((item: any) => ({
                ...item,
                rate: Number(item.rate),
                amount: Number(item.amount),
            })),
        };
    }
}
