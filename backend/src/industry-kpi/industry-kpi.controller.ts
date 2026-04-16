import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IndustryKpiService, IndustryDashboard } from './industry-kpi.service';
import { IndustryType, KpiDefinition } from './industry-kpi.config';

@ApiTags('industry-kpi')
@Controller('industry-kpi')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class IndustryKpiController {
    constructor(private readonly industryKpiService: IndustryKpiService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get industry-specific KPI dashboard' })
    @ApiResponse({ status: 200, description: 'Industry dashboard with KPIs and alerts' })
    async getDashboard(@Request() req: any): Promise<IndustryDashboard> {
        return this.industryKpiService.getIndustryDashboard(req.user.branchId);
    }

    @Get('available/:industryType')
    @ApiOperation({ summary: 'Get available KPIs for an industry' })
    @ApiResponse({ status: 200, description: 'List of available KPIs' })
    async getAvailableKpis(@Param('industryType') industryType: IndustryType): Promise<KpiDefinition[]> {
        return this.industryKpiService.getAvailableKpis(industryType);
    }
}
