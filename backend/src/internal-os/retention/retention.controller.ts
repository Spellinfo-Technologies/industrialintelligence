import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { RetentionService } from './retention.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/retention')
@UseGuards(InternalPermissionGuard)
export class RetentionController {
    constructor(private readonly retentionService: RetentionService) { }

    @Get('dashboard')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getHealthDashboard() {
        return this.retentionService.getHealthDashboard();
    }

    @Get('health/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async calculateHealthScore(@Param('crmCompanyId') crmCompanyId: string) {
        return this.retentionService.calculateHealthScore(crmCompanyId);
    }

    @Get('qbr/due')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getQBRDue() {
        return this.retentionService.getQBRDue();
    }

    @Post('qbr/schedule')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async scheduleQBR(
        @Body() body: {
            crmCompanyId: string;
            scheduledDate: string;
            attendees: string[];
        },
        @Req() req: any,
    ) {
        return this.retentionService.scheduleQBR(
            body.crmCompanyId,
            new Date(body.scheduledDate),
            body.attendees,
            req.user.sub,
        );
    }
}
