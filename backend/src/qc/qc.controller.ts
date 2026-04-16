import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { QcService } from './qc.service';
import { CreateQcTestDto, UpdateQcTestDto, CreateQcResultDto } from './dto/qc.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('qc')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('qc')
export class QcController {
    constructor(private qcService: QcService) { }

    // ============ TESTS ============

    @Get('tests')
    @ApiOperation({ summary: 'List all QC test definitions' })
    async findAllTests(@Request() req: any) {
        return this.qcService.findAllTests(req.user.branchId);
    }

    @Post('tests')
    @ApiOperation({ summary: 'Create new QC test definition' })
    async createTest(@Request() req: any, @Body() dto: CreateQcTestDto) {
        return this.qcService.createTest(req.user.branchId, dto);
    }

    @Put('tests/:id')
    @ApiOperation({ summary: 'Update QC test definition' })
    async updateTest(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateQcTestDto) {
        return this.qcService.updateTest(req.user.branchId, id, dto);
    }

    // ============ RESULTS ============

    @Get('results')
    @ApiOperation({ summary: 'List QC results' })
    @ApiQuery({ name: 'batchId', required: false })
    @ApiQuery({ name: 'status', required: false })
    async findAllResults(
        @Request() req: any,
        @Query('batchId') batchId?: string,
        @Query('status') status?: string,
    ) {
        return this.qcService.findAllResults(req.user.branchId, { batchId, status });
    }

    @Post('results')
    @ApiOperation({ summary: 'Record new QC result' })
    async createResult(@Request() req: any, @Body() dto: CreateQcResultDto) {
        return this.qcService.createResult(req.user.branchId, dto);
    }

    // ============ STATS ============

    @Get('stats')
    @ApiOperation({ summary: 'Get QC dashboard statistics' })
    async getStats(@Request() req: any) {
        return this.qcService.getDashboardStats(req.user.branchId);
    }
}
