import { Module, DynamicModule } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { ProspectingProcessor } from './processors/prospecting.processor';
import { OutreachProcessor } from './processors/outreach.processor';
import { MeetingProcessor } from './processors/meeting.processor';
import { SignalProcessor } from './processors/signal.processor';
import { RetentionProcessor } from './processors/retention.processor';
import { SafetyFilterService } from './safety/safety-filter.service';
import { QuotaService } from './quota/quota.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonModule } from '../common/common.module';
import { AI_QUEUES } from './ai.constants';

/**
 * AiModule - AI Revenue Engine
 * 
 * Queue-based AI system for:
 * - Prospect discovery & scoring
 * - Outreach sequence automation
 * - Meeting scheduling
 * - Deal signal detection
 * - Churn prevention
 * 
 * All AI workloads run async via BullMQ queues.
 * Never execute LLM calls inline in production APIs.
 */

// Re-export for backward compatibility
export { AI_QUEUES } from './ai.constants';

@Module({})
export class AiModule {
    static forRoot(): DynamicModule {
        const redisUrl = process.env.REDIS_URL;

        // Base module without Redis/BullMQ
        if (!redisUrl) {
            console.log('[AiModule] No REDIS_URL configured, running without queue support');
            return {
                module: AiModule,
                imports: [PrismaModule, CommonModule],
                controllers: [AiController],
                providers: [
                    AiService,
                    SafetyFilterService,
                    QuotaService,
                ],
                exports: [AiService, SafetyFilterService, QuotaService],
            };
        }

        // Full module with BullMQ queues
        console.log('[AiModule] Redis configured, enabling AI queue processors');
        return {
            module: AiModule,
            imports: [
                PrismaModule,
                CommonModule,
                BullModule.registerQueue(
                    { name: AI_QUEUES.PROSPECTING },
                    { name: AI_QUEUES.OUTREACH },
                    { name: AI_QUEUES.MEETING },
                    { name: AI_QUEUES.SIGNALS },
                    { name: AI_QUEUES.RETENTION },
                ),
            ],
            controllers: [AiController],
            providers: [
                AiService,
                SafetyFilterService,
                QuotaService,
                ProspectingProcessor,
                OutreachProcessor,
                MeetingProcessor,
                SignalProcessor,
                RetentionProcessor,
            ],
            exports: [AiService, SafetyFilterService, QuotaService],
        };
    }
}
