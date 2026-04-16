import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Req,
} from '@nestjs/common';
import { LeadIntelligenceService } from './lead-intelligence.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/leads')
@UseGuards(InternalPermissionGuard)
export class LeadIntelligenceController {
    constructor(private readonly leadService: LeadIntelligenceService) { }

    // =========================================
    // HOT LEADS
    // =========================================

    @Get('hot')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async getHotLeads() {
        return this.leadService.getHotLeads();
    }

    @Get('follow-up')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async getFollowUpLeads() {
        return this.leadService.getFollowUpLeads();
    }

    // =========================================
    // STAKEHOLDERS
    // =========================================

    @Get(':id/stakeholders')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async getStakeholders(@Param('id') id: string) {
        return this.leadService.getStakeholders(id);
    }

    @Post(':id/stakeholders')
    @RequirePermissions(PERMISSIONS.LEADS_MANAGE)
    async addStakeholder(
        @Param('id') id: string,
        @Body() body: {
            name: string;
            role: string;
            email?: string;
            phone?: string;
            decisionPower?: string;
            linkedIn?: string;
            notes?: string;
        },
        @Req() req: any,
    ) {
        return this.leadService.addStakeholder(id, body, req.user?.sub);
    }

    // =========================================
    // SIGNALS
    // =========================================

    @Get(':id/signals')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async getSignals(@Param('id') id: string) {
        return this.leadService.getSignals(id);
    }

    @Post(':id/signals')
    @RequirePermissions(PERMISSIONS.LEADS_MANAGE)
    async trackSignal(
        @Param('id') id: string,
        @Body() body: {
            signalType: string;
            signalValue?: string;
            metadata?: Record<string, any>;
        },
    ) {
        return this.leadService.trackSignal(id, body.signalType, body.signalValue, body.metadata);
    }

    // =========================================
    // SCORING
    // =========================================

    @Post(':id/recalculate')
    @RequirePermissions(PERMISSIONS.LEADS_MANAGE)
    async recalculateScore(@Param('id') id: string) {
        return this.leadService.updateLeadScore(id);
    }

    // =========================================
    // ANALYTICS
    // =========================================

    @Get('funnel')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getFunnel() {
        return this.leadService.getLeadFunnel();
    }

    @Get('industries')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getIndustryBreakdown() {
        return this.leadService.getIndustryBreakdown();
    }
}
