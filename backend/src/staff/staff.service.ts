import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateStaffDto, UpdateStaffDto } from './dto/staff.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class StaffService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAll(branchId: string) {
        const staff = await this.prisma.staff.findMany({
            where: { branchId },
            orderBy: { createdAt: 'desc' },
        });

        return staff.map(s => this.transformStaff(s));
    }

    async findOne(branchId: string, id: string) {
        const staff = await this.prisma.staff.findFirst({
            where: { id, branchId },
            include: { attendance: { take: 30, orderBy: { date: 'desc' } } },
        });

        if (!staff) throw new NotFoundException('Staff not found');
        return this.transformStaff(staff);
    }

    async create(branchId: string, dto: CreateStaffDto, userId?: string) {
        const staff = await this.prisma.staff.create({
            data: {
                branch: { connect: { id: branchId } },
                empId: dto.empId,
                name: dto.name,
                email: dto.email,
                phone: dto.phone,
                department: dto.department,
                designation: dto.designation,
                workLocation: dto.branch || 'Main Plant',
                salary: new Decimal(dto.salary),
                advanceBalance: new Decimal(dto.advanceBalance || 0),
                status: dto.status || 'active',
            },
        });

        // Audit: Staff created
        await this.audit.logCreate('Staff', staff, { branchId, userId });

        return this.transformStaff(staff);
    }

    async update(branchId: string, id: string, dto: UpdateStaffDto, userId?: string) {
        // Get old values for audit
        const oldStaff = await this.findOne(branchId, id);

        const staff = await this.prisma.staff.update({
            where: { id },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.email !== undefined && { email: dto.email }),
                ...(dto.phone && { phone: dto.phone }),
                ...(dto.department && { department: dto.department }),
                ...(dto.designation && { designation: dto.designation }),
                ...(dto.branch && { workLocation: dto.branch }),
                ...(dto.salary !== undefined && { salary: new Decimal(dto.salary) }),
                ...(dto.advanceBalance !== undefined && { advanceBalance: new Decimal(dto.advanceBalance) }),
                ...(dto.status && { status: dto.status }),
            },
        });

        // Audit: Staff updated
        await this.audit.logUpdate('Staff', id, oldStaff, dto, { branchId, userId });

        return this.transformStaff(staff);
    }

    async remove(branchId: string, id: string, userId?: string) {
        const staff = await this.findOne(branchId, id);
        await this.prisma.staff.delete({ where: { id } });

        // Audit: Staff deleted
        await this.audit.logDelete('Staff', id, { name: staff.name, empId: staff.empId }, { branchId, userId });

        return { success: true, message: 'Staff deleted' };
    }

    async getDashboardStats(branchId: string) {
        const [total, active, onLeave] = await Promise.all([
            this.prisma.staff.count({ where: { branchId } }),
            this.prisma.staff.count({ where: { branchId, status: 'active' } }),
            this.prisma.staff.count({ where: { branchId, status: 'on_leave' } }),
        ]);

        const salaryAgg = await this.prisma.staff.aggregate({
            where: { branchId },
            _sum: { salary: true, advanceBalance: true },
        });

        return {
            total,
            active,
            onLeave,
            resigned: total - active - onLeave,
            totalSalary: Number(salaryAgg._sum.salary || 0),
            totalAdvance: Number(salaryAgg._sum.advanceBalance || 0),
        };
    }

    private transformStaff(staff: any) {
        return {
            ...staff,
            salary: Number(staff.salary),
            advanceBalance: Number(staff.advanceBalance),
        };
    }
}
