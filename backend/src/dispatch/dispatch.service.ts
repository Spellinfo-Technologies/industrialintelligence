import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateDispatchDto, UpdateDispatchDto, MarkDeliveredDto, DispatchStatus } from './dto/dispatch.dto';

@Injectable()
export class DispatchService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string, status?: string) {
        return this.prisma.dispatch.findMany({
            where: {
                branchId,
                ...(status && { status }),
            },
            include: {
                customer: { select: { code: true, name: true } },
                items: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }

    async findOne(branchId: string, id: string) {
        const dispatch = await this.prisma.dispatch.findFirst({
            where: { id, branchId },
            include: {
                customer: { select: { code: true, name: true, address: true, phone: true } },
                items: true,
            },
        });
        if (!dispatch) throw new NotFoundException('Dispatch not found');
        return dispatch;
    }

    async create(branchId: string, dto: CreateDispatchDto, userId?: string) {
        const existing = await this.prisma.dispatch.findFirst({
            where: { branchId, dcNo: dto.dcNo },
        });
        if (existing) throw new BadRequestException(`DC ${dto.dcNo} already exists`);

        const dispatch = await this.prisma.dispatch.create({
            data: {
                branchId,
                dcNo: dto.dcNo,
                customerId: dto.customerId,
                invoiceId: dto.invoiceId,
                dispatchDate: dto.dispatchDate ? new Date(dto.dispatchDate) : new Date(),
                vehicleNo: dto.vehicleNo,
                driverName: dto.driverName,
                driverPhone: dto.driverPhone,
                transportMode: dto.transportMode || 'road',
                remarks: dto.remarks,
                createdBy: userId,
                items: {
                    create: dto.items.map(item => ({
                        productName: item.productName,
                        quantity: item.quantity,
                        unit: item.unit || 'pcs',
                        batchNo: item.batchNo,
                        remarks: item.remarks,
                    })),
                },
            },
            include: { items: true, customer: { select: { name: true } } },
        });

        await this.audit.logCreate('Dispatch', dispatch, { branchId, userId });
        return dispatch;
    }

    async update(branchId: string, id: string, dto: UpdateDispatchDto, userId?: string) {
        const old = await this.findOne(branchId, id);

        const dispatch = await this.prisma.dispatch.update({
            where: { id },
            data: {
                ...(dto.vehicleNo !== undefined && { vehicleNo: dto.vehicleNo }),
                ...(dto.driverName !== undefined && { driverName: dto.driverName }),
                ...(dto.driverPhone !== undefined && { driverPhone: dto.driverPhone }),
                ...(dto.transportMode && { transportMode: dto.transportMode }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
                ...(dto.status && { status: dto.status }),
            },
        });

        await this.audit.logUpdate('Dispatch', id, old, dto, { branchId, userId });
        return dispatch;
    }

    async markDispatched(branchId: string, id: string, userId?: string) {
        const dispatch = await this.findOne(branchId, id);

        if (dispatch.status !== DispatchStatus.PENDING) {
            throw new BadRequestException('Can only dispatch pending deliveries');
        }

        const updated = await this.prisma.dispatch.update({
            where: { id },
            data: { status: DispatchStatus.DISPATCHED },
        });

        await this.audit.log('dispatch', 'Dispatch',
            `DC ${dispatch.dcNo} dispatched to ${dispatch.customer.name}`,
            { branchId, userId, modelId: id }
        );

        return updated;
    }

    async markDelivered(branchId: string, id: string, dto: MarkDeliveredDto, userId?: string) {
        const dispatch = await this.findOne(branchId, id);

        const updated = await this.prisma.dispatch.update({
            where: { id },
            data: {
                status: DispatchStatus.DELIVERED,
                deliveredAt: new Date(),
                receivedBy: dto.receivedBy,
                remarks: dto.remarks ? `${dispatch.remarks || ''}\nDelivery: ${dto.remarks}` : dispatch.remarks,
            },
        });

        await this.audit.log('delivered', 'Dispatch',
            `DC ${dispatch.dcNo} delivered, received by ${dto.receivedBy}`,
            { branchId, userId, modelId: id }
        );

        return updated;
    }

    async getStats(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [pending, dispatched, delivered, todayCount] = await Promise.all([
            this.prisma.dispatch.count({ where: { branchId, status: 'pending' } }),
            this.prisma.dispatch.count({ where: { branchId, status: 'dispatched' } }),
            this.prisma.dispatch.count({ where: { branchId, status: 'delivered', deliveredAt: { gte: today } } }),
            this.prisma.dispatch.count({ where: { branchId, createdAt: { gte: today } } }),
        ]);

        return { pending, dispatched, deliveredToday: delivered, createdToday: todayCount };
    }

    async delete(branchId: string, id: string, userId?: string) {
        const dispatch = await this.findOne(branchId, id);

        if (dispatch.status !== DispatchStatus.PENDING) {
            throw new BadRequestException('Can only delete pending dispatches');
        }

        await this.prisma.dispatch.delete({ where: { id } });
        await this.audit.logDelete('Dispatch', id, { dcNo: dispatch.dcNo }, { branchId, userId });
        return { success: true };
    }
}
