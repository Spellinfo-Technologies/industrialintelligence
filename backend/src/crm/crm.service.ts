import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateLeadDto, UpdateLeadDto } from './dto/crm.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class CrmService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findAllLeads(branchId: string, filters?: { stage?: string; source?: string }) {
        const leads = await this.prisma.lead.findMany({
            where: {
                branchId,
                ...(filters?.stage && { stage: filters.stage }),
                ...(filters?.source && { source: filters.source }),
            },
            orderBy: { createdAt: 'desc' },
        });
        return leads.map(l => this.transformLead(l));
    }

    async findOneLead(branchId: string, id: string) {
        const lead = await this.prisma.lead.findFirst({
            where: { id, branchId },
            include: { opportunities: true },
        });
        if (!lead) throw new NotFoundException('Lead not found');
        return this.transformLead(lead);
    }

    async createLead(branchId: string, dto: CreateLeadDto, userId?: string) {
        const lead = await this.prisma.lead.create({
            data: {
                branchId,
                companyName: dto.companyName,
                contactName: dto.contactName,
                email: dto.email,
                phone: dto.phone,
                source: dto.source,
                stage: dto.stage || 'new',
                value: dto.value ? new Decimal(dto.value) : null,
                probability: dto.probability || 20,
                assignedTo: dto.assignedTo,
                nextFollowup: dto.nextFollowup ? new Date(dto.nextFollowup) : null,
                notes: dto.notes,
            },
        });

        // Audit: Lead created
        await this.audit.logCreate('Lead', lead, { branchId, userId });

        return this.transformLead(lead);
    }

    async updateLead(branchId: string, id: string, dto: UpdateLeadDto, userId?: string) {
        const oldLead = await this.findOneLead(branchId, id);
        const oldStage = oldLead.stage;

        const lead = await this.prisma.lead.update({
            where: { id },
            data: {
                ...(dto.companyName && { companyName: dto.companyName }),
                ...(dto.contactName && { contactName: dto.contactName }),
                ...(dto.email !== undefined && { email: dto.email }),
                ...(dto.phone && { phone: dto.phone }),
                ...(dto.source && { source: dto.source }),
                ...(dto.stage && { stage: dto.stage }),
                ...(dto.value !== undefined && { value: dto.value ? new Decimal(dto.value) : null }),
                ...(dto.probability !== undefined && { probability: dto.probability }),
                ...(dto.assignedTo !== undefined && { assignedTo: dto.assignedTo }),
                ...(dto.nextFollowup !== undefined && { nextFollowup: dto.nextFollowup ? new Date(dto.nextFollowup) : null }),
                ...(dto.notes !== undefined && { notes: dto.notes }),
            },
        });

        // Audit: Lead updated
        await this.audit.logUpdate('Lead', id, { stage: oldStage }, dto, { branchId, userId });

        // Special audit for stage change
        if (dto.stage && dto.stage !== oldStage) {
            await this.audit.log(
                'stage_change',
                'Lead',
                `Lead ${oldLead.companyName} moved from ${oldStage} to ${dto.stage}`,
                { branchId, userId, modelId: id }
            );
        }

        return this.transformLead(lead);
    }

    async deleteLead(branchId: string, id: string, userId?: string) {
        const lead = await this.findOneLead(branchId, id);
        await this.prisma.lead.delete({ where: { id } });

        // Audit: Lead deleted
        await this.audit.logDelete('Lead', id, { companyName: lead.companyName }, { branchId, userId });

        return { success: true };
    }

    async getPipelineStats(branchId: string) {
        const stages = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
        const pipeline: Record<string, { count: number; value: number }> = {};

        for (const stage of stages) {
            const leads = await this.prisma.lead.findMany({
                where: { branchId, stage },
                select: { value: true },
            });
            pipeline[stage] = {
                count: leads.length,
                value: leads.reduce((sum, l) => sum + Number(l.value || 0), 0),
            };
        }

        const totalValue = await this.prisma.lead.aggregate({
            where: { branchId },
            _sum: { value: true },
        });

        return {
            pipeline,
            totalLeads: Object.values(pipeline).reduce((sum, s) => sum + s.count, 0),
            totalValue: Number(totalValue._sum.value || 0),
            conversionRate: pipeline.won.count > 0
                ? ((pipeline.won.count / (pipeline.won.count + pipeline.lost.count)) * 100).toFixed(1)
                : '0',
        };
    }

    private transformLead(lead: any) {
        return {
            ...lead,
            value: lead.value ? Number(lead.value) : null,
        };
    }
}
