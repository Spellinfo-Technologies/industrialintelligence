import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PartService } from './part.service';
import { CreatePartDto, UpdatePartDto, PartQueryDto } from './dto/part.dto';

@ApiTags('Parts')
@Controller('parts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PartController {
    constructor(private partService: PartService) { }

    @Get()
    @ApiOperation({ summary: 'List parts with optional filters' })
    async findAll(@Request() req: any, @Query() query: PartQueryDto) {
        return this.partService.findAll(req.user.branchId, query);
    }

    @Get('categories')
    @ApiOperation({ summary: 'Get unique part categories' })
    async getCategories(@Request() req: any) {
        return this.partService.getCategories(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get part by ID' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.partService.findOne(req.user.branchId, id);
    }

    @Get('by-partno/:partNo')
    @ApiOperation({ summary: 'Get part by part number' })
    async findByPartNo(@Request() req: any, @Param('partNo') partNo: string) {
        return this.partService.findByPartNo(req.user.branchId, partNo);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create part' })
    async create(@Request() req: any, @Body() dto: CreatePartDto) {
        return this.partService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update part' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdatePartDto) {
        return this.partService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/duplicate')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Duplicate part with new part number' })
    async duplicate(@Request() req: any, @Param('id') id: string, @Body('newPartNo') newPartNo: string) {
        return this.partService.duplicate(req.user.branchId, id, newPartNo, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Deactivate part' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.partService.delete(req.user.branchId, id, req.user.sub);
    }
}
