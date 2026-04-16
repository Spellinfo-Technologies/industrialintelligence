import { Controller, Get, Post, Body, Query, Res, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiProduces } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReportsService } from './reports.service';
import { GenerateReportDto, ReportMetadataDto, ReportFormat } from './dto/report.dto';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) { }

    @Post('generate')
    @ApiOperation({ summary: 'Generate a report (PDF or JSON)' })
    @ApiProduces('application/pdf', 'application/json')
    async generateReport(
        @Request() req: any,
        @Body() dto: GenerateReportDto,
        @Res() res: any,
    ): Promise<void> {
        const result = await this.reportsService.generateReport(req.user.branchId, dto);

        if (dto.format === ReportFormat.JSON || !dto.format) {
            res.json(result);
            return;
        }

        // PDF response
        const buffer = result as Buffer;
        const fileName = `report_${dto.type}_${Date.now()}.pdf`;

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${fileName}"`,
            'Content-Length': buffer.length,
        });

        res.end(buffer);
    }

    @Get()
    @ApiOperation({ summary: 'List previously generated reports' })
    @ApiResponse({ status: 200, type: [ReportMetadataDto] })
    async listReports(
        @Request() req: any,
    ): Promise<ReportMetadataDto[]> {
        return this.reportsService.listReports(req.user.branchId);
    }
}
