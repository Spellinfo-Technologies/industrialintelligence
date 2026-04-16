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
import { CRMService } from './crm.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/crm')
@UseGuards(InternalPermissionGuard)
export class CRMController {
    constructor(private readonly crmService: CRMService) { }

    // =========================================
    // COMPANIES
    // =========================================

    @Get('companies')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async listCompanies(
        @Query('status') status?: string,
        @Query('industry') industry?: string,
        @Query('ownerId') ownerId?: string,
        @Query('search') search?: string,
    ) {
        return this.crmService.listCompanies({ status, industry, ownerId, search });
    }

    @Get('companies/:id')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getCompany(@Param('id') id: string) {
        return this.crmService.getCompany(id);
    }

    @Post('companies')
    @RequirePermissions(PERMISSIONS.CRM_CREATE)
    async createCompany(@Body() body: any, @Req() req: any) {
        return this.crmService.createCompany(body, req.user.sub);
    }

    @Patch('companies/:id')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async updateCompany(
        @Param('id') id: string,
        @Body() body: any,
        @Req() req: any,
    ) {
        return this.crmService.updateCompany(id, body, req.user.sub);
    }

    // =========================================
    // DEALS / PIPELINE
    // =========================================

    @Get('pipeline')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getPipeline(@Query('ownerId') ownerId?: string) {
        return this.crmService.getPipeline(ownerId);
    }

    @Post('deals')
    @RequirePermissions(PERMISSIONS.CRM_CREATE)
    async createDeal(@Body() body: any, @Req() req: any) {
        return this.crmService.createDeal(body, req.user.sub);
    }

    @Patch('deals/:id/stage')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async updateDealStage(
        @Param('id') id: string,
        @Body('stage') stage: string,
        @Body('lostReason') lostReason: string,
        @Req() req: any,
    ) {
        return this.crmService.updateDealStage(id, stage, req.user.sub, lostReason);
    }

    @Get('forecast')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getForecast(
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.crmService.getForecast(new Date(startDate), new Date(endDate));
    }

    // =========================================
    // LEAD CONVERSION
    // =========================================

    @Post('leads/:id/convert')
    @RequirePermissions(PERMISSIONS.LEADS_CONVERT)
    async convertLead(@Param('id') id: string, @Req() req: any) {
        return this.crmService.convertLead(id, req.user.sub);
    }

    // =========================================
    // METRICS
    // =========================================

    @Get('metrics')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getSalesMetrics(
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.crmService.getSalesMetrics(new Date(startDate), new Date(endDate));
    }
}
