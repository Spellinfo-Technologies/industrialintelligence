import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ReelService } from './reel.service';
import { CreateReelDto, UpdateReelDto, ReelStockOutDto, ReelQueryDto } from './dto/reel.dto';

@ApiTags('Reels')
@Controller('reels')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReelController {
    constructor(private reelService: ReelService) { }

    @Get()
    @ApiOperation({ summary: 'List reels with filters' })
    async findAll(@Request() req: any, @Query() query: ReelQueryDto) {
        return this.reelService.findAll(req.user.branchId, query);
    }

    @Get('available')
    @ApiOperation({ summary: 'Get available reels for production' })
    async findAvailable(
        @Request() req: any,
        @Query('gsm') gsm?: number,
        @Query('bf') bf?: number,
        @Query('shade') shade?: string,
        @Query('reelSize') reelSize?: number,
    ) {
        return this.reelService.findAvailable(req.user.branchId, gsm, bf, shade, reelSize);
    }

    @Get('inventory')
    @ApiOperation({ summary: 'Get inventory summary by GSM/BF' })
    async getInventorySummary(@Request() req: any) {
        return this.reelService.getInventorySummary(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get reel by ID with stock history' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.reelService.findOne(req.user.branchId, id);
    }

    @Get('barcode/:reelId')
    @ApiOperation({ summary: 'Lookup reel by barcode/reel ID' })
    async findByReelId(@Request() req: any, @Param('reelId') reelId: string) {
        return this.reelService.findByReelId(req.user.branchId, reelId);
    }

    @Get(':id/history')
    @ApiOperation({ summary: 'Get stock out history for reel' })
    async getStockHistory(@Request() req: any, @Param('id') id: string) {
        return this.reelService.getStockHistory(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Register new reel' })
    async create(@Request() req: any, @Body() dto: CreateReelDto) {
        return this.reelService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update reel' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateReelDto) {
        return this.reelService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/stock-out')
    @ApiOperation({ summary: 'Record reel consumption (stock out)' })
    async stockOut(@Request() req: any, @Param('id') id: string, @Body() dto: ReelStockOutDto) {
        return this.reelService.stockOut(req.user.branchId, id, dto, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Delete/deactivate reel' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.reelService.delete(req.user.branchId, id, req.user.sub);
    }
}
