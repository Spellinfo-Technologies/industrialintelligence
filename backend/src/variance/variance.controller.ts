import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { VarianceService } from './variance.service';
import {
    CreateVarianceDto,
    VarianceResponseDto,
    VarianceSummaryDto,
    VarianceQueryDto,
} from './dto/variance.dto';
import { PaginationQueryDto, PaginatedResponse } from '../common';

@ApiTags('variance')
@Controller('variance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VarianceController {
    constructor(private readonly varianceService: VarianceService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new variance record' })
    @ApiResponse({ status: 201, type: VarianceResponseDto })
    async create(
        @Request() req: any,
        @Body() dto: CreateVarianceDto,
    ): Promise<VarianceResponseDto> {
        return this.varianceService.create(req.user.branchId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get paginated list of variances' })
    @ApiResponse({ status: 200, description: 'Paginated variance list' })
    async findAll(
        @Request() req: any,
        @Query() query: VarianceQueryDto,
        @Query() pagination: PaginationQueryDto,
    ): Promise<PaginatedResponse<VarianceResponseDto>> {
        return this.varianceService.findAll(req.user.branchId, query, pagination);
    }

    @Get('summary')
    @ApiOperation({ summary: 'Get variance summary with breakdowns' })
    @ApiResponse({ status: 200, type: VarianceSummaryDto })
    async getSummary(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ): Promise<VarianceSummaryDto> {
        return this.varianceService.getSummary(req.user.branchId, startDate, endDate);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get variance by ID' })
    @ApiResponse({ status: 200, type: VarianceResponseDto })
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ): Promise<VarianceResponseDto> {
        return this.varianceService.findOne(req.user.branchId, id);
    }
}
