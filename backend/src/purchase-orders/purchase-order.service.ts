import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto, ReceiveItemDto, POStatus } from './dto/purchase-order.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class PurchaseOrderService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string, status?: string) {
        return this.prisma.purchaseOrder.findMany({
            where: {
                branchId,
                ...(status && { status }),
            },
            include: {
                supplier: { select: { code: true, name: true } },
                items: {
                    include: {
                        material: { select: { code: true, name: true, unit: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }

    async findOne(branchId: string, id: string) {
        const po = await this.prisma.purchaseOrder.findFirst({
            where: { id, branchId },
            include: {
                supplier: true,
                items: {
                    include: {
                        material: { select: { code: true, name: true, unit: true } },
                    },
                },
            },
        });
        if (!po) throw new NotFoundException('Purchase Order not found');
        return po;
    }

    async create(branchId: string, dto: CreatePurchaseOrderDto, userId?: string) {
        const existing = await this.prisma.purchaseOrder.findFirst({
            where: { branchId, poNo: dto.poNo },
        });
        if (existing) throw new BadRequestException(`PO ${dto.poNo} already exists`);

        // Calculate totals
        let subtotal = new Decimal(0);
        const itemsData = dto.items.map(item => {
            const amount = new Decimal(item.quantity).times(item.rate);
            subtotal = subtotal.plus(amount);
            return {
                materialId: item.materialId,
                quantity: new Decimal(item.quantity),
                rate: new Decimal(item.rate),
                amount,
            };
        });

        const taxAmount = subtotal.times(0.18); // 18% GST
        const totalAmount = subtotal.plus(taxAmount);

        const po = await this.prisma.purchaseOrder.create({
            data: {
                branchId,
                poNo: dto.poNo,
                supplierId: dto.supplierId,
                expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
                remarks: dto.remarks,
                subtotal,
                taxAmount,
                totalAmount,
                createdBy: userId,
                items: { create: itemsData },
            },
            include: { items: true, supplier: { select: { name: true } } },
        });

        await this.audit.logCreate('PurchaseOrder', po, { branchId, userId });
        return po;
    }

    async update(branchId: string, id: string, dto: UpdatePurchaseOrderDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const po = await this.prisma.purchaseOrder.update({
            where: { id },
            data: {
                ...(dto.expectedDate && { expectedDate: new Date(dto.expectedDate) }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
                ...(dto.status && { status: dto.status }),
            },
        });

        await this.audit.logUpdate('PurchaseOrder', id, old, dto, { branchId, userId });
        return po;
    }

    async receiveItem(branchId: string, poId: string, dto: ReceiveItemDto, userId?: string) {
        const po = await this.findOne(branchId, poId);
        const item = po.items.find((i: any) => i.id === dto.itemId);
        if (!item) throw new NotFoundException('PO Item not found');

        const newReceivedQty = new Decimal(item.receivedQty).plus(dto.receivedQty);
        if (newReceivedQty.greaterThan(item.quantity)) {
            throw new BadRequestException('Cannot receive more than ordered quantity');
        }

        // Update item received qty
        await this.prisma.purchaseItem.update({
            where: { id: dto.itemId },
            data: { receivedQty: newReceivedQty },
        });

        // Update material stock
        await this.prisma.material.update({
            where: { id: item.materialId },
            data: {
                currentStock: { increment: dto.receivedQty },
            },
        });

        // Create stock movement
        await this.prisma.stockMovement.create({
            data: {
                materialId: item.materialId,
                type: 'in',
                quantity: new Decimal(dto.receivedQty),
                reference: po.poNo,
                remarks: dto.remarks || `Received from PO ${po.poNo}`,
                createdBy: userId,
            },
        });

        // Check if all items fully received
        const updatedPO = await this.findOne(branchId, poId);
        const allReceived = updatedPO.items.every(
            (i: any) => new Decimal(i.receivedQty).equals(i.quantity)
        );
        const partialReceived = updatedPO.items.some(
            (i: any) => new Decimal(i.receivedQty).greaterThan(0)
        );

        let newStatus = po.status;
        if (allReceived) {
            newStatus = POStatus.RECEIVED;
        } else if (partialReceived) {
            newStatus = POStatus.PARTIAL;
        }

        if (newStatus !== po.status) {
            await this.prisma.purchaseOrder.update({
                where: { id: poId },
                data: { status: newStatus },
            });
        }

        await this.audit.log('receive', 'PurchaseOrder',
            `Received ${dto.receivedQty} of ${(item as any).material?.name || item.materialId}`,
            { branchId, userId, modelId: poId }
        );

        return this.findOne(branchId, poId);
    }

    async cancel(branchId: string, id: string, userId?: string) {
        const po = await this.findOne(branchId, id);

        if (po.status === POStatus.RECEIVED) {
            throw new BadRequestException('Cannot cancel fully received PO');
        }

        await this.prisma.purchaseOrder.update({
            where: { id },
            data: { status: POStatus.CANCELLED },
        });

        await this.audit.log('cancel', 'PurchaseOrder', `Cancelled PO ${po.poNo}`, { branchId, userId, modelId: id });
        return { success: true };
    }

    async getStats(branchId: string) {
        const [draft, sent, partial, received] = await Promise.all([
            this.prisma.purchaseOrder.count({ where: { branchId, status: 'draft' } }),
            this.prisma.purchaseOrder.count({ where: { branchId, status: 'sent' } }),
            this.prisma.purchaseOrder.count({ where: { branchId, status: 'partial' } }),
            this.prisma.purchaseOrder.count({ where: { branchId, status: 'received' } }),
        ]);
        return { draft, sent, partial, received };
    }
}
