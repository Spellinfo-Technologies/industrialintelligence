import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { BatchService } from './batch.service';
import { CreateBatchDto, UpdateBatchDto, ProductionEntryDto, BatchQueryDto } from './dto/batch.dto';

@ApiTags('Production Batches')
@Controller('batches')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BatchController {
    constructor(private batchService: BatchService) { }

    @Get()
    @ApiOperation({ summary: 'List batches with optional filters' })
    @ApiResponse({ status: 200, description: 'List of production batches' })
    async findAll(@Request() req: any, @Query() query: BatchQueryDto) {
        return this.batchService.findAll(req.user.branchId, query);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get batch statistics' })
    async getStats(@Request() req: any) {
        return this.batchService.getStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get single batch' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.batchService.findOne(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create new batch' })
    @ApiResponse({ status: 201, description: 'Batch created' })
    async create(@Request() req: any, @Body() dto: CreateBatchDto) {
        return this.batchService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update batch' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateBatchDto) {
        return this.batchService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/start')
    @ApiOperation({ summary: 'Start batch production' })
    async start(@Request() req: any, @Param('id') id: string) {
        return this.batchService.start(req.user.branchId, id, req.user.sub);
    }

    @Post(':id/pause')
    @ApiOperation({ summary: 'Pause batch production' })
    async pause(@Request() req: any, @Param('id') id: string) {
        return this.batchService.pause(req.user.branchId, id, req.user.sub);
    }

    @Post(':id/complete')
    @ApiOperation({ summary: 'Complete batch production' })
    async complete(@Request() req: any, @Param('id') id: string) {
        return this.batchService.complete(req.user.branchId, id, req.user.sub);
    }

    @Post(':id/entry')
    @ApiOperation({ summary: 'Record production entry' })
    async recordEntry(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: ProductionEntryDto
    ) {
        return this.batchService.recordEntry(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/cancel')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Cancel batch' })
    async cancel(
        @Request() req: any,
        @Param('id') id: string,
        @Body('reason') reason: string
    ) {
        return this.batchService.cancel(req.user.branchId, id, reason, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Delete scheduled batch' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.batchService.delete(req.user.branchId, id, req.user.sub);
    }
}
