import { Controller, Get, Post, Query, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BenchmarksService } from './benchmarks.service';
import {
    BenchmarkQueryDto,
    BenchmarkResultDto,
    MultiBenchmarkQueryDto,
    BenchmarkSummaryDto,
} from './dto/benchmark.dto';

@ApiTags('benchmarks')
@Controller('benchmarks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BenchmarksController {
    constructor(private readonly benchmarksService: BenchmarksService) { }

    @Get()
    @ApiOperation({ summary: 'Get benchmark for a single metric' })
    @ApiResponse({ status: 200, type: BenchmarkResultDto })
    async getBenchmark(
        @Request() req: any,
        @Query() query: BenchmarkQueryDto,
    ): Promise<BenchmarkResultDto> {
        return this.benchmarksService.getBenchmark(req.user.branchId, query);
    }

    @Post('multi')
    @ApiOperation({ summary: 'Get benchmarks for multiple metrics' })
    @ApiResponse({ status: 200, type: BenchmarkSummaryDto })
    async getMultiBenchmark(
        @Request() req: any,
        @Body() query: MultiBenchmarkQueryDto,
    ): Promise<BenchmarkSummaryDto> {
        return this.benchmarksService.getMultiBenchmark(req.user.branchId, query);
    }
}
