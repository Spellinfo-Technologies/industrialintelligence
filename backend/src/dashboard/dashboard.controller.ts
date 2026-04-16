import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import {
    DashboardSummaryDto,
    ProductionStatsDto,
    MachineStatusDto,
    AlertDto,
    OrderDto
} from './dto/dashboard.dto';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
    constructor(private dashboardService: DashboardService) { }

    /**
     * Get complete dashboard summary
     * All data is automatically filtered by the user's branchId from JWT
     */
    @Get('summary')
    @ApiOperation({ summary: 'Get complete dashboard summary for the current branch' })
    @ApiResponse({ status: 200, type: DashboardSummaryDto })
    async getDashboardSummary(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.dashboardService.getDashboardSummary(branchId);
    }

    /**
     * Get production stats for today
     */
    @Get('stats')
    @ApiOperation({ summary: 'Get production statistics for today' })
    @ApiResponse({ status: 200, type: ProductionStatsDto })
    async getProductionStats(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.dashboardService.getProductionStats(branchId);
    }

    /**
     * Get machine status
     */
    @Get('machines')
    @ApiOperation({ summary: 'Get machine status for the current branch' })
    @ApiResponse({ status: 200, type: [MachineStatusDto] })
    async getMachines(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.dashboardService.getMachines(branchId);
    }

    /**
     * Get active alerts
     */
    @Get('alerts')
    @ApiOperation({ summary: 'Get active alerts for the current branch' })
    @ApiResponse({ status: 200, type: [AlertDto] })
    async getAlerts(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.dashboardService.getAlerts(branchId);
    }

    /**
     * Get urgent orders
     */
    @Get('orders')
    @ApiOperation({ summary: 'Get urgent orders for the current branch' })
    @ApiResponse({ status: 200, type: [OrderDto] })
    async getUrgentOrders(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.dashboardService.getUrgentOrders(branchId);
    }
}
