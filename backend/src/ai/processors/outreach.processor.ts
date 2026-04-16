import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SafetyFilterService } from '../safety/safety-filter.service';
import { AI_QUEUES } from '../ai.constants';

/**
 * OutreachProcessor - AI Email/Message Sequences
 * 
 * Generates personalized outreach with:
 * - Signal-based personalization
 * - Multi-step sequences
 * - Auto-pause on reply
 * - Safety filtering
 */

interface OutreachJob {
    branchId: string;
    prospectId: string;
    sequenceType: 'cold' | 'warm' | 'nurture';
    channel: 'email' | 'linkedin';
    sequence?: number;
}

@Injectable()
@Processor(AI_QUEUES.OUTREACH)
export class OutreachProcessor extends WorkerHost {
    constructor(
        private readonly prisma: PrismaService,
        private readonly safetyFilter: SafetyFilterService,
    ) {
        super();
    }

    async process(job: Job<OutreachJob>): Promise<any> {
        const { branchId, prospectId, sequenceType, channel, sequence = 1 } = job.data;

        console.log(`[AI:Outreach] Processing step ${sequence} for prospect ${prospectId}`);

        try {
            // Step 1: Load prospect data
            const prospect = await this.prisma.aIProspect.findFirst({
                where: { id: prospectId, branchId },
            });

            if (!prospect) {
                throw new Error('Prospect not found');
            }

            // Step 2: Check frequency limits
            const canSend = await this.safetyFilter.checkFrequency(branchId, prospectId, this.prisma);
            if (!canSend) {
                console.log('[AI:Outreach] Frequency limit reached, skipping');
                return { success: false, reason: 'frequency_limit' };
            }

            // Step 3: Generate personalized content
            const content = await this.generateContent(prospect, sequenceType, sequence, channel);

            // Step 4: Safety check
            const safetyResult = this.safetyFilter.checkContent(content, channel);
            if (!safetyResult.passed) {
                console.warn('[AI:Outreach] Safety check failed:', safetyResult.violations);
                return { success: false, reason: 'safety_violation', violations: safetyResult.violations };
            }

            // Step 5: Create outreach record
            const outreach = await this.prisma.aIOutreach.create({
                data: {
                    branchId,
                    prospectId,
                    sequence,
                    channel,
                    content,
                    status: 'pending',
                    contentHash: this.safetyFilter.hashContent(content),
                },
            });

            // Step 6: Send via email service (mock for now)
            await this.sendMessage(outreach, prospect, channel);

            // Step 7: Update status
            await this.prisma.aIOutreach.update({
                where: { id: outreach.id },
                data: { status: 'sent', sentAt: new Date() },
            });

            // Step 8: Schedule next step (if not last in sequence)
            if (sequence < this.getSequenceLength(sequenceType)) {
                // Schedule next step in 3 days if no reply
                // This would normally use job.queue.add with delay
                console.log(`[AI:Outreach] Next step ${sequence + 1} scheduled in 3 days`);
            }

            return { success: true, outreachId: outreach.id };
        } catch (error) {
            console.error('[AI:Outreach] Error:', error);
            throw error;
        }
    }

    private async generateContent(
        prospect: any,
        sequenceType: string,
        sequence: number,
        channel: string,
    ): Promise<string> {
        // TODO: Integrate with LLM (OpenAI/Anthropic)
        // For now, use templates

        const templates: Record<string, string[]> = {
            cold: [
                `Hi {{name}},\n\nI noticed {{company}} is in the {{industry}} sector. Many manufacturers in your space struggle with {{painPoint}}.\n\nWe help companies like yours achieve 15-20% efficiency gains through our AI-powered platform.\n\nWould you be open to a brief conversation?\n\nBest,\nIndustrial Intelligence Team`,
                `Hi {{name}},\n\nFollowing up on my previous note. I wanted to share a quick case study from a {{industry}} manufacturer who reduced their {{painPoint}} issues by 40%.\n\nHappy to discuss if relevant.\n\nBest regards`,
                `Hi {{name}},\n\nLast attempt to connect. If {{painPoint}} isn't a priority right now, no worries at all.\n\nIf timing improves, here's a link to learn more: industrialintelligence.io\n\nWishing you continued success.`,
            ],
            warm: [
                `Hi {{name}},\n\nGreat connecting at the recent industry event. As discussed, our platform addresses exactly the {{painPoint}} challenges you mentioned.\n\nShall we schedule a demo?\n\nBest,\nIndustrial Intelligence Team`,
            ],
            nurture: [
                `Hi {{name}},\n\nHope this finds you well. We recently published research on {{industry}} trends that I thought might interest you.\n\nNo sales pitch - just valuable content.\n\nBest regards`,
            ],
        };

        const signals = prospect.signals as any || {};
        const contacts = prospect.contacts as any[] || [];
        const contact = contacts[0] || { name: 'there' };

        const template = templates[sequenceType]?.[sequence - 1] || templates.cold[0];

        return template
            .replace(/\{\{name\}\}/g, contact.name || 'there')
            .replace(/\{\{company\}\}/g, prospect.companyName)
            .replace(/\{\{industry\}\}/g, prospect.industry)
            .replace(/\{\{painPoint\}\}/g, signals.painPoints?.[0] || 'operational efficiency');
    }

    private async sendMessage(outreach: any, prospect: any, channel: string): Promise<void> {
        // TODO: Integrate with SendGrid/Postmark for email
        // TODO: Integrate with LinkedIn API (if available)
        console.log(`[AI:Outreach] Sending ${channel} to ${prospect.companyName}`);
    }

    private getSequenceLength(sequenceType: string): number {
        return { cold: 3, warm: 2, nurture: 4 }[sequenceType] || 3;
    }
}
