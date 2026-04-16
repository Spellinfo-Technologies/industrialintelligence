import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProformaService } from './proforma.service';
import { CreateProformaDto, UpdateProformaDto, AddItemDto } from './dto/proforma.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('proforma')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('proforma')
export class ProformaController {
    constructor(private proformaService: ProformaService) { }

    @Get()
    @ApiOperation({ summary: 'List all proforma invoices' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'customerId', required: false })
    async findAll(
        @Request() req: any,
        @Query('status') status?: string,
        @Query('customerId') customerId?: string,
    ) {
        return this.proformaService.findAll(req.user.branchId, { status, customerId });
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get proforma dashboard statistics' })
    async getStats(@Request() req: any) {
        return this.proformaService.getDashboardStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get proforma invoice by ID' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.proformaService.findOne(req.user.branchId, id);
    }

    @Post()
    @ApiOperation({ summary: 'Create new proforma invoice' })
    async create(@Request() req: any, @Body() dto: CreateProformaDto) {
        return this.proformaService.create(req.user.branchId, req.user.userId, dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update proforma invoice' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateProformaDto) {
        return this.proformaService.update(req.user.branchId, id, dto);
    }

    @Post(':id/items')
    @ApiOperation({ summary: 'Add item to proforma invoice' })
    async addItem(@Request() req: any, @Param('id') id: string, @Body() dto: AddItemDto) {
        return this.proformaService.addItem(req.user.branchId, id, dto);
    }

    @Delete(':id/items/:itemId')
    @ApiOperation({ summary: 'Remove item from proforma invoice' })
    async removeItem(@Request() req: any, @Param('id') id: string, @Param('itemId') itemId: string) {
        return this.proformaService.removeItem(req.user.branchId, id, itemId);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete proforma invoice' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.proformaService.delete(req.user.branchId, id);
    }
}
