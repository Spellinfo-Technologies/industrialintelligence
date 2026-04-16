import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto, ReceiveItemDto } from './dto/purchase-order.dto';

@ApiTags('Purchase Orders')
@Controller('purchase-orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PurchaseOrderController {
    constructor(private poService: PurchaseOrderService) { }

    @Get()
    @ApiOperation({ summary: 'List purchase orders' })
    async findAll(@Request() req: any, @Query('status') status?: string) {
        return this.poService.findAll(req.user.branchId, status);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get PO statistics' })
    async getStats(@Request() req: any) {
        return this.poService.getStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get PO details' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.poService.findOne(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create purchase order' })
    async create(@Request() req: any, @Body() dto: CreatePurchaseOrderDto) {
        return this.poService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update PO' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdatePurchaseOrderDto) {
        return this.poService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/receive')
    @ApiOperation({ summary: 'Receive PO item and update stock' })
    async receiveItem(@Request() req: any, @Param('id') id: string, @Body() dto: ReceiveItemDto) {
        return this.poService.receiveItem(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/cancel')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Cancel PO' })
    async cancel(@Request() req: any, @Param('id') id: string) {
        return this.poService.cancel(req.user.branchId, id, req.user.sub);
    }
}
