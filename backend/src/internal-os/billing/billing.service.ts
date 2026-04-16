import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class BillingService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // SUBSCRIPTIONS
    // =========================================

    async createSubscription(
        data: {
            crmCompanyId: string;
            planName: string;
            planTier: string;
            monthlyFee: number;
            onboardingFee?: number;
            billingCycle?: string;
            startDate: Date;
        },
        userId: string,
    ) {
        const nextBillingDate = this.calculateNextBillingDate(
            data.startDate,
            data.billingCycle || 'MONTHLY',
        );

        const subscription = await this.prisma.subscription.create({
            data: {
                crmCompanyId: data.crmCompanyId,
                planName: data.planName,
                planTier: data.planTier,
                monthlyFee: data.monthlyFee,
                onboardingFee: data.onboardingFee || 0,
                billingCycle: data.billingCycle || 'MONTHLY',
                startDate: data.startDate,
                nextBillingDate,
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '', // Will be filled by context
            'SUBSCRIPTION_CREATED',
            subscription.id,
            data.monthlyFee,
            { planTier: data.planTier },
        );

        // Create initial invoice if onboarding fee exists
        if (data.onboardingFee && data.onboardingFee > 0) {
            await this.createInvoice(
                {
                    subscriptionId: subscription.id,
                    subtotal: data.onboardingFee,
                    tax: data.onboardingFee * 0.18, // GST 18%
                    dueDate: new Date(),
                    notes: 'Onboarding Fee',
                },
                userId,
            );
        }

        return subscription;
    }

    private calculateNextBillingDate(startDate: Date, cycle: string): Date {
        const next = new Date(startDate);
        switch (cycle) {
            case 'MONTHLY':
                next.setMonth(next.getMonth() + 1);
                break;
            case 'QUARTERLY':
                next.setMonth(next.getMonth() + 3);
                break;
            case 'ANNUAL':
                next.setFullYear(next.getFullYear() + 1);
                break;
        }
        return next;
    }

    async updateSubscriptionStatus(
        id: string,
        status: string,
        userId: string,
        reason?: string,
    ) {
        const existing = await this.prisma.subscription.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Subscription not found');

        const updated = await this.prisma.subscription.update({
            where: { id },
            data: {
                status,
                ...(status === 'CANCELLED' && { cancellationReason: reason }),
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '',
            `SUBSCRIPTION_${status}`,
            id,
            Number(existing.monthlyFee),
            { previousStatus: existing.status, newStatus: status, reason },
        );

        return updated;
    }

    async listSubscriptions(filters?: {
        status?: string;
        crmCompanyId?: string;
        dueForRenewal?: boolean;
    }) {
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

        return this.prisma.subscription.findMany({
            where: {
                ...(filters?.status && { status: filters.status }),
                ...(filters?.crmCompanyId && { crmCompanyId: filters.crmCompanyId }),
                ...(filters?.dueForRenewal && {
                    nextBillingDate: { lte: thirtyDaysFromNow },
                    status: 'ACTIVE',
                }),
            },
            include: {
                crmCompany: { select: { id: true, name: true } },
                _count: { select: { invoices: true } },
            },
            orderBy: { nextBillingDate: 'asc' },
        });
    }

    // =========================================
    // INVOICES
    // =========================================

    async createInvoice(
        data: {
            subscriptionId: string;
            subtotal: number;
            tax: number;
            dueDate: Date;
            notes?: string;
        },
        userId: string,
    ) {
        const total = data.subtotal + data.tax;
        const invoiceNumber = await this.generateInvoiceNumber();

        const invoice = await this.prisma.saasInvoice.create({
            data: {
                subscriptionId: data.subscriptionId,
                invoiceNumber,
                subtotal: data.subtotal,
                tax: data.tax,
                total,
                dueDate: data.dueDate,
                notes: data.notes,
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '',
            'INVOICE_CREATED',
            invoice.id,
            total,
            { invoiceNumber },
        );

        return invoice;
    }

    private async generateInvoiceNumber(): Promise<string> {
        const date = new Date();
        const prefix = `INV-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;

        const lastInvoice = await this.prisma.saasInvoice.findFirst({
            where: { invoiceNumber: { startsWith: prefix } },
            orderBy: { invoiceNumber: 'desc' },
        });

        let sequence = 1;
        if (lastInvoice) {
            const lastSeq = parseInt(lastInvoice.invoiceNumber.split('-').pop() || '0');
            sequence = lastSeq + 1;
        }

        return `${prefix}-${String(sequence).padStart(4, '0')}`;
    }

    async markInvoicePaid(
        id: string,
        paymentRef: string,
        paymentMethod: string,
        userId: string,
    ) {
        const invoice = await this.prisma.saasInvoice.update({
            where: { id },
            data: {
                status: 'PAID',
                paidAt: new Date(),
                paymentRef,
                paymentMethod,
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '',
            'INVOICE_PAID',
            id,
            Number(invoice.total),
            { paymentRef, paymentMethod },
        );

        return invoice;
    }

    async listInvoices(filters?: {
        status?: string;
        subscriptionId?: string;
        overdue?: boolean;
    }) {
        return this.prisma.saasInvoice.findMany({
            where: {
                ...(filters?.status && { status: filters.status }),
                ...(filters?.subscriptionId && { subscriptionId: filters.subscriptionId }),
                ...(filters?.overdue && {
                    status: 'PENDING',
                    dueDate: { lt: new Date() },
                }),
            },
            include: {
                subscription: {
                    include: { crmCompany: { select: { id: true, name: true } } },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // REVENUE METRICS
    // =========================================

    async getRevenueMetrics() {
        const activeSubscriptions = await this.prisma.subscription.findMany({
            where: { status: 'ACTIVE' },
        });

        // Calculate MRR
        const mrr = activeSubscriptions.reduce((sum, sub) => {
            let monthlyValue = Number(sub.monthlyFee);
            if (sub.billingCycle === 'QUARTERLY') monthlyValue = monthlyValue / 3;
            if (sub.billingCycle === 'ANNUAL') monthlyValue = monthlyValue / 12;
            return sum + monthlyValue;
        }, 0);

        const arr = mrr * 12;

        // Churn calculation (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const churned = await this.prisma.subscription.count({
            where: {
                status: 'CANCELLED',
                updatedAt: { gte: thirtyDaysAgo },
            },
        });

        const totalAtStart = activeSubscriptions.length + churned;
        const churnRate = totalAtStart > 0 ? Math.round((churned / totalAtStart) * 100) : 0;

        // AR aging
        const overdueInvoices = await this.prisma.saasInvoice.findMany({
            where: {
                status: 'PENDING',
                dueDate: { lt: new Date() },
            },
        });

        const arAging = overdueInvoices.reduce((sum, inv) => sum + Number(inv.total), 0);

        return {
            mrr: Math.round(mrr),
            arr: Math.round(arr),
            activeSubscriptions: activeSubscriptions.length,
            churnRate,
            arAging: Math.round(arAging),
            overdueCount: overdueInvoices.length,
        };
    }
}
