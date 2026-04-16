import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EnergyService } from './energy.service';
import {
    CreateEnergyReadingDto,
    EnergyReadingResponseDto,
    EnergySummaryDto,
    EnergyQueryDto,
} from './dto/energy.dto';

@ApiTags('energy')
@Controller('energy')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EnergyController {
    constructor(private readonly energyService: EnergyService) { }

    @Post()
    @ApiOperation({ summary: 'Record energy consumption reading' })
    @ApiResponse({ status: 201, type: EnergyReadingResponseDto })
    async createReading(
        @Request() req: any,
        @Body() dto: CreateEnergyReadingDto,
    ): Promise<EnergyReadingResponseDto> {
        return this.energyService.createReading(req.user.branchId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get energy readings with filters' })
    @ApiResponse({ status: 200, type: [EnergyReadingResponseDto] })
    async getReadings(
        @Request() req: any,
        @Query() query: EnergyQueryDto,
    ): Promise<EnergyReadingResponseDto[]> {
        return this.energyService.getReadings(req.user.branchId, query);
    }

    @Get('summary')
    @ApiOperation({ summary: 'Get energy consumption summary' })
    @ApiResponse({ status: 200, type: EnergySummaryDto })
    async getSummary(
        @Request() req: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ): Promise<EnergySummaryDto> {
        return this.energyService.getSummary(req.user.branchId, startDate, endDate);
    }
}
