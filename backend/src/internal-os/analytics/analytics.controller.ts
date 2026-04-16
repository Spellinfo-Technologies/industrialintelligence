import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/analytics')
@UseGuards(InternalPermissionGuard)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('dashboard')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getExecutiveDashboard() {
        return this.analyticsService.getExecutiveDashboard();
    }

    @Get('revenue/trend')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getRevenueTrend(@Query('months') months?: string) {
        return this.analyticsService.getRevenueTrend(
            months ? parseInt(months, 10) : 6,
        );
    }
}
