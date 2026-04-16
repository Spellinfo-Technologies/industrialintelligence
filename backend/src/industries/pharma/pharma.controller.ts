import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { PharmaService } from './pharma.service';

@ApiTags('Industry - Pharma')
@Controller('industry/pharma')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PharmaController {
    constructor(private readonly pharmaService: PharmaService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get pharma industry dashboard' })
    async getDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        return this.pharmaService.getDashboard(branchId);
    }

    @Get('stages')
    @ApiOperation({ summary: 'Get pharma production stages' })
    getStages() {
        return { stages: this.pharmaService.getProductionStages() };
    }

    @Get('qc-parameters')
    @ApiOperation({ summary: 'Get pharma QC parameters' })
    getQcParameters() {
        return { parameters: this.pharmaService.getQcParameters() };
    }

    @Get('compliance')
    @ApiOperation({ summary: 'Get compliance requirements' })
    getCompliance() {
        return { requirements: this.pharmaService.getComplianceRequirements() };
    }

    @Get('kpis')
    @ApiOperation({ summary: 'Get pharma KPIs' })
    async getKpis(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();
        return this.pharmaService.getKpis(branchId, start, end);
    }
}
