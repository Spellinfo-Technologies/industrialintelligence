import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { TextilesService } from './textiles.service';

@ApiTags('Industry - Textiles')
@Controller('industry/textiles')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TextilesController {
    constructor(private readonly textilesService: TextilesService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get textiles dashboard' })
    async getDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        return this.textilesService.getDashboard(branchId);
    }

    @Get('stages')
    @ApiOperation({ summary: 'Get textiles production stages' })
    getStages() {
        return { stages: this.textilesService.getProductionStages() };
    }

    @Get('qc-parameters')
    @ApiOperation({ summary: 'Get textiles QC parameters' })
    getQcParameters() {
        return { parameters: this.textilesService.getQcParameters() };
    }

    @Get('kpis')
    @ApiOperation({ summary: 'Get textiles KPIs' })
    async getKpis(@Request() req: any, @Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();
        return this.textilesService.getKpis(branchId, start, end);
    }
}
