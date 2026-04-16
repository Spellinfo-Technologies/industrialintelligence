import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OeeService, LogProductionDto, StartDowntimeDto, EndDowntimeDto } from './oee.service';
import { IsString, IsNumber, IsOptional, IsIn, Min } from 'class-validator';

// =========================================
// DTOs with Validation
// =========================================

class LogProductionEventDto {
    @IsString()
    machineId: string;

    @IsIn(['PRODUCTION', 'WASTE', 'REWORK', 'QUALITY_CHECK'])
    eventType: 'PRODUCTION' | 'WASTE' | 'REWORK' | 'QUALITY_CHECK';

    @IsNumber()
    @Min(0)
    quantity: number;

    @IsOptional()
    @IsString()
    unit?: string;

    @IsOptional()
    @IsNumber()
    speed?: number;

    @IsOptional()
    @IsString()
    shift?: string;

    @IsOptional()
    @IsString()
    operatorId?: string;

    @IsOptional()
    @IsString()
    batchId?: string;
}

class StartDowntimeEventDto {
    @IsString()
    machineId: string;

    @IsIn(['PLANNED', 'UNPLANNED', 'BREAKDOWN', 'CHANGEOVER', 'MAINTENANCE', 'SETUP'])
    category: 'PLANNED' | 'UNPLANNED' | 'BREAKDOWN' | 'CHANGEOVER' | 'MAINTENANCE' | 'SETUP';

    @IsOptional()
    @IsString()
    reason?: string;

    @IsOptional()
    @IsString()
    shift?: string;

    @IsOptional()
    @IsString()
    operatorId?: string;

    @IsOptional()
    @IsString()
    notes?: string;
}

class EndDowntimeEventDto {
    @IsString()
    downtimeId: string;

    @IsOptional()
    @IsString()
    notes?: string;
}

/**
 * OEE Controller - Real-Time Manufacturing Intelligence
 * 
 * What factory owners care about:
 * - "Why is my machine slow?"
 * - "Why am I wasting reels?"
 * - "Why is my profit bleeding?"
 * - "Who messed up the night shift?"
 * 
 * This answers all of that. With math. Math customers pay for.
 */
@ApiTags('OEE - Overall Equipment Effectiveness')
@Controller('oee')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OeeController {
    constructor(private readonly oeeService: OeeService) { }

    // =========================================
    // PRODUCTION EVENTS
    // =========================================

    @Post('events/production')
    @Throttle({ default: { limit: 200, ttl: 60000 } }) // High frequency from shopfloor
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Log production output (good, waste, rework)' })
    async logProduction(@Request() req: any, @Body() dto: LogProductionEventDto) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.logProductionEvent(branchId, dto);
    }

    // =========================================
    // DOWNTIME TRACKING
    // =========================================

    @Post('events/downtime/start')
    @Throttle({ default: { limit: 60, ttl: 60000 } })
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Start downtime event (machine stopped)' })
    async startDowntime(@Request() req: any, @Body() dto: StartDowntimeEventDto) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.startDowntime(branchId, dto);
    }

    @Post('events/downtime/end')
    @Throttle({ default: { limit: 60, ttl: 60000 } })
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'End downtime event (machine resumed)' })
    async endDowntime(@Request() req: any, @Body() dto: EndDowntimeEventDto) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.endDowntime(branchId, dto);
    }

    // =========================================
    // LIVE OEE DASHBOARD
    // =========================================

    @Get('live')
    @Throttle({ default: { limit: 60, ttl: 60000 } })
    @ApiOperation({ summary: 'Real-time OEE for all machines in branch' })
    async getLiveDashboard(@Request() req: any) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.getLiveOEEDashboard(branchId);
    }

    @Get('machine/:id')
    @Throttle({ default: { limit: 60, ttl: 60000 } })
    @ApiOperation({ summary: 'Real-time OEE for specific machine' })
    async getMachineOEE(@Request() req: any, @Param('id') machineId: string) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        const oee = await this.oeeService.calculateLiveOEE(branchId, machineId);
        return {
            machineId,
            timestamp: new Date(),
            ...oee,
        };
    }

    // =========================================
    // HISTORICAL ANALYSIS
    // =========================================

    @Get('history')
    @Throttle({ default: { limit: 30, ttl: 60000 } })
    @ApiOperation({ summary: 'Historical OEE trends (default: last 7 days)' })
    async getHistory(
        @Request() req: any,
        @Query('machineId') machineId?: string,
        @Query('days') days?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.getOEEHistory(branchId, machineId, parseInt(days || '7', 10));
    }

    // =========================================
    // DOWNTIME ANALYSIS (PARETO)
    // =========================================

    @Get('downtime/analysis')
    @Throttle({ default: { limit: 30, ttl: 60000 } })
    @ApiOperation({ summary: 'Downtime Pareto analysis - top reasons for losses' })
    async getDowntimeAnalysis(
        @Request() req: any,
        @Query('machineId') machineId?: string,
        @Query('days') days?: string,
    ) {
        const branchId = req.user?.branchId;
        if (!branchId) return { error: 'Branch context required' };

        return this.oeeService.getDowntimeAnalysis(branchId, machineId, parseInt(days || '7', 10));
    }
}
