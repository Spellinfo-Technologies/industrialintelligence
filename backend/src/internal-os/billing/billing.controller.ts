import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/billing')
@UseGuards(InternalPermissionGuard)
export class BillingController {
    constructor(private readonly billingService: BillingService) { }

    // =========================================
    // SUBSCRIPTIONS
    // =========================================

    @Get('subscriptions')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async listSubscriptions(
        @Query('status') status?: string,
        @Query('crmCompanyId') crmCompanyId?: string,
        @Query('dueForRenewal') dueForRenewal?: string,
    ) {
        return this.billingService.listSubscriptions({
            status,
            crmCompanyId,
            dueForRenewal: dueForRenewal === 'true',
        });
    }

    @Post('subscriptions')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async createSubscription(@Body() body: any, @Req() req: any) {
        return this.billingService.createSubscription(
            {
                ...body,
                startDate: new Date(body.startDate),
            },
            req.user.sub,
        );
    }

    @Patch('subscriptions/:id/status')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async updateSubscriptionStatus(
        @Param('id') id: string,
        @Body('status') status: string,
        @Body('reason') reason: string,
        @Req() req: any,
    ) {
        return this.billingService.updateSubscriptionStatus(
            id,
            status,
            req.user.sub,
            reason,
        );
    }

    // =========================================
    // INVOICES
    // =========================================

    @Get('invoices')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async listInvoices(
        @Query('status') status?: string,
        @Query('subscriptionId') subscriptionId?: string,
        @Query('overdue') overdue?: string,
    ) {
        return this.billingService.listInvoices({
            status,
            subscriptionId,
            overdue: overdue === 'true',
        });
    }

    @Post('invoices')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async createInvoice(@Body() body: any, @Req() req: any) {
        return this.billingService.createInvoice(
            {
                ...body,
                dueDate: new Date(body.dueDate),
            },
            req.user.sub,
        );
    }

    @Patch('invoices/:id/pay')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async markPaid(
        @Param('id') id: string,
        @Body('paymentRef') paymentRef: string,
        @Body('paymentMethod') paymentMethod: string,
        @Req() req: any,
    ) {
        return this.billingService.markInvoicePaid(
            id,
            paymentRef,
            paymentMethod,
            req.user.sub,
        );
    }

    // =========================================
    // METRICS
    // =========================================

    @Get('revenue')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async getRevenueMetrics() {
        return this.billingService.getRevenueMetrics();
    }
}
