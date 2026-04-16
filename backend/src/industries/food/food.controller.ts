import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { FoodService } from './food.service';

@ApiTags('Industry - Food')
@Controller('industry/food')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FoodController {
    constructor(private readonly foodService: FoodService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get food processing dashboard' })
    async getDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        return this.foodService.getDashboard(branchId);
    }

    @Get('stages')
    @ApiOperation({ summary: 'Get food production stages' })
    getStages() {
        return { stages: this.foodService.getProductionStages() };
    }

    @Get('qc-parameters')
    @ApiOperation({ summary: 'Get food QC parameters' })
    getQcParameters() {
        return { parameters: this.foodService.getQcParameters() };
    }

    @Get('kpis')
    @ApiOperation({ summary: 'Get food KPIs' })
    async getKpis(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();
        return this.foodService.getKpis(branchId, start, end);
    }
}
