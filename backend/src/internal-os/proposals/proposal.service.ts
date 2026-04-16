import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Proposal & Contract Service
 * 
 * Manages quote-to-contract workflow:
 * - Proposal generation
 * - Contract creation
 * - Signature tracking
 */
@Injectable()
export class ProposalService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // PROPOSALS
    // =========================================

    async createProposal(
        data: {
            crmCompanyId: string;
            dealId?: string;
            title: string;
            items: Array<{
                itemType: string;
                description: string;
                quantity: number;
                unit?: string;
                unitPrice: number;
                billingCycle?: string;
            }>;
            discount?: number;
            validDays?: number;
            notes?: string;
            termsConditions?: string;
        },
        userId: string,
    ) {
        const proposalNo = await this.generateProposalNumber();
        const validUntil = new Date();
        validUntil.setDate(validUntil.getDate() + (data.validDays || 30));

        // Calculate totals
        const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        const discount = data.discount || 0;
        const taxableAmount = subtotal - discount;
        const tax = taxableAmount * 0.18; // GST 18%
        const total = taxableAmount + tax;

        const proposal = await this.prisma.proposal.create({
            data: {
                proposalNo,
                crmCompanyId: data.crmCompanyId,
                dealId: data.dealId,
                title: data.title,
                subtotal,
                discount,
                tax,
                total,
                validUntil,
                notes: data.notes,
                termsConditions: data.termsConditions,
                createdById: userId,
                items: {
                    create: data.items.map(item => ({
                        itemType: item.itemType,
                        description: item.description,
                        quantity: item.quantity,
                        unit: item.unit || 'user',
                        unitPrice: item.unitPrice,
                        amount: item.quantity * item.unitPrice,
                        billingCycle: item.billingCycle,
                    })),
                },
            },
            include: { items: true },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'Proposal',
            resourceId: proposal.id,
            details: { proposalNo, total },
        });

        return proposal;
    }

    private async generateProposalNumber(): Promise<string> {
        const date = new Date();
        const prefix = `PROP-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;

        const lastProposal = await this.prisma.proposal.findFirst({
            where: { proposalNo: { startsWith: prefix } },
            orderBy: { proposalNo: 'desc' },
        });

        let sequence = 1;
        if (lastProposal) {
            const lastSeq = parseInt(lastProposal.proposalNo.split('-').pop() || '0');
            sequence = lastSeq + 1;
        }

        return `${prefix}-${String(sequence).padStart(4, '0')}`;
    }

    async sendProposal(id: string, userId: string) {
        const proposal = await this.prisma.proposal.update({
            where: { id },
            data: {
                status: 'SENT',
                sentAt: new Date(),
            },
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'Proposal',
            resourceId: id,
            details: { action: 'sent' },
        });

        return proposal;
    }

    async markProposalViewed(id: string) {
        return this.prisma.proposal.update({
            where: { id },
            data: {
                viewedAt: new Date(),
            },
        });
    }

    async acceptProposal(id: string, userId?: string) {
        const proposal = await this.prisma.proposal.update({
            where: { id },
            data: {
                status: 'ACCEPTED',
                acceptedAt: new Date(),
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'UPDATE',
                resource: 'Proposal',
                resourceId: id,
                details: { action: 'accepted' },
            });
        }

        return proposal;
    }

    async getProposal(id: string) {
        return this.prisma.proposal.findUnique({
            where: { id },
            include: {
                items: true,
                crmCompany: { select: { id: true, name: true } },
                deal: { select: { id: true, title: true } },
                createdBy: { select: { id: true, name: true } },
            },
        });
    }

    async listProposals(filters?: {
        crmCompanyId?: string;
        status?: string;
        createdById?: string;
    }) {
        return this.prisma.proposal.findMany({
            where: {
                ...(filters?.crmCompanyId && { crmCompanyId: filters.crmCompanyId }),
                ...(filters?.status && { status: filters.status }),
                ...(filters?.createdById && { createdById: filters.createdById }),
            },
            include: {
                crmCompany: { select: { id: true, name: true } },
                _count: { select: { items: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // CONTRACTS
    // =========================================

    async createContract(
        data: {
            crmCompanyId: string;
            proposalId?: string;
            title: string;
            contractType?: string;
            totalValue: number;
            startDate: Date;
            endDate: Date;
            autoRenew?: boolean;
            renewalTerms?: string;
        },
        userId: string,
    ) {
        const contractNo = await this.generateContractNumber();

        const contract = await this.prisma.contract.create({
            data: {
                contractNo,
                crmCompanyId: data.crmCompanyId,
                proposalId: data.proposalId,
                title: data.title,
                contractType: data.contractType || 'SUBSCRIPTION',
                totalValue: data.totalValue,
                startDate: data.startDate,
                endDate: data.endDate,
                autoRenew: data.autoRenew ?? true,
                renewalTerms: data.renewalTerms,
                status: 'DRAFT',
                createdById: userId,
            },
        });

        await this.auditService.log({
            userId,
            action: 'CREATE',
            resource: 'Contract',
            resourceId: contract.id,
            details: { contractNo, totalValue: data.totalValue },
        });

        return contract;
    }

    private async generateContractNumber(): Promise<string> {
        const date = new Date();
        const prefix = `CTR-${date.getFullYear()}`;

        const lastContract = await this.prisma.contract.findFirst({
            where: { contractNo: { startsWith: prefix } },
            orderBy: { contractNo: 'desc' },
        });

        let sequence = 1;
        if (lastContract) {
            const lastSeq = parseInt(lastContract.contractNo.split('-').pop() || '0');
            sequence = lastSeq + 1;
        }

        return `${prefix}-${String(sequence).padStart(4, '0')}`;
    }

    async signContract(
        id: string,
        signedBy: string,
        documentUrl?: string,
        userId?: string,
    ) {
        const contract = await this.prisma.contract.update({
            where: { id },
            data: {
                status: 'SIGNED',
                signedAt: new Date(),
                signedBy,
                documentUrl,
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'UPDATE',
                resource: 'Contract',
                resourceId: id,
                details: { action: 'signed', signedBy },
            });
        }

        return contract;
    }

    async activateContract(id: string, userId: string) {
        const contract = await this.prisma.contract.update({
            where: { id },
            data: { status: 'ACTIVE' },
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'Contract',
            resourceId: id,
            details: { action: 'activated' },
        });

        return contract;
    }

    async getContract(id: string) {
        return this.prisma.contract.findUnique({
            where: { id },
            include: {
                crmCompany: { select: { id: true, name: true } },
                proposal: { select: { id: true, proposalNo: true, total: true } },
                createdBy: { select: { id: true, name: true } },
            },
        });
    }

    async listContracts(filters?: {
        crmCompanyId?: string;
        status?: string;
        expiringWithinDays?: number;
    }) {
        const expiryDate = filters?.expiringWithinDays
            ? new Date(Date.now() + filters.expiringWithinDays * 24 * 60 * 60 * 1000)
            : undefined;

        return this.prisma.contract.findMany({
            where: {
                ...(filters?.crmCompanyId && { crmCompanyId: filters.crmCompanyId }),
                ...(filters?.status && { status: filters.status }),
                ...(expiryDate && { endDate: { lte: expiryDate }, status: 'ACTIVE' }),
            },
            include: {
                crmCompany: { select: { id: true, name: true } },
            },
            orderBy: { endDate: 'asc' },
        });
    }

    // =========================================
    // METRICS
    // =========================================

    async getProposalMetrics(startDate: Date, endDate: Date) {
        const proposals = await this.prisma.proposal.findMany({
            where: { createdAt: { gte: startDate, lte: endDate } },
        });

        const sent = proposals.filter(p => p.sentAt);
        const accepted = proposals.filter(p => p.status === 'ACCEPTED');

        return {
            total: proposals.length,
            sent: sent.length,
            accepted: accepted.length,
            conversionRate: sent.length > 0
                ? Math.round((accepted.length / sent.length) * 100)
                : 0,
            totalValue: proposals.reduce((sum, p) => sum + Number(p.total), 0),
            acceptedValue: accepted.reduce((sum, p) => sum + Number(p.total), 0),
        };
    }

    async getContractValue() {
        const activeContracts = await this.prisma.contract.findMany({
            where: { status: 'ACTIVE' },
        });

        return {
            activeCount: activeContracts.length,
            totalContractValue: activeContracts.reduce((sum, c) => sum + Number(c.totalValue), 0),
        };
    }
}
