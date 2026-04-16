import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { RecordPaymentDto, CreateCustomerDto } from './dto/finance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('finance')
export class FinanceController {
    constructor(private financeService: FinanceService) { }

    // ============ CUSTOMERS ============

    @Get('customers')
    @ApiOperation({ summary: 'List all customers' })
    async findAllCustomers(@Request() req: any) {
        return this.financeService.findAllCustomers(req.user.branchId);
    }

    @Post('customers')
    @ApiOperation({ summary: 'Create new customer' })
    async createCustomer(@Request() req: any, @Body() dto: CreateCustomerDto) {
        return this.financeService.createCustomer(req.user.branchId, dto);
    }

    // ============ INVOICES ============

    @Get('invoices')
    @ApiOperation({ summary: 'List all invoices' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'customerId', required: false })
    async findAllInvoices(
        @Request() req: any,
        @Query('status') status?: string,
        @Query('customerId') customerId?: string,
    ) {
        return this.financeService.findAllInvoices(req.user.branchId, { status, customerId });
    }

    @Get('invoices/unpaid/:customerId')
    @ApiOperation({ summary: 'Get unpaid invoices for a customer' })
    async getUnpaidInvoices(@Request() req: any, @Param('customerId') customerId: string) {
        return this.financeService.getUnpaidInvoices(req.user.branchId, customerId);
    }

    // ============ PAYMENTS ============

    @Get('payments')
    @ApiOperation({ summary: 'List all payments' })
    async findAllPayments(@Request() req: any) {
        return this.financeService.findAllPayments(req.user.branchId);
    }

    @Post('payments')
    @ApiOperation({ summary: 'Record new payment' })
    async recordPayment(@Request() req: any, @Body() dto: RecordPaymentDto) {
        return this.financeService.recordPayment(req.user.branchId, req.user.userId, dto);
    }

    // ============ STATS ============

    @Get('stats')
    @ApiOperation({ summary: 'Get finance dashboard statistics' })
    async getStats(@Request() req: any) {
        return this.financeService.getDashboardStats(req.user.branchId);
    }
}
