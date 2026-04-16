import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MaterialService } from './material.service';
import { CreateMaterialDto, UpdateMaterialDto, StockAdjustmentDto } from './dto/material.dto';

@ApiTags('Materials')
@Controller('materials')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MaterialController {
    constructor(private materialService: MaterialService) { }

    @Get()
    @ApiOperation({ summary: 'List materials' })
    async findAll(@Request() req: any, @Query('category') category?: string) {
        return this.materialService.findAll(req.user.branchId, category);
    }

    @Get('low-stock')
    @ApiOperation({ summary: 'Get materials below reorder point' })
    async getLowStock(@Request() req: any) {
        return this.materialService.getLowStock(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get material with history' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.materialService.findOne(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create material' })
    async create(@Request() req: any, @Body() dto: CreateMaterialDto) {
        return this.materialService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update material' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateMaterialDto) {
        return this.materialService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/adjust')
    @ApiOperation({ summary: 'Adjust stock (in/out/adjustment)' })
    async adjustStock(@Request() req: any, @Param('id') id: string, @Body() dto: StockAdjustmentDto) {
        return this.materialService.adjustStock(req.user.branchId, id, dto, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Deactivate material' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.materialService.delete(req.user.branchId, id, req.user.sub);
    }
}
