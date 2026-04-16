import { Injectable, UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { AuditService } from '../common/services/audit.service';

// Industry names mapping
const INDUSTRY_NAMES: Record<string, string> = {
    'CORRUGATION': 'Corrugated Packaging',
    'PLASTICS': 'Plastic Bags & Woven Sacks',
    'FOOD_BEV': 'Food & Beverage Processing',
    'PHARMA': 'Pharmaceuticals',
    'MED_DEVICES': 'Medical Devices',
    'CHEMICALS': 'Chemicals & Coatings',
    'TEXTILES': 'Textiles & Garments',
    'AUTOMOTIVE': 'Automotive & Auto Components',
    'ELECTRONICS': 'Electronics & Electrical',
    'HEAVY_IND': 'Heavy Industrial & Fabrication',
    'CNC_TOOLING': 'CNC / Tooling / Engineering',
    'GEN_MFG': 'General Manufacturing',
    'LOGISTICS': 'Logistics & Warehousing',
    'OEM': 'Contract / OEM Manufacturing',
    'RECYCLING': 'Recycling & Waste Processing',
    'GREEN_MFG': 'Renewable & Green Manufacturing',
};

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private audit: AuditService,
    ) { }

    async register(dto: RegisterDto) {
        // Generate company code if not provided
        const companyCode = dto.companyCode || this.generateCompanyCode(dto.companyName);

        // Check if company already exists
        let company = await this.prisma.company.findUnique({
            where: { code: companyCode },
            include: { branches: true },
        });

        if (company) {
            throw new ConflictException(`Company with code "${companyCode}" already exists. Please join existing company or use different code.`);
        }

        // Find or create industry by code
        let industry = await this.prisma.industry.findFirst({
            where: { code: dto.industryCode },
        });

        if (!industry) {
            const industryName = INDUSTRY_NAMES[dto.industryCode] || dto.industryCode;
            industry = await this.prisma.industry.create({
                data: {
                    name: industryName,
                    code: dto.industryCode,
                    description: `${industryName} industry sector`,
                },
            });
        }

        // Create company with first branch
        const branchName = dto.branchName || 'Head Office';
        company = await this.prisma.company.create({
            data: {
                industryId: industry.id,
                name: dto.companyName,
                code: companyCode,
                branches: {
                    create: {
                        name: branchName,
                        code: 'HO',
                        type: 'office',
                        isHeadOffice: true,
                    },
                },
            },
            include: { branches: true, industry: true },
        });

        // Get the head office branch
        const branch = company.branches[0];
        if (!branch) {
            throw new NotFoundException('Failed to create branch');
        }

        // Check if user email already exists in this company
        const existingUser = await this.prisma.user.findUnique({
            where: {
                companyId_email: { companyId: company.id, email: dto.email },
            },
        });

        if (existingUser) {
            throw new ConflictException('User already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(dto.password, 12);

        // Create user as admin of the new company
        const user = await this.prisma.user.create({
            data: {
                companyId: company.id,
                branchId: branch.id,
                email: dto.email,
                password: hashedPassword,
                name: dto.name,
                role: 'admin', // First user is always admin
            },
            include: {
                company: {
                    include: { industry: true },
                },
                branch: true,
            },
        });

        return this.generateTokens(user);
    }

    async login(dto: LoginDto) {
        // Find company
        const company = await this.prisma.company.findUnique({
            where: { code: dto.companyCode },
            include: { industry: true },
        });

        if (!company) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Find user
        const user = await this.prisma.user.findUnique({
            where: {
                companyId_email: { companyId: company.id, email: dto.email },
            },
            include: { branch: true },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Log successful login (if branch exists)
        if (user.branchId) {
            await this.audit.logLogin(user.id, user.branchId, true);
        }

        return this.generateTokens(user);
    }

    async getProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                permissions: true,
                companyId: true,
                branchId: true,
                company: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                        industry: { select: { id: true, name: true, code: true } },
                    },
                },
                branch: {
                    select: { id: true, name: true, code: true, type: true },
                },
                createdAt: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        return user;
    }

    private generateCompanyCode(companyName: string): string {
        // Generate a code from company name: take first 3 consonants/letters + random suffix
        const cleaned = companyName.toUpperCase().replace(/[^A-Z]/g, '');
        const prefix = cleaned.slice(0, 4) || 'COMP';
        const suffix = Math.random().toString(36).substring(2, 4).toUpperCase();
        return `${prefix}${suffix}`;
    }

    private generateTokens(user: any) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            companyId: user.companyId,
            branchId: user.branchId,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                companyId: user.companyId,
                branchId: user.branchId,
            },
        };
    }
}
