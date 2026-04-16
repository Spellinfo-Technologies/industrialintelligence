import {
    Controller,
    Get,
    Post,
    Body,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService, ProspectScanRequest, OutreachStartRequest, MeetingBookRequest } from './ai.service';

/**
 * AiController - AI Revenue Engine API
 * 
 * All endpoints require authentication and respect tenant isolation.
 * Heavy operations are queued - responses contain job IDs for tracking.
 * Rate limited to prevent AI self-DDoS and abuse.
 */
@ApiTags('AI Engine')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Throttle({ default: { limit: 60, ttl: 60000 } }) // 60 AI requests per minute default
export class AiController {
    constructor(private readonly aiService: AiService) { }

    // =========================================
    // PROSPECTING
    // =========================================

    @Post('prospect/scan')
    @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 scans per minute - expensive operation
    @ApiOperation({ summary: 'Start AI prospect discovery scan' })
    async scanProspects(@Request() req: any, @Body() body: Partial<ProspectScanRequest>) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.aiService.scanProspects({
            branchId,
            industry: body.industry || 'general',
            criteria: body.criteria,
        });
    }

    @Get('prospects')
    @ApiOperation({ summary: 'List AI-discovered prospects' })
    async getProspects(@Request() req: any, @Query('status') status?: string) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.aiService.getProspects(branchId, status);
    }

    // =========================================
    // OUTREACH
    // =========================================

    @Post('outreach/start')
    @Throttle({ default: { limit: 30, ttl: 60000 } }) // 30 outreach starts per minute
    @ApiOperation({ summary: 'Start AI outreach sequence' })
    async startOutreach(@Request() req: any, @Body() body: Partial<OutreachStartRequest>) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        if (!body.prospectId) return { error: 'prospectId required' };

        return this.aiService.startOutreach({
            branchId,
            prospectId: body.prospectId,
            sequenceType: body.sequenceType || 'cold',
            channel: body.channel || 'email',
        });
    }

    @Post('outreach/pause')
    @ApiOperation({ summary: 'Pause outreach sequence' })
    async pauseOutreach(@Request() req: any, @Body() body: { prospectId: string }) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        await this.aiService.pauseOutreach(branchId, body.prospectId);
        return { success: true };
    }

    // =========================================
    // MEETINGS
    // =========================================

    @Post('meeting/book')
    @ApiOperation({ summary: 'Book meeting via AI' })
    async bookMeeting(@Request() req: any, @Body() body: Partial<MeetingBookRequest>) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        if (!body.prospectId) return { error: 'prospectId required' };

        return this.aiService.bookMeeting({
            branchId,
            prospectId: body.prospectId,
            preferredTimes: body.preferredTimes || [],
            timezone: body.timezone || 'Asia/Kolkata',
            duration: body.duration || 30,
        });
    }

    // =========================================
    // SIGNALS & RETENTION
    // =========================================

    @Get('signals')
    @ApiOperation({ summary: 'Get deal intelligence signals' })
    async getSignals(@Request() req: any, @Query('entityType') entityType?: string) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.aiService.getSignals(entityType);
    }

    @Get('retention/alerts')
    @ApiOperation({ summary: 'Get churn risk alerts' })
    async getRetentionAlerts(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.aiService.getRetentionAlerts();
    }

    // =========================================
    // ANALYTICS & USAGE
    // =========================================

    @Get('usage')
    @ApiOperation({ summary: 'Get AI usage quota' })
    async getUsage(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.aiService.getUsage(branchId);
    }

    @Get('analytics')
    @ApiOperation({ summary: 'Get AI performance analytics' })
    async getAnalytics(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();

        return this.aiService.getAnalytics(branchId, start, end);
    }
}
