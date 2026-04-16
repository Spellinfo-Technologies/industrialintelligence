import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateOrderDto, UpdateOrderDto, ScheduleBatchesDto, OrderQueryDto, OrderStatus } from './dto/order.dto';

@Injectable()
export class OrderService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    /**
     * List orders with filters
     */
    async findAll(branchId: string, query: OrderQueryDto) {
        const where: any = { branchId };

        if (query.status) where.status = query.status;
        if (query.priority) where.priority = query.priority;
        if (query.customerId) where.customerId = query.customerId;
        if (query.dueBefore) where.dueDate = { lte: new Date(query.dueBefore) };

        return this.prisma.productionOrder.findMany({
            where,
            include: {
                batches: { select: { id: true, batchNo: true, status: true, producedQty: true } },
            },
            orderBy: [{ priority: 'asc' }, { dueDate: 'asc' }],
            take: query.limit || 50,
        });
    }

    /**
     * Get single order with batches
     */
    async findOne(branchId: string, id: string) {
        const order = await this.prisma.productionOrder.findFirst({
            where: { id, branchId },
            include: {
                batches: {
                    select: {
                        id: true,
                        batchNo: true,
                        status: true,
                        producedQty: true,
                        rejectedQty: true,
                        targetQty: true,
                        machine: { select: { name: true } },
                    },
                },
            },
        });

        if (!order) throw new NotFoundException('Order not found');
        return order;
    }

    /**
     * Create order
     */
    async create(branchId: string, dto: CreateOrderDto, userId?: string) {
        const existing = await this.prisma.productionOrder.findFirst({
            where: { branchId, orderNo: dto.orderNo },
        });
        if (existing) {
            throw new BadRequestException(`Order ${dto.orderNo} already exists`);
        }

        const order = await this.prisma.productionOrder.create({
            data: {
                branchId,
                orderNo: dto.orderNo,
                customerId: dto.customerId,
                customerName: dto.customerName,
                productName: dto.productName,
                quantity: dto.quantity,
                unit: dto.unit || 'pcs',
                dueDate: new Date(dto.dueDate),
                priority: dto.priority || 'normal',
                remarks: dto.remarks,
                status: OrderStatus.PENDING,
            },
        });

        await this.audit.logCreate('ProductionOrder', order, { branchId, userId });

        return order;
    }

    /**
     * Update order
     */
    async update(branchId: string, id: string, dto: UpdateOrderDto, userId?: string) {
        const oldOrder = await this.findOne(branchId, id);

        const order = await this.prisma.productionOrder.update({
            where: { id },
            data: {
                ...(dto.customerName && { customerName: dto.customerName }),
                ...(dto.productName && { productName: dto.productName }),
                ...(dto.quantity !== undefined && { quantity: dto.quantity }),
                ...(dto.unit && { unit: dto.unit }),
                ...(dto.dueDate && { dueDate: new Date(dto.dueDate) }),
                ...(dto.priority && { priority: dto.priority }),
                ...(dto.status && { status: dto.status }),
                ...(dto.progress !== undefined && { progress: dto.progress }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
            },
        });

        await this.audit.logUpdate('ProductionOrder', id, oldOrder, dto, { branchId, userId });

        return order;
    }

    /**
     * Schedule order to batches
     */
    async scheduleToBatches(branchId: string, id: string, dto: ScheduleBatchesDto, userId?: string) {
        const order = await this.findOne(branchId, id);

        if (order.status !== OrderStatus.PENDING) {
            throw new BadRequestException('Can only schedule pending orders');
        }

        const batchSize = Math.ceil(order.quantity / dto.batchCount);
        const batches: any[] = [];

        for (let i = 0; i < dto.batchCount; i++) {
            const batchNo = dto.batchPrefix
                ? `${dto.batchPrefix}-${String(i + 1).padStart(2, '0')}`
                : `${order.orderNo}-B${String(i + 1).padStart(2, '0')}`;

            const targetQty = i === dto.batchCount - 1
                ? order.quantity - batchSize * i // Last batch gets remainder
                : batchSize;

            const machineId = dto.machineIds?.length
                ? dto.machineIds[i % dto.machineIds.length]
                : null;

            const batch = await this.prisma.productionBatch.create({
                data: {
                    branchId,
                    batchNo,
                    orderId: id,
                    machineId,
                    productName: order.productName,
                    targetQty,
                    status: 'scheduled',
                },
            });

            batches.push(batch);
        }

        // Update order status
        await this.prisma.productionOrder.update({
            where: { id },
            data: { status: OrderStatus.SCHEDULED },
        });

        await this.audit.log('schedule', 'ProductionOrder',
            `Order ${order.orderNo} scheduled to ${dto.batchCount} batches`, {
            branchId, userId, modelId: id,
            newValues: { batchCount: dto.batchCount, batches: batches.map(b => b.batchNo) },
        });

        return { batches, order: await this.findOne(branchId, id) };
    }

    /**
     * Get order progress details
     */
    async getProgress(branchId: string, id: string) {
        const order = await this.findOne(branchId, id);

        const totalProduced = order.batches.reduce((sum, b) => sum + b.producedQty, 0);
        const totalRejected = order.batches.reduce((sum, b) => sum + b.rejectedQty, 0);

        const batchProgress = order.batches.map(b => ({
            batchNo: b.batchNo,
            status: b.status,
            target: b.targetQty,
            produced: b.producedQty,
            machine: b.machine?.name || 'Unassigned',
        }));

        return {
            orderNo: order.orderNo,
            totalRequired: order.quantity,
            totalProduced,
            totalRejected,
            netProduced: totalProduced - totalRejected,
            progress: order.progress,
            batches: batchProgress,
            status: order.status,
            dueDate: order.dueDate,
            isOnTrack: order.progress >= this.calculateExpectedProgress(order.dueDate),
        };
    }

    /**
     * Get order statistics
     */
    async getStats(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [pending, inProduction, dueToday, overdue] = await Promise.all([
            this.prisma.productionOrder.count({ where: { branchId, status: 'pending' } }),
            this.prisma.productionOrder.count({ where: { branchId, status: 'in_production' } }),
            this.prisma.productionOrder.count({
                where: {
                    branchId,
                    status: { notIn: ['completed', 'dispatched', 'cancelled'] },
                    dueDate: { gte: today, lt: tomorrow },
                },
            }),
            this.prisma.productionOrder.count({
                where: {
                    branchId,
                    status: { notIn: ['completed', 'dispatched', 'cancelled'] },
                    dueDate: { lt: today },
                },
            }),
        ]);

        return { pending, inProduction, dueToday, overdue };
    }

    /**
     * Delete order (only pending without batches)
     */
    async delete(branchId: string, id: string, userId?: string) {
        const order = await this.findOne(branchId, id);

        if (order.batches.length > 0) {
            throw new BadRequestException('Cannot delete order with batches. Cancel instead.');
        }

        await this.prisma.productionOrder.delete({ where: { id } });

        await this.audit.logDelete('ProductionOrder', id, {
            orderNo: order.orderNo,
            customerName: order.customerName,
        }, { branchId, userId });

        return { success: true };
    }

    /**
     * Calculate expected progress based on due date
     */
    private calculateExpectedProgress(dueDate: Date): number {
        const now = new Date();
        const start = new Date(dueDate);
        start.setDate(start.getDate() - 7); // Assume 7-day production window

        if (now < start) return 0;
        if (now > dueDate) return 100;

        const total = dueDate.getTime() - start.getTime();
        const elapsed = now.getTime() - start.getTime();
        return Math.round((elapsed / total) * 100);
    }
}
