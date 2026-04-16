import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { DispatchService } from './dispatch.service';
import { CreateDispatchDto, UpdateDispatchDto, MarkDeliveredDto } from './dto/dispatch.dto';

@ApiTags('Dispatch')
@Controller('dispatch')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DispatchController {
    constructor(private dispatchService: DispatchService) { }

    @Get()
    @ApiOperation({ summary: 'List dispatches' })
    async findAll(@Request() req: any, @Query('status') status?: string) {
        return this.dispatchService.findAll(req.user.branchId, status);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get dispatch statistics' })
    async getStats(@Request() req: any) {
        return this.dispatchService.getStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get dispatch details' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.dispatchService.findOne(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create dispatch (delivery challan)' })
    async create(@Request() req: any, @Body() dto: CreateDispatchDto) {
        return this.dispatchService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update dispatch' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateDispatchDto) {
        return this.dispatchService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/dispatch')
    @ApiOperation({ summary: 'Mark as dispatched (left warehouse)' })
    async markDispatched(@Request() req: any, @Param('id') id: string) {
        return this.dispatchService.markDispatched(req.user.branchId, id, req.user.sub);
    }

    @Post(':id/delivered')
    @ApiOperation({ summary: 'Mark as delivered' })
    async markDelivered(@Request() req: any, @Param('id') id: string, @Body() dto: MarkDeliveredDto) {
        return this.dispatchService.markDelivered(req.user.branchId, id, dto, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Delete pending dispatch' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.dispatchService.delete(req.user.branchId, id, req.user.sub);
    }
}
