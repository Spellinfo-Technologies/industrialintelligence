import {
    Controller,
    Get,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { LabelsService } from './labels.service';

/**
 * LabelsController - API endpoints for Labels & Stickers Industry
 * 
 * Base path: /api/industry/labels
 */
@ApiTags('Industry - Labels')
@Controller('industry/labels')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LabelsController {
    constructor(private readonly labelsService: LabelsService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get labels industry dashboard' })
    async getDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) {
            return { error: 'Branch context required' };
        }
        return this.labelsService.getDashboard(branchId);
    }

    @Get('stages')
    @ApiOperation({ summary: 'Get labels production stages' })
    getStages() {
        return { stages: this.labelsService.getProductionStages() };
    }

    @Get('qc-parameters')
    @ApiOperation({ summary: 'Get labels QC parameters' })
    getQcParameters() {
        return { parameters: this.labelsService.getQcParameters() };
    }

    @Get('kpis')
    @ApiOperation({ summary: 'Get labels-specific KPIs' })
    async getKpis(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) {
            return { error: 'Branch context required' };
        }
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();
        return this.labelsService.getKpis(branchId, start, end);
    }
}
