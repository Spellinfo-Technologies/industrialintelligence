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
import { ExpansionService } from './expansion.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/expansion')
@UseGuards(InternalPermissionGuard)
export class ExpansionController {
    constructor(private readonly expansionService: ExpansionService) { }

    @Get('opportunities')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getExpansionOpportunities() {
        return this.expansionService.getExpansionOpportunities();
    }

    @Get('analyze/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async analyzeExpansionSignals(@Param('crmCompanyId') crmCompanyId: string) {
        return this.expansionService.analyzeExpansionSignals(crmCompanyId);
    }

    @Post('upsell')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async logUpsellAttempt(
        @Body() body: {
            crmCompanyId: string;
            upsellType: string;
            outcome: 'SUCCESS' | 'PENDING' | 'DECLINED' | 'DEFERRED';
            notes: string;
            valueChange?: number;
        },
        @Req() req: any,
    ) {
        return this.expansionService.logUpsellAttempt(
            body.crmCompanyId,
            body.upsellType,
            body.outcome,
            body.notes,
            body.valueChange || 0,
            req.user.sub,
        );
    }
}
