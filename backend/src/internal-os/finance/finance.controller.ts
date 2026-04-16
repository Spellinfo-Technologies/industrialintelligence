import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { FinanceService } from './finance.service';
import { InternalPermissionGuard, RequirePermissions, FounderOnlyGuard } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/finance')
@UseGuards(InternalPermissionGuard)
export class FinanceController {
    constructor(private readonly financeService: FinanceService) { }

    // =========================================
    // INVOICING
    // =========================================

    @Post('invoice/generate')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async generateGSTInvoice(
        @Body() body: {
            subscriptionId: string;
            billingPeriodStart: string;
            billingPeriodEnd: string;
        },
        @Req() req: any,
    ) {
        return this.financeService.generateGSTInvoice(
            body.subscriptionId,
            {
                start: new Date(body.billingPeriodStart),
                end: new Date(body.billingPeriodEnd),
            },
            req.user.sub,
        );
    }

    // =========================================
    // COLLECTIONS
    // =========================================

    @Get('ar-aging')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async getARAgingReport() {
        return this.financeService.getARAgingReport();
    }

    @Post('payment')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async recordPayment(
        @Body() body: {
            invoiceId: string;
            amount: number;
            method: string;
            reference: string;
            receivedDate: string;
        },
        @Req() req: any,
    ) {
        return this.financeService.recordPayment(
            body.invoiceId,
            {
                amount: body.amount,
                method: body.method,
                reference: body.reference,
                receivedDate: new Date(body.receivedDate),
            },
            req.user.sub,
        );
    }

    // =========================================
    // DASHBOARDS
    // =========================================

    @Get('dashboard')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async getRevenueDashboard() {
        return this.financeService.getRevenueDashboard();
    }

    @Get('revenue-trend')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getRevenueTrend() {
        return this.financeService.getRevenueTrend();
    }
}
