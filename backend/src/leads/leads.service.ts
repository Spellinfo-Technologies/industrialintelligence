import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto, UpdateLeadDto } from './dto/lead.dto';

@Injectable()
export class LeadsService {
    constructor(private prisma: PrismaService) { }

    // High-value industries get bonus points
    private readonly highValueIndustries = [
        'pharma',
        'automotive',
        'medical_devices',
        'chemicals',
        'electronics',
    ];

    // Revenue band scoring
    private readonly revenueBandScores: Record<string, number> = {
        '1-10cr': 10,
        '10-50cr': 20,
        '50-100cr': 30,
        '100cr+': 40,
    };

    // Urgency scoring
    private readonly urgencyScores: Record<string, number> = {
        'evaluating': 5,
        '1month': 30,
        '3months': 20,
        '6months': 10,
    };

    // Role scoring (decision makers score higher)
    private readonly roleScores: Record<string, number> = {
        'owner': 25,
        'ceo': 25,
        'coo': 20,
        'plant_head': 15,
        'it': 10,
        'other': 5,
    };

    // Calculate lead score based on qualification data
    private calculateLeadScore(data: CreateLeadDto): number {
        let score = 0;

        // Industry score
        if (this.highValueIndustries.includes(data.industry)) {
            score += 15;
        } else {
            score += 10;
        }

        // Revenue band score
        score += this.revenueBandScores[data.revenueband] || 10;

        // Urgency score
        score += this.urgencyScores[data.urgency] || 5;

        // Role score
        score += this.roleScores[data.role] || 5;

        // Pain point relevance bonus
        if (['oee', 'waste', 'quality'].includes(data.pain)) {
            score += 10; // High-value pain points
        } else {
            score += 5;
        }

        return Math.min(score, 100); // Cap at 100
    }

    async create(data: CreateLeadDto) {
        const score = this.calculateLeadScore(data);

        const lead = await this.prisma.websiteLead.create({
            data: {
                ...data,
                score,
                status: score >= 70 ? 'QUALIFIED' : 'NEW',
            },
        });

        // TODO: Send notification to sales team
        // TODO: Send webhook to CRM (HubSpot/Zoho)

        return lead;
    }

    async findAll(filters?: {
        status?: string;
        industry?: string;
        minScore?: number;
    }) {
        return this.prisma.websiteLead.findMany({
            where: {
                ...(filters?.status && { status: filters.status }),
                ...(filters?.industry && { industry: filters.industry }),
                ...(filters?.minScore && { score: { gte: filters.minScore } }),
            },
            orderBy: [
                { score: 'desc' },
                { createdAt: 'desc' },
            ],
        });
    }

    async findOne(id: string) {
        return this.prisma.websiteLead.findUnique({
            where: { id },
        });
    }

    async update(id: string, data: UpdateLeadDto) {
        const updateData: any = {
            ...data,
            updatedAt: new Date(),
        };

        // Handle assignedTo as a relation
        if (data.assignedTo) {
            updateData.assignedTo = { connect: { id: data.assignedTo } };
        }

        return this.prisma.websiteLead.update({
            where: { id },
            data: updateData,
        });
    }

    async updateStatus(id: string, status: string, notes?: string) {
        return this.prisma.websiteLead.update({
            where: { id },
            data: {
                status,
                notes: notes ? notes : undefined,
                lastContact: new Date(),
                updatedAt: new Date(),
            },
        });
    }

    async getStats() {
        const [
            total,
            newLeads,
            qualified,
            demoScheduled,
            proposals,
            won,
            lost,
        ] = await Promise.all([
            this.prisma.websiteLead.count(),
            this.prisma.websiteLead.count({ where: { status: 'NEW' } }),
            this.prisma.websiteLead.count({ where: { status: 'QUALIFIED' } }),
            this.prisma.websiteLead.count({ where: { status: 'DEMO_SCHEDULED' } }),
            this.prisma.websiteLead.count({ where: { status: 'PROPOSAL' } }),
            this.prisma.websiteLead.count({ where: { status: 'WON' } }),
            this.prisma.websiteLead.count({ where: { status: 'LOST' } }),
        ]);

        const avgScore = await this.prisma.websiteLead.aggregate({
            _avg: { score: true },
        });

        return {
            total,
            byStatus: {
                new: newLeads,
                qualified,
                demoScheduled,
                proposals,
                won,
                lost,
            },
            averageScore: Math.round(avgScore._avg.score || 0),
            conversionRate: total > 0 ? Math.round((won / total) * 100) : 0,
        };
    }
}
