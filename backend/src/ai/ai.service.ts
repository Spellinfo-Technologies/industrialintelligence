import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { SafetyFilterService } from './safety/safety-filter.service';
import { QuotaService } from './quota/quota.service';
import { AI_QUEUES } from './ai.constants';

/**
 * AiService - Core AI Revenue Engine Logic
 * 
 * Orchestrates AI operations and manages queue submissions.
 * All heavy AI processing happens in queue workers.
 */

export interface ProspectScanRequest {
    branchId: string;
    industry: string;
    criteria?: {
        minEmployees?: number;
        maxEmployees?: number;
        technologies?: string[];
        painPoints?: string[];
    };
}

export interface OutreachStartRequest {
    branchId: string;
    prospectId: string;
    sequenceType: 'cold' | 'warm' | 'nurture';
    channel: 'email' | 'linkedin';
}

export interface MeetingBookRequest {
    branchId: string;
    prospectId: string;
    preferredTimes: Date[];
    timezone: string;
    duration: number;
}

@Injectable()
export class AiService {
    private prospectingQueue?: Queue;
    private outreachQueue?: Queue;
    private meetingQueue?: Queue;

    constructor(
        private readonly prisma: PrismaService,
        private readonly safetyFilter: SafetyFilterService,
        private readonly quotaService: QuotaService,
    ) { }

    // Setter for queue injection (only when Redis available)
    setQueues(queues: { prospecting?: Queue; outreach?: Queue; meeting?: Queue }) {
        this.prospectingQueue = queues.prospecting;
        this.outreachQueue = queues.outreach;
        this.meetingQueue = queues.meeting;
    }

    /**
     * Start prospect discovery scan
     */
    async scanProspects(request: ProspectScanRequest): Promise<{ jobId: string }> {
        const canProceed = await this.quotaService.checkAndConsume(request.branchId, 1);
        if (!canProceed) {
            throw new Error('AI quota exceeded for this billing period');
        }

        if (!this.prospectingQueue) {
            throw new Error('AI queues not available (Redis not configured)');
        }

        const job = await this.prospectingQueue.add('scan', request, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
        });

        return { jobId: job.id! };
    }

    /**
     * Start outreach sequence for a prospect
     */
    async startOutreach(request: OutreachStartRequest): Promise<{ jobId: string }> {
        const canProceed = await this.quotaService.checkAndConsume(request.branchId, 1);
        if (!canProceed) {
            throw new Error('AI quota exceeded for this billing period');
        }

        if (!this.outreachQueue) {
            throw new Error('AI queues not available (Redis not configured)');
        }

        const job = await this.outreachQueue.add('start', request, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
        });

        return { jobId: job.id! };
    }

    /**
     * Pause outreach (on reply detection)
     */
    async pauseOutreach(branchId: string, prospectId: string): Promise<void> {
        await this.prisma.aIOutreach.updateMany({
            where: { branchId, prospectId, status: { in: ['pending', 'sent'] } },
            data: { status: 'paused' },
        });
    }

    /**
     * Book a meeting with prospect
     */
    async bookMeeting(request: MeetingBookRequest): Promise<{ jobId: string }> {
        const canProceed = await this.quotaService.checkAndConsume(request.branchId, 1);
        if (!canProceed) {
            throw new Error('AI quota exceeded for this billing period');
        }

        if (!this.meetingQueue) {
            throw new Error('AI queues not available (Redis not configured)');
        }

        const job = await this.meetingQueue.add('book', request, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
        });

        return { jobId: job.id! };
    }

    /**
     * Get AI-discovered prospects
     */
    async getProspects(branchId: string, status?: string) {
        return this.prisma.aIProspect.findMany({
            where: { branchId, ...(status && { status }) },
            orderBy: { score: 'desc' },
        });
    }

    /**
     * Get deal signals
     */
    async getSignals(signalType?: string) {
        return this.prisma.aISignal.findMany({
            where: { ...(signalType && { signalType }) },
            orderBy: { createdAt: 'desc' },
            take: 50,
            include: { websiteLead: true, crmCompany: true },
        });
    }

    /**
     * Get retention alerts (churn risk signals)
     */
    async getRetentionAlerts() {
        return this.prisma.aISignal.findMany({
            where: { signalType: 'RISK' },
            orderBy: { createdAt: 'desc' },
            include: { websiteLead: true, crmCompany: true },
        });
    }

    /**
     * Get usage statistics
     */
    async getUsage(branchId: string) {
        return this.quotaService.getUsage(branchId);
    }

    /**
     * Get AI analytics
     */
    async getAnalytics(branchId: string, startDate: Date, endDate: Date) {
        const [prospects, outreaches, meetings, signals] = await Promise.all([
            this.prisma.aIProspect.count({ where: { branchId, createdAt: { gte: startDate, lte: endDate } } }),
            this.prisma.aIOutreach.groupBy({
                by: ['status'],
                where: { branchId, createdAt: { gte: startDate, lte: endDate } },
                _count: true,
            }),
            this.prisma.aIMeeting.count({ where: { branchId, createdAt: { gte: startDate, lte: endDate } } }),
            this.prisma.aISignal.count({ where: { createdAt: { gte: startDate, lte: endDate } } }),
        ]);

        const outreachStats = outreaches.reduce((acc, o) => {
            acc[o.status] = o._count;
            return acc;
        }, {} as Record<string, number>);

        const replyRate = outreachStats.replied && outreachStats.sent
            ? (outreachStats.replied / outreachStats.sent) * 100
            : 0;

        return {
            period: { startDate, endDate },
            leadsGenerated: prospects,
            meetingsBooked: meetings,
            outreachSent: outreachStats.sent || 0,
            outreachReplied: outreachStats.replied || 0,
            replyRate: Math.round(replyRate * 10) / 10,
            signalsDetected: signals,
        };
    }
}
