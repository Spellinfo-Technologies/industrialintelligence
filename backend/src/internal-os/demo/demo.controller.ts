import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { DemoService } from './demo.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/demos')
@UseGuards(InternalPermissionGuard)
export class DemoController {
    constructor(private readonly demoService: DemoService) { }

    // =========================================
    // NDA
    // =========================================

    @Post('nda')
    @RequirePermissions(PERMISSIONS.CRM_CREATE)
    async createNDA(
        @Body() body: {
            crmCompanyId: string;
            signedBy: string;
            signerEmail: string;
            signerTitle?: string;
            expiresInDays?: number;
        },
        @Req() req: any,
    ) {
        return this.demoService.createNDA(body, req.user.sub);
    }

    @Patch('nda/:id/sign')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async signNDA(
        @Param('id') id: string,
        @Body('documentUrl') documentUrl: string,
        @Req() req: any,
    ) {
        return this.demoService.signNDA(id, documentUrl, req.ip);
    }

    @Get('nda/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getNDAStatus(@Param('crmCompanyId') crmCompanyId: string) {
        return this.demoService.getNDAStatus(crmCompanyId);
    }

    // =========================================
    // DEMO BOOKING
    // =========================================

    @Get('upcoming')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getUpcomingDemos(@Query('conductedById') conductedById?: string) {
        return this.demoService.getUpcomingDemos(conductedById);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.CRM_CREATE)
    async bookDemo(
        @Body() body: {
            crmCompanyId: string;
            websiteLeadId?: string;
            scheduledAt: string;
            duration?: number;
            demoType?: string;
            conductedById?: string;
            meetingUrl?: string;
            industryFocus?: string;
            attendees?: Array<{ name: string; role: string }>;
            notes?: string;
        },
        @Req() req: any,
    ) {
        return this.demoService.bookDemo(
            { ...body, scheduledAt: new Date(body.scheduledAt) },
            req.user.sub,
        );
    }

    @Patch(':id/complete')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async completeDemo(
        @Param('id') id: string,
        @Body('outcome') outcome: string,
        @Body('notes') notes: string,
        @Req() req: any,
    ) {
        return this.demoService.completeDemo(id, outcome, notes, req.user.sub);
    }

    @Patch(':id/reschedule')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async rescheduleDemo(
        @Param('id') id: string,
        @Body('scheduledAt') scheduledAt: string,
        @Body('reason') reason: string,
        @Req() req: any,
    ) {
        return this.demoService.rescheduleDemo(
            id,
            new Date(scheduledAt),
            reason,
            req.user.sub,
        );
    }

    @Get('company/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getDemosByCompany(@Param('crmCompanyId') crmCompanyId: string) {
        return this.demoService.getDemosByCompany(crmCompanyId);
    }

    // =========================================
    // METRICS
    // =========================================

    @Get('metrics')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getMetrics(
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.demoService.getDemoMetrics(new Date(startDate), new Date(endDate));
    }
}
