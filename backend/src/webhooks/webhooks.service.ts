import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
import {
    CreateWebhookDto,
    WebhookResponseDto,
    WebhookEventType,
    WebhookPayload,
    WebhookDeliveryResult,
} from './dto/webhook.dto';

@Injectable()
export class WebhooksService {
    private readonly logger = new Logger(WebhooksService.name);
    private readonly MAX_RETRIES = 3;
    private readonly RETRY_DELAYS = [1000, 5000, 30000]; // 1s, 5s, 30s

    constructor(private prisma: PrismaService) { }

    /**
     * Create a new webhook subscription
     */
    async create(branchId: string, dto: CreateWebhookDto): Promise<WebhookResponseDto> {
        const webhook = await this.prisma.webhook.create({
            data: {
                branchId,
                url: dto.url,
                events: dto.events,
                secret: dto.secret,
                description: dto.description,
                isActive: dto.isActive ?? true,
                successCount: 0,
                failureCount: 0,
            },
        });

        return this.mapToResponse(webhook);
    }

    /**
     * Get all webhooks for a branch
     */
    async findAll(branchId: string): Promise<WebhookResponseDto[]> {
        const webhooks = await this.prisma.webhook.findMany({
            where: { branchId },
            orderBy: { createdAt: 'desc' },
        });

        return webhooks.map(w => this.mapToResponse(w));
    }

    /**
     * Get a webhook by ID
     */
    async findOne(branchId: string, id: string): Promise<WebhookResponseDto> {
        const webhook = await this.prisma.webhook.findFirst({
            where: { id, branchId },
        });

        if (!webhook) {
            throw new NotFoundException('Webhook not found');
        }

        return this.mapToResponse(webhook);
    }

    /**
     * Update a webhook
     */
    async update(branchId: string, id: string, dto: Partial<CreateWebhookDto>): Promise<WebhookResponseDto> {
        const webhook = await this.prisma.webhook.findFirst({
            where: { id, branchId },
        });

        if (!webhook) {
            throw new NotFoundException('Webhook not found');
        }

        const updated = await this.prisma.webhook.update({
            where: { id },
            data: {
                url: dto.url,
                events: dto.events,
                secret: dto.secret,
                description: dto.description,
                isActive: dto.isActive,
            },
        });

        return this.mapToResponse(updated);
    }

    /**
     * Delete a webhook
     */
    async delete(branchId: string, id: string): Promise<void> {
        const webhook = await this.prisma.webhook.findFirst({
            where: { id, branchId },
        });

        if (!webhook) {
            throw new NotFoundException('Webhook not found');
        }

        await this.prisma.webhook.delete({ where: { id } });
    }

    /**
     * Trigger webhook delivery for an event
     */
    async trigger(branchId: string, event: WebhookEventType, data: Record<string, any>): Promise<void> {
        const webhooks = await this.prisma.webhook.findMany({
            where: {
                branchId,
                isActive: true,
                events: { has: event },
            },
        });

        const payload: WebhookPayload = {
            id: crypto.randomUUID(),
            event,
            timestamp: new Date(),
            branchId,
            data,
        };

        // Deliver to all matching webhooks
        for (const webhook of webhooks) {
            this.deliverWithRetry(webhook, payload);
        }
    }

    /**
     * Deliver webhook with exponential backoff retry
     */
    private async deliverWithRetry(webhook: any, payload: WebhookPayload): Promise<void> {
        for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
            const result = await this.deliver(webhook, payload, attempt);

            if (result.success) {
                await this.prisma.webhook.update({
                    where: { id: webhook.id },
                    data: {
                        successCount: { increment: 1 },
                        lastTriggeredAt: new Date(),
                    },
                });
                return;
            }

            // Wait before retry
            if (attempt < this.MAX_RETRIES) {
                await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAYS[attempt - 1]));
            }
        }

        // All retries failed
        await this.prisma.webhook.update({
            where: { id: webhook.id },
            data: {
                failureCount: { increment: 1 },
                lastTriggeredAt: new Date(),
            },
        });

        this.logger.warn(`Webhook ${webhook.id} failed after ${this.MAX_RETRIES} attempts`);
    }

    /**
     * Deliver a single webhook request
     */
    private async deliver(webhook: any, payload: WebhookPayload, attempt: number): Promise<WebhookDeliveryResult> {
        const startTime = Date.now();
        const payloadString = JSON.stringify(payload);

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'X-Webhook-ID': payload.id,
            'X-Webhook-Event': payload.event,
            'X-Webhook-Timestamp': payload.timestamp.toISOString(),
        };

        // Add signature if secret is configured
        if (webhook.secret) {
            const signature = crypto
                .createHmac('sha256', webhook.secret)
                .update(payloadString)
                .digest('hex');
            headers['X-Webhook-Signature'] = `sha256=${signature}`;
        }

        try {
            const response = await fetch(webhook.url, {
                method: 'POST',
                headers,
                body: payloadString,
                signal: AbortSignal.timeout(10000), // 10s timeout
            });

            const responseTime = Date.now() - startTime;

            return {
                webhookId: webhook.id,
                success: response.ok,
                statusCode: response.status,
                responseTime,
                attempt,
            };
        } catch (error: any) {
            return {
                webhookId: webhook.id,
                success: false,
                error: error.message,
                attempt,
            };
        }
    }

    private mapToResponse(webhook: any): WebhookResponseDto {
        return {
            id: webhook.id,
            branchId: webhook.branchId,
            url: webhook.url,
            events: webhook.events as WebhookEventType[],
            description: webhook.description,
            isActive: webhook.isActive,
            lastTriggeredAt: webhook.lastTriggeredAt,
            successCount: webhook.successCount,
            failureCount: webhook.failureCount,
            createdAt: webhook.createdAt,
        };
    }
}
