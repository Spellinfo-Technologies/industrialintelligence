import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ProductionStageService } from './stage.service';
import { CreateStageDto, UpdateStageDto, CompleteStageDto, StageType } from './dto/stage.dto';

@ApiTags('Production Stages')
@Controller('production-stages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProductionStageController {
    constructor(private stageService: ProductionStageService) { }

    @Get('batch/:batchId')
    @ApiOperation({ summary: 'Get all stages for a batch' })
    async findByBatch(@Param('batchId') batchId: string) {
        return this.stageService.findByBatch(batchId);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get stage statistics' })
    async getStats(@Request() req: any, @Query('stageType') stageType?: StageType) {
        return this.stageService.getStageStats(req.user.branchId, stageType);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get stage details' })
    async findOne(@Param('id') id: string) {
        return this.stageService.findOne(id);
    }

    @Post('batch/:batchId/initialize')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Initialize stages for a batch' })
    async initializeStages(
        @Request() req: any,
        @Param('batchId') batchId: string,
        @Body('requiredStages') requiredStages?: StageType[],
    ) {
        return this.stageService.initializeStages(batchId, req.user.branchId, requiredStages, req.user.sub);
    }

    @Post(':id/start')
    @ApiOperation({ summary: 'Start a production stage' })
    async startStage(@Request() req: any, @Param('id') id: string, @Body() dto: CreateStageDto) {
        return this.stageService.startStage(id, dto, req.user.sub);
    }

    @Post(':id/complete')
    @ApiOperation({ summary: 'Complete a production stage' })
    async completeStage(@Request() req: any, @Param('id') id: string, @Body() dto: CompleteStageDto) {
        return this.stageService.completeStage(id, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update stage data' })
    async updateStage(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateStageDto) {
        return this.stageService.updateStage(id, dto, req.user.sub);
    }

    @Post(':id/skip')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Skip a stage' })
    async skipStage(@Request() req: any, @Param('id') id: string, @Body('reason') reason: string) {
        return this.stageService.skipStage(id, reason, req.user.sub);
    }
}
