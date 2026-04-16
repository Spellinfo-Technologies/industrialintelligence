import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CorrugationService } from './corrugation.service';

/**
 * CorrugationController - API endpoints for Corrugated Packaging Industry
 */
@ApiTags('Industry - Corrugation')
@Controller('industry/corrugation')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CorrugationController {
    constructor(private readonly corrugationService: CorrugationService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get corrugation industry dashboard' })
    async getDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        return this.corrugationService.getDashboard(branchId);
    }

    @Get('reel-stock')
    @ApiOperation({ summary: 'Get reel stock summary' })
    async getReelStock(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        return this.corrugationService.getReelStockSummary(branchId);
    }

    @Get('kpis')
    @ApiOperation({ summary: 'Get corrugation KPIs' })
    async getKpis(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();
        return this.corrugationService.getKpis(branchId, start, end);
    }

    @Get('stages')
    @ApiOperation({ summary: 'Get production stages' })
    getStages() {
        return { stages: this.corrugationService.getProductionStages() };
    }

    @Get('qc-parameters')
    @ApiOperation({ summary: 'Get QC parameters' })
    getQcParameters() {
        return { parameters: this.corrugationService.getQcParameters() };
    }
}
