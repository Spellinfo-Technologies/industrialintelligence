import {
    Controller,
    Get,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ABMService } from './abm.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/abm')
@UseGuards(InternalPermissionGuard)
export class ABMController {
    constructor(private readonly abmService: ABMService) { }

    @Get('industries')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async listIndustries() {
        return this.abmService.listIndustries();
    }

    @Get('template/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getTemplate(@Param('industry') industry: string) {
        return this.abmService.getTemplate(industry);
    }

    @Get('demo-script/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getDemoScript(@Param('industry') industry: string) {
        return this.abmService.getDemoScript(industry);
    }

    @Get('objections/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getObjectionHandling(@Param('industry') industry: string) {
        return this.abmService.getObjectionHandling(industry);
    }

    @Get('thought-leadership/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getThoughtLeadership(@Param('industry') industry: string) {
        return this.abmService.getThoughtLeadership(industry);
    }

    @Get('company-brief/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async prepareCompanyBrief(@Param('crmCompanyId') crmCompanyId: string) {
        return this.abmService.prepareCompanyBrief(crmCompanyId);
    }

    @Get('leads/by-industry')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getLeadsByIndustry() {
        return this.abmService.getLeadsByIndustry();
    }
}
