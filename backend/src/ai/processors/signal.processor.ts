import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AI_QUEUES } from '../ai.constants';

/**
 * SignalProcessor - Deal Intelligence
 * 
 * Detects buying signals from conversations using existing AISignal model.
 * Model uses: conversationId, websiteLeadId, crmCompanyId, signalType
 */

interface SignalJob {
    websiteLeadId?: string;
    crmCompanyId?: string;
    conversationId?: string;
    content: string;
    source: 'email' | 'meeting' | 'call' | 'chat';
}

interface DetectedSignal {
    type: string;
    confidence: number;
    value: string;
}

@Injectable()
@Processor(AI_QUEUES.SIGNALS)
export class SignalProcessor extends WorkerHost {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    async process(job: Job<SignalJob>): Promise<any> {
        const { websiteLeadId, crmCompanyId, conversationId, content, source } = job.data;

        console.log(`[AI:Signals] Analyzing ${source} from ${conversationId || websiteLeadId || crmCompanyId}`);

        try {
            // Step 1: Analyze content for signals
            const signals = await this.analyzeContent(content);

            // Step 2: Save detected signals
            for (const signal of signals) {
                await this.prisma.aISignal.create({
                    data: {
                        conversationId,
                        websiteLeadId,
                        crmCompanyId,
                        signalType: signal.type,
                        signalValue: signal.value,
                        confidence: signal.confidence,
                        actionRequired: signal.confidence > 0.8,
                    },
                });
            }

            console.log(`[AI:Signals] Detected ${signals.length} signals`);

            return {
                success: true,
                signalsDetected: signals.length,
                signals: signals.map(s => s.type),
            };
        } catch (error) {
            console.error('[AI:Signals] Error:', error);
            throw error;
        }
    }

    private async analyzeContent(content: string): Promise<DetectedSignal[]> {
        const signals: DetectedSignal[] = [];
        const lowerContent = content.toLowerCase();

        // Intent signals
        if (lowerContent.includes('interested') || lowerContent.includes('demo') || lowerContent.includes('trial')) {
            signals.push({ type: 'INTENT', confidence: 0.85, value: 'High purchase intent detected' });
        }

        // Objection signals
        if (lowerContent.includes('concern') || lowerContent.includes('not sure') || lowerContent.includes('hesitation')) {
            signals.push({ type: 'OBJECTION', confidence: 0.7, value: 'Concerns identified' });
        }

        // Competitor signals
        if (lowerContent.includes('competitor') || lowerContent.includes('alternative') || lowerContent.includes('other vendors')) {
            signals.push({ type: 'COMPETITOR', confidence: 0.85, value: 'Competitive evaluation in progress' });
        }

        // Budget signals
        if (lowerContent.includes('budget') || lowerContent.includes('pricing') || lowerContent.includes('cost')) {
            signals.push({ type: 'BUDGET', confidence: 0.8, value: 'Budget discussion detected' });
        }

        // Risk signals
        if (lowerContent.includes('issue') || lowerContent.includes('problem') || lowerContent.includes('not working')) {
            signals.push({ type: 'RISK', confidence: 0.75, value: 'Potential churn risk' });
        }

        // Expansion signals
        if (lowerContent.includes('more users') || lowerContent.includes('expand') || lowerContent.includes('additional')) {
            signals.push({ type: 'EXPANSION', confidence: 0.9, value: 'Expansion opportunity' });
        }

        return signals;
    }
}
