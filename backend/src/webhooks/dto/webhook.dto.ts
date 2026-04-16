import { IsString, IsUrl, IsArray, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum WebhookEventType {
    // Production Events
    BATCH_STARTED = 'batch.started',
    BATCH_COMPLETED = 'batch.completed',
    BATCH_QUALITY_ISSUE = 'batch.quality_issue',

    // Machine Events
    MACHINE_STATUS_CHANGED = 'machine.status_changed',
    MACHINE_ALERT = 'machine.alert',

    // Order Events
    ORDER_CREATED = 'order.created',
    ORDER_DISPATCHED = 'order.dispatched',
    ORDER_DELAYED = 'order.delayed',

    // KPI Events
    KPI_THRESHOLD_BREACH = 'kpi.threshold_breach',
    DAILY_REPORT_READY = 'kpi.daily_report_ready',

    // Quality Events
    QC_FAILED = 'qc.failed',
    QC_PASSED = 'qc.passed',

    // Financial Events
    VARIANCE_DETECTED = 'variance.detected',

    // System Events
    USER_CREATED = 'user.created',
    USER_PERMISSION_CHANGED = 'user.permission_changed',
}

export class CreateWebhookDto {
    @ApiProperty({ description: 'Webhook endpoint URL' })
    @IsUrl()
    url: string;

    @ApiProperty({ description: 'Events to subscribe to', enum: WebhookEventType, isArray: true })
    @IsArray()
    @IsEnum(WebhookEventType, { each: true })
    events: WebhookEventType[];

    @ApiPropertyOptional({ description: 'Optional secret for signature verification' })
    @IsString()
    @IsOptional()
    secret?: string;

    @ApiPropertyOptional({ description: 'Description of this webhook' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ description: 'Whether webhook is active', default: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean = true;
}

export class WebhookResponseDto {
    id: string;
    branchId: string;
    url: string;
    events: WebhookEventType[];
    description?: string;
    isActive: boolean;
    lastTriggeredAt?: Date;
    successCount: number;
    failureCount: number;
    createdAt: Date;
}

export interface WebhookPayload {
    id: string;
    event: WebhookEventType;
    timestamp: Date;
    branchId: string;
    data: Record<string, any>;
}

export interface WebhookDeliveryResult {
    webhookId: string;
    success: boolean;
    statusCode?: number;
    responseTime?: number;
    error?: string;
    attempt: number;
}
