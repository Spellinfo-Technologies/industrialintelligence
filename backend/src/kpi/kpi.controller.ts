import { Controller, Get, Post, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { KpiService } from './kpi.service';

@ApiTags('KPI')
@Controller('kpi')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class KpiController {
    constructor(private kpiService: KpiService) { }

    @Get('snapshots')
    @ApiOperation({ summary: 'Get KPI snapshots for a date range' })
    @ApiQuery({ name: 'days', required: false, description: 'Number of days to look back (default: 30)' })
    @ApiResponse({ status: 200, description: 'Daily KPI snapshots' })
    async getSnapshots(
        @Query('days') days: string,
        @Request() req: any
    ) {
        const branchId = req.user.branchId;
        const numDays = parseInt(days) || 30;
        return this.kpiService.getRecentSnapshots(branchId, numDays);
    }

    @Get('comparison')
    @ApiOperation({ summary: 'Get KPI comparison (today vs yesterday vs last week)' })
    @ApiResponse({ status: 200, description: 'KPI comparison with trends' })
    async getComparison(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.kpiService.getKpiComparison(branchId);
    }

    @Post('snapshot')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Manually create today\'s KPI snapshot (admin/manager only)' })
    @ApiResponse({ status: 201, description: 'KPI snapshot created' })
    async createSnapshot(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.kpiService.createDailySnapshot(branchId);
    }
}
