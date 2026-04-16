import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    CreateIndustryDto, UpdateIndustryDto,
    CreateCompanyDto, UpdateCompanyDto,
    CreateBranchDto, UpdateBranchDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) { }

    // ============ INDUSTRIES ============

    async getAllIndustries() {
        return this.prisma.industry.findMany({
            include: { _count: { select: { companies: true } } },
            orderBy: { name: 'asc' },
        });
    }

    async getIndustry(id: string) {
        const industry = await this.prisma.industry.findUnique({
            where: { id },
            include: { companies: { include: { _count: { select: { branches: true } } } } },
        });
        if (!industry) throw new NotFoundException('Industry not found');
        return industry;
    }

    async createIndustry(dto: CreateIndustryDto) {
        const existing = await this.prisma.industry.findUnique({ where: { code: dto.code } });
        if (existing) throw new ConflictException('Industry code already exists');

        return this.prisma.industry.create({ data: dto });
    }

    async updateIndustry(id: string, dto: UpdateIndustryDto) {
        await this.getIndustry(id);
        return this.prisma.industry.update({ where: { id }, data: dto });
    }

    async deleteIndustry(id: string) {
        await this.getIndustry(id);
        await this.prisma.industry.delete({ where: { id } });
        return { success: true };
    }

    // ============ COMPANIES ============

    async getAllCompanies(industryId?: string) {
        return this.prisma.company.findMany({
            where: industryId ? { industryId } : undefined,
            include: {
                industry: { select: { id: true, name: true, code: true } },
                _count: { select: { branches: true, users: true } },
            },
            orderBy: { name: 'asc' },
        });
    }

    async getCompany(id: string) {
        const company = await this.prisma.company.findUnique({
            where: { id },
            include: {
                industry: true,
                branches: true,
                _count: { select: { users: true } },
            },
        });
        if (!company) throw new NotFoundException('Company not found');
        return company;
    }

    async createCompany(dto: CreateCompanyDto) {
        const existing = await this.prisma.company.findUnique({ where: { code: dto.code } });
        if (existing) throw new ConflictException('Company code already exists');

        // Create company with a default head office branch
        return this.prisma.company.create({
            data: {
                ...dto,
                branches: {
                    create: {
                        name: 'Head Office',
                        code: 'HO',
                        type: 'office',
                        isHeadOffice: true,
                        city: dto.city,
                        state: dto.state,
                        address: dto.address,
                    },
                },
            },
            include: { branches: true },
        });
    }

    async updateCompany(id: string, dto: UpdateCompanyDto) {
        await this.getCompany(id);
        const { industryId, ...updateData } = dto;
        return this.prisma.company.update({
            where: { id },
            data: {
                ...updateData,
                ...(industryId && { industry: { connect: { id: industryId } } }),
            },
        });
    }

    async deleteCompany(id: string) {
        await this.getCompany(id);
        await this.prisma.company.delete({ where: { id } });
        return { success: true };
    }

    // ============ BRANCHES ============

    async getAllBranches(companyId?: string) {
        return this.prisma.branch.findMany({
            where: companyId ? { companyId } : undefined,
            include: {
                company: { select: { id: true, name: true, code: true } },
                _count: { select: { users: true, staff: true } },
            },
            orderBy: { name: 'asc' },
        });
    }

    async getBranch(id: string) {
        const branch = await this.prisma.branch.findUnique({
            where: { id },
            include: {
                company: { include: { industry: true } },
                _count: { select: { users: true, staff: true, invoices: true } },
            },
        });
        if (!branch) throw new NotFoundException('Branch not found');
        return branch;
    }

    async createBranch(dto: CreateBranchDto) {
        const company = await this.prisma.company.findUnique({ where: { id: dto.companyId } });
        if (!company) throw new NotFoundException('Company not found');

        const existing = await this.prisma.branch.findUnique({
            where: { companyId_code: { companyId: dto.companyId, code: dto.code } },
        });
        if (existing) throw new ConflictException('Branch code already exists for this company');

        return this.prisma.branch.create({
            data: dto,
            include: { company: { select: { name: true } } },
        });
    }

    async updateBranch(id: string, dto: UpdateBranchDto) {
        await this.getBranch(id);
        const { companyId, ...updateData } = dto;
        return this.prisma.branch.update({ where: { id }, data: updateData });
    }

    async deleteBranch(id: string) {
        await this.getBranch(id);
        await this.prisma.branch.delete({ where: { id } });
        return { success: true };
    }

    // ============ STATS ============

    async getOverviewStats() {
        const [industries, companies, branches, users] = await Promise.all([
            this.prisma.industry.count(),
            this.prisma.company.count(),
            this.prisma.branch.count(),
            this.prisma.user.count(),
        ]);

        return { industries, companies, branches, users };
    }
}
