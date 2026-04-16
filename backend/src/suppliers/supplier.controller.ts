import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { SupplierService } from './supplier.service';
import { CreateSupplierDto, UpdateSupplierDto } from './dto/supplier.dto';

@ApiTags('Suppliers')
@Controller('suppliers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SupplierController {
    constructor(private supplierService: SupplierService) { }

    @Get()
    @ApiOperation({ summary: 'List suppliers' })
    async findAll(@Request() req: any) {
        return this.supplierService.findAll(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get supplier with PO history' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.supplierService.findOne(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create supplier' })
    async create(@Request() req: any, @Body() dto: CreateSupplierDto) {
        return this.supplierService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update supplier' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateSupplierDto) {
        return this.supplierService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Deactivate supplier' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.supplierService.delete(req.user.branchId, id, req.user.sub);
    }
}
