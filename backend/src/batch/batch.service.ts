import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateBatchDto, UpdateBatchDto, ProductionEntryDto, BatchQueryDto, BatchStatus } from './dto/batch.dto';
import { BatchStateMachine } from './batch-state-machine';

@Injectable()
export class BatchService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    /**
     * List batches with filters
     */
    async findAll(branchId: string, query: BatchQueryDto) {
        const where: any = { branchId };

        if (query.status) where.status = query.status;
        if (query.machineId) where.machineId = query.machineId;
        if (query.orderId) where.orderId = query.orderId;

        if (query.dateFrom || query.dateTo) {
            where.createdAt = {};
            if (query.dateFrom) where.createdAt.gte = new Date(query.dateFrom);
            if (query.dateTo) where.createdAt.lte = new Date(query.dateTo);
        }

        return this.prisma.productionBatch.findMany({
            where,
            include: {
                machine: { select: { id: true, name: true, code: true } },
                order: { select: { id: true, orderNo: true, customerName: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: query.limit || 50,
        });
    }

    /**
     * Get single batch
     */
    async findOne(branchId: string, id: string) {
        const batch = await this.prisma.productionBatch.findFirst({
            where: { id, branchId },
            include: {
                machine: { select: { id: true, name: true, code: true, status: true } },
                order: { select: { id: true, orderNo: true, customerName: true, dueDate: true } },
            },
        });

        if (!batch) throw new NotFoundException('Batch not found');
        return batch;
    }

    /**
     * Create new batch
     */
    async create(branchId: string, dto: CreateBatchDto, userId?: string) {
        // Check unique batch number
        const existing = await this.prisma.productionBatch.findFirst({
            where: { branchId, batchNo: dto.batchNo },
        });
        if (existing) {
            throw new BadRequestException(`Batch ${dto.batchNo} already exists`);
        }

        const batch = await this.prisma.productionBatch.create({
            data: {
                branchId,
                batchNo: dto.batchNo,
                orderId: dto.orderId,
                machineId: dto.machineId,
                productName: dto.productName,
                targetQty: dto.targetQty,
                shift: dto.shift,
                operator: dto.operator,
                remarks: dto.remarks,
                status: BatchStatus.SCHEDULED,
            },
            include: {
                machine: { select: { id: true, name: true } },
                order: { select: { id: true, orderNo: true } },
            },
        });

        await this.audit.logCreate('ProductionBatch', batch, { branchId, userId });

        return batch;
    }

    /**
     * Update batch
     */
    async update(branchId: string, id: string, dto: UpdateBatchDto, userId?: string) {
        const oldBatch = await this.findOne(branchId, id);

        const batch = await this.prisma.productionBatch.update({
            where: { id },
            data: {
                ...(dto.productName && { productName: dto.productName }),
                ...(dto.targetQty !== undefined && { targetQty: dto.targetQty }),
                ...(dto.producedQty !== undefined && { producedQty: dto.producedQty }),
                ...(dto.rejectedQty !== undefined && { rejectedQty: dto.rejectedQty }),
                ...(dto.machineId !== undefined && { machineId: dto.machineId }),
                ...(dto.shift && { shift: dto.shift }),
                ...(dto.operator && { operator: dto.operator }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
            },
        });

        await this.audit.logUpdate('ProductionBatch', id, oldBatch, dto, { branchId, userId });

        return batch;
    }

    /**
     * Start batch production
     */
    async start(branchId: string, id: string, userId?: string) {
        const batch = await this.findOne(branchId, id);

        BatchStateMachine.validateTransition(
            batch.status as BatchStatus,
            BatchStatus.IN_PROGRESS
        );

        const updated = await this.prisma.productionBatch.update({
            where: { id },
            data: {
                status: BatchStatus.IN_PROGRESS,
                startTime: new Date(),
            },
        });

        // Update machine status
        if (batch.machineId) {
            await this.prisma.machine.update({
                where: { id: batch.machineId },
                data: { status: 'running', currentProduct: batch.productName },
            });
        }

        await this.audit.log('start', 'ProductionBatch', `Batch ${batch.batchNo} started`, {
            branchId, userId, modelId: id,
        });

        return updated;
    }

    /**
     * Pause batch
     */
    async pause(branchId: string, id: string, userId?: string) {
        const batch = await this.findOne(branchId, id);

        BatchStateMachine.validateTransition(
            batch.status as BatchStatus,
            BatchStatus.PAUSED
        );

        const updated = await this.prisma.productionBatch.update({
            where: { id },
            data: { status: BatchStatus.PAUSED },
        });

        // Update machine status
        if (batch.machineId) {
            await this.prisma.machine.update({
                where: { id: batch.machineId },
                data: { status: 'idle' },
            });
        }

        await this.audit.log('pause', 'ProductionBatch', `Batch ${batch.batchNo} paused`, {
            branchId, userId, modelId: id,
        });

        return updated;
    }

    /**
     * Complete batch
     */
    async complete(branchId: string, id: string, userId?: string) {
        const batch = await this.findOne(branchId, id);

        BatchStateMachine.validateTransition(
            batch.status as BatchStatus,
            BatchStatus.COMPLETED
        );

        const updated = await this.prisma.productionBatch.update({
            where: { id },
            data: {
                status: BatchStatus.COMPLETED,
                endTime: new Date(),
            },
        });

        // Update machine status
        if (batch.machineId) {
            await this.prisma.machine.update({
                where: { id: batch.machineId },
                data: { status: 'idle', currentProduct: null },
            });
        }

        // Update order progress if linked
        if (batch.orderId) {
            await this.updateOrderProgress(batch.orderId);
        }

        await this.audit.log('complete', 'ProductionBatch', `Batch ${batch.batchNo} completed`, {
            branchId, userId, modelId: id,
            newValues: { producedQty: batch.producedQty, rejectedQty: batch.rejectedQty },
        });

        return updated;
    }

    /**
     * Record production entry (add to current production)
     */
    async recordEntry(branchId: string, id: string, dto: ProductionEntryDto, userId?: string) {
        const batch = await this.findOne(branchId, id);

        if (batch.status !== BatchStatus.IN_PROGRESS) {
            throw new BadRequestException('Can only record entries for in-progress batches');
        }

        const newProducedQty = batch.producedQty + dto.quantity;
        const newRejectedQty = batch.rejectedQty + (dto.rejectedQty || 0);

        const updated = await this.prisma.productionBatch.update({
            where: { id },
            data: {
                producedQty: newProducedQty,
                rejectedQty: newRejectedQty,
                ...(dto.operator && { operator: dto.operator }),
                ...(dto.remarks && { remarks: dto.remarks }),
            },
        });

        await this.audit.log('entry', 'ProductionBatch',
            `Production entry: +${dto.quantity} for batch ${batch.batchNo}`, {
            branchId, userId, modelId: id,
            newValues: { quantity: dto.quantity, rejectedQty: dto.rejectedQty },
        });

        return updated;
    }

    /**
     * Cancel batch
     */
    async cancel(branchId: string, id: string, reason: string, userId?: string) {
        const batch = await this.findOne(branchId, id);

        BatchStateMachine.validateTransition(
            batch.status as BatchStatus,
            BatchStatus.CANCELLED
        );

        const updated = await this.prisma.productionBatch.update({
            where: { id },
            data: {
                status: BatchStatus.CANCELLED,
                remarks: reason ? `${batch.remarks || ''}\nCancelled: ${reason}` : batch.remarks,
            },
        });

        // Update machine status if was running
        if (batch.machineId && batch.status === BatchStatus.IN_PROGRESS) {
            await this.prisma.machine.update({
                where: { id: batch.machineId },
                data: { status: 'idle', currentProduct: null },
            });
        }

        await this.audit.log('cancel', 'ProductionBatch', `Batch ${batch.batchNo} cancelled: ${reason}`, {
            branchId, userId, modelId: id,
        });

        return updated;
    }

    /**
     * Delete batch (only scheduled)
     */
    async delete(branchId: string, id: string, userId?: string) {
        const batch = await this.findOne(branchId, id);

        if (batch.status !== BatchStatus.SCHEDULED) {
            throw new BadRequestException('Can only delete scheduled batches');
        }

        await this.prisma.productionBatch.delete({ where: { id } });

        await this.audit.logDelete('ProductionBatch', id, {
            batchNo: batch.batchNo,
            productName: batch.productName,
        }, { branchId, userId });

        return { success: true };
    }

    /**
     * Get batch statistics
     */
    async getStats(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [scheduled, inProgress, completed, todayProduction] = await Promise.all([
            this.prisma.productionBatch.count({ where: { branchId, status: 'scheduled' } }),
            this.prisma.productionBatch.count({ where: { branchId, status: 'in_progress' } }),
            this.prisma.productionBatch.count({ where: { branchId, status: 'completed', endTime: { gte: today } } }),
            this.prisma.productionBatch.aggregate({
                where: { branchId, updatedAt: { gte: today } },
                _sum: { producedQty: true, rejectedQty: true },
            }),
        ]);

        return {
            scheduled,
            inProgress,
            completedToday: completed,
            producedToday: todayProduction._sum.producedQty || 0,
            rejectedToday: todayProduction._sum.rejectedQty || 0,
        };
    }

    /**
     * Update order progress when batch completes
     */
    private async updateOrderProgress(orderId: string) {
        const order = await this.prisma.productionOrder.findUnique({
            where: { id: orderId },
            include: {
                batches: { select: { producedQty: true, status: true } },
            },
        });

        if (!order) return;

        const totalProduced = order.batches.reduce((sum, b) => sum + b.producedQty, 0);
        const progress = Math.min(100, Math.round((totalProduced / order.quantity) * 100));
        const allComplete = order.batches.every(b => b.status === 'completed');

        await this.prisma.productionOrder.update({
            where: { id: orderId },
            data: {
                progress,
                status: allComplete && progress >= 100 ? 'completed' : 'in_production',
            },
        });
    }
}
