import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { OrderService } from './order.service';
import { CreateOrderDto, UpdateOrderDto, ScheduleBatchesDto, OrderQueryDto } from './dto/order.dto';

@ApiTags('Production Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrderController {
    constructor(private orderService: OrderService) { }

    @Get()
    @ApiOperation({ summary: 'List orders with optional filters' })
    @ApiResponse({ status: 200, description: 'List of production orders' })
    async findAll(@Request() req: any, @Query() query: OrderQueryDto) {
        return this.orderService.findAll(req.user.branchId, query);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get order statistics' })
    async getStats(@Request() req: any) {
        return this.orderService.getStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get single order with batches' })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.orderService.findOne(req.user.branchId, id);
    }

    @Get(':id/progress')
    @ApiOperation({ summary: 'Get order progress details' })
    async getProgress(@Request() req: any, @Param('id') id: string) {
        return this.orderService.getProgress(req.user.branchId, id);
    }

    @Post()
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Create new order' })
    @ApiResponse({ status: 201, description: 'Order created' })
    async create(@Request() req: any, @Body() dto: CreateOrderDto) {
        return this.orderService.create(req.user.branchId, dto, req.user.sub);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update order' })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateOrderDto) {
        return this.orderService.update(req.user.branchId, id, dto, req.user.sub);
    }

    @Post(':id/schedule')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Schedule order to production batches' })
    async scheduleToBatches(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: ScheduleBatchesDto
    ) {
        return this.orderService.scheduleToBatches(req.user.branchId, id, dto, req.user.sub);
    }

    @Delete(':id')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Delete pending order (no batches)' })
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.orderService.delete(req.user.branchId, id, req.user.sub);
    }
}
