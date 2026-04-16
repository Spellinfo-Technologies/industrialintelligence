import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/**
 * Internal Finance OS Service
 * 
 * Handles:
 * - GST Invoice generation
 * - Collections tracking
 * - Revenue dashboards
 * - Payment reconciliation
 */
@Injectable()
export class FinanceService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // GST INVOICE GENERATION
    // =========================================

    /**
     * Generate GST-compliant invoice from subscription
     */
    async generateGSTInvoice(
        subscriptionId: string,
        billingPeriod: { start: Date; end: Date },
        userId: string,
    ) {
        const subscription = await this.prisma.subscription.findUnique({
            where: { id: subscriptionId },
            include: {
                crmCompany: true,
            },
        });

        if (!subscription) {
            throw new Error('Subscription not found');
        }

        const invoiceNumber = await this.generateInvoiceNumber();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);

        // Calculate amounts
        const subtotal = Number(subscription.monthlyFee);
        const cgst = subtotal * 0.09;
        const sgst = subtotal * 0.09;
        const igst = 0; // Set based on customer state
        const total = subtotal + cgst + sgst + igst;

        const invoice = await this.prisma.saasInvoice.create({
            data: {
                subscriptionId,
                invoiceNumber,
                lineItems: [
                    {
                        description: `${subscription.planName} Plan - ${subscription.billingCycle}`,
                        hsn: '998314', // IT Services HSN
                        quantity: 1,
                        rate: subtotal,
                        amount: subtotal,
                    },
                ],
                subtotal,
                tax: cgst + sgst + igst,
                total,
                currency: 'INR',
                status: 'PENDING',
                dueDate,
                notes: `Billing period: ${billingPeriod.start.toLocaleDateString()} to ${billingPeriod.end.toLocaleDateString()}`,
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '',
            'INVOICE_GENERATED',
            `SaasInvoice:${invoice.id}`,
            total,
            { invoiceNumber },
        );

        return invoice;
    }

    private async generateInvoiceNumber(): Promise<string> {
        const date = new Date();
        const fiscalYear = date.getMonth() >= 3
            ? `${date.getFullYear()}-${(date.getFullYear() + 1).toString().slice(-2)}`
            : `${date.getFullYear() - 1}-${date.getFullYear().toString().slice(-2)}`;

        const prefix = `II/${fiscalYear}/`;

        const lastInvoice = await this.prisma.saasInvoice.findFirst({
            where: { invoiceNumber: { startsWith: prefix } },
            orderBy: { invoiceNumber: 'desc' },
        });

        let sequence = 1;
        if (lastInvoice) {
            const lastSeq = parseInt(lastInvoice.invoiceNumber.split('/').pop() || '0');
            sequence = lastSeq + 1;
        }

        return `${prefix}${String(sequence).padStart(5, '0')}`;
    }

    // =========================================
    // COLLECTIONS TRACKING
    // =========================================

    /**
     * Get accounts receivable aging
     */
    async getARAgingReport() {
        const pendingInvoices = await this.prisma.saasInvoice.findMany({
            where: { status: { in: ['PENDING', 'OVERDUE'] } },
            include: {
                subscription: {
                    include: { crmCompany: { select: { id: true, name: true } } },
                },
            },
        });

        const now = new Date();
        const aging = {
            current: [] as any[],
            days30: [] as any[],
            days60: [] as any[],
            days90plus: [] as any[],
        };

        for (const invoice of pendingInvoices) {
            const daysPastDue = Math.floor(
                (now.getTime() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24)
            );

            const item = {
                invoiceId: invoice.id,
                invoiceNumber: invoice.invoiceNumber,
                companyId: invoice.subscription?.crmCompany?.id,
                companyName: invoice.subscription?.crmCompany?.name,
                amount: invoice.total,
                dueDate: invoice.dueDate,
                daysPastDue: Math.max(0, daysPastDue),
            };

            if (daysPastDue <= 0) {
                aging.current.push(item);
            } else if (daysPastDue <= 30) {
                aging.days30.push(item);
            } else if (daysPastDue <= 60) {
                aging.days60.push(item);
            } else {
                aging.days90plus.push(item);
            }
        }

        return {
            summary: {
                current: aging.current.reduce((sum, i) => sum + Number(i.amount), 0),
                days30: aging.days30.reduce((sum, i) => sum + Number(i.amount), 0),
                days60: aging.days60.reduce((sum, i) => sum + Number(i.amount), 0),
                days90plus: aging.days90plus.reduce((sum, i) => sum + Number(i.amount), 0),
                total: pendingInvoices.reduce((sum, i) => sum + Number(i.total), 0),
            },
            details: aging,
        };
    }

    /**
     * Record payment against invoice
     */
    async recordPayment(
        invoiceId: string,
        payment: {
            amount: number;
            method: string;
            reference: string;
            receivedDate: Date;
        },
        userId: string,
    ) {
        const invoice = await this.prisma.saasInvoice.findUnique({
            where: { id: invoiceId },
        });

        if (!invoice) {
            throw new Error('Invoice not found');
        }

        const isPaidInFull = payment.amount >= Number(invoice.total);

        const updated = await this.prisma.saasInvoice.update({
            where: { id: invoiceId },
            data: {
                status: isPaidInFull ? 'PAID' : 'PENDING',
                paidAt: isPaidInFull ? payment.receivedDate : null,
                paymentMethod: payment.method,
                paymentRef: payment.reference,
            },
        });

        await this.auditService.logBillingAction(
            userId,
            '',
            'PAYMENT_RECEIVED',
            `SaasInvoice:${invoiceId}`,
            payment.amount,
            { method: payment.method, reference: payment.reference },
        );

        return updated;
    }

    // =========================================
    // REVENUE DASHBOARDS
    // =========================================

    /**
     * Get comprehensive revenue dashboard
     */
    async getRevenueDashboard() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        // MRR/ARR
        const activeSubscriptions = await this.prisma.subscription.findMany({
            where: { status: 'ACTIVE' },
        });

        const mrr = activeSubscriptions.reduce((sum, s) => sum + Number(s.monthlyFee), 0);
        const arr = mrr * 12;

        // This month's revenue
        const monthInvoices = await this.prisma.saasInvoice.findMany({
            where: {
                status: 'PAID',
                paidAt: { gte: startOfMonth },
            },
        });
        const monthRevenue = monthInvoices.reduce((sum, i) => sum + Number(i.total), 0);

        // YTD revenue
        const ytdInvoices = await this.prisma.saasInvoice.findMany({
            where: {
                status: 'PAID',
                paidAt: { gte: startOfYear },
            },
        });
        const ytdRevenue = ytdInvoices.reduce((sum, i) => sum + Number(i.total), 0);

        // Pending collections
        const pendingInvoices = await this.prisma.saasInvoice.findMany({
            where: { status: 'PENDING' },
        });
        const pendingCollections = pendingInvoices.reduce((sum, i) => sum + Number(i.total), 0);

        // Overdue
        const overdueInvoices = await this.prisma.saasInvoice.findMany({
            where: {
                status: 'PENDING',
                dueDate: { lt: now },
            },
        });
        const overdueAmount = overdueInvoices.reduce((sum, i) => sum + Number(i.total), 0);

        return {
            mrr,
            arr,
            monthRevenue,
            ytdRevenue,
            pendingCollections,
            overdueAmount,
            activeSubscriptions: activeSubscriptions.length,
            collectionRate: monthInvoices.length > 0
                ? Math.round((monthInvoices.length / (monthInvoices.length + pendingInvoices.length)) * 100)
                : 100,
        };
    }

    /**
     * Get revenue trend (last 12 months)
     */
    async getRevenueTrend() {
        const months: Array<{ month: string; revenue: number; invoiceCount: number }> = [];

        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const start = new Date(date.getFullYear(), date.getMonth(), 1);
            const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

            const invoices = await this.prisma.saasInvoice.findMany({
                where: {
                    status: 'PAID',
                    paidAt: { gte: start, lte: end },
                },
            });

            months.push({
                month: start.toLocaleString('default', { month: 'short', year: '2-digit' }),
                revenue: invoices.reduce((sum, i) => sum + Number(i.total), 0),
                invoiceCount: invoices.length,
            });
        }

        return months;
    }

    // =========================================
    // REVENUE FORECASTING
    // =========================================

    /**
     * Generate revenue forecast for next 6 months
     */
    async getRevenueForecast() {
        const activeSubscriptions = await this.prisma.subscription.findMany({
            where: { status: 'ACTIVE' },
            include: { crmCompany: true },
        });

        const currentMRR = activeSubscriptions.reduce((sum, s) => sum + Number(s.monthlyFee), 0);
        const forecast: Array<{ month: string; projected: number; basis: string }> = [];

        for (let i = 1; i <= 6; i++) {
            const futureDate = new Date();
            futureDate.setMonth(futureDate.getMonth() + i);

            // Check for renewals in this period
            const renewals = activeSubscriptions.filter(s => {
                if (!s.endDate) return false;
                const endDate = new Date(s.endDate);
                return endDate.getMonth() === futureDate.getMonth() &&
                    endDate.getFullYear() === futureDate.getFullYear();
            });

            // Assume 85% retention rate on renewals
            const atRiskMRR = renewals.reduce((sum, s) => sum + Number(s.monthlyFee), 0);
            const retainedMRR = atRiskMRR * 0.85;
            const churnedMRR = atRiskMRR * 0.15;

            forecast.push({
                month: futureDate.toLocaleString('default', { month: 'short', year: 'numeric' }),
                projected: Math.round(currentMRR - churnedMRR),
                basis: renewals.length > 0
                    ? `${renewals.length} renewals due (85% retention assumed)`
                    : 'Flat projection from current MRR',
            });
        }

        return {
            currentMRR,
            currentARR: currentMRR * 12,
            forecast,
            assumptions: [
                '85% retention rate on renewals',
                'No new customers included (conservative)',
                'No expansion revenue included',
            ],
        };
    }

    /**
     * Get pipeline forecast from active deals
     */
    async getPipelineForecast() {
        const deals = await this.prisma.deal.findMany({
            where: {
                wonLost: null, // Open deals only
                stage: { notIn: ['LOST', 'WON'] },
            },
            include: { company: true },
            orderBy: { expectedClose: 'asc' },
        });

        const byMonth: Record<string, { weighted: number; deals: number }> = {};

        for (const deal of deals) {
            const closeDate = deal.expectedClose || new Date();
            const monthKey = closeDate.toLocaleString('default', { month: 'short', year: 'numeric' });
            const weightedValue = Number(deal.value) * (deal.probability / 100);

            if (!byMonth[monthKey]) {
                byMonth[monthKey] = { weighted: 0, deals: 0 };
            }
            byMonth[monthKey].weighted += weightedValue;
            byMonth[monthKey].deals++;
        }

        return {
            totalPipeline: deals.reduce((sum, d) => sum + Number(d.value), 0),
            weightedPipeline: deals.reduce((sum, d) => sum + (Number(d.value) * d.probability / 100), 0),
            dealCount: deals.length,
            avgDealSize: deals.length > 0
                ? Math.round(deals.reduce((sum, d) => sum + Number(d.value), 0) / deals.length)
                : 0,
            byMonth: Object.entries(byMonth).map(([month, data]) => ({
                month,
                weightedValue: Math.round(data.weighted),
                dealCount: data.deals,
            })),
        };
    }

    // =========================================
    // COLLECTIONS AUTOMATION
    // =========================================

    /**
     * Get invoices requiring collection action
     */
    async getCollectionsQueue() {
        const now = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const pendingInvoices = await this.prisma.saasInvoice.findMany({
            where: { status: 'PENDING' },
            include: {
                subscription: {
                    include: { crmCompany: true },
                },
            },
            orderBy: { dueDate: 'asc' },
        });

        return pendingInvoices.map(inv => {
            const dueDate = new Date(inv.dueDate);
            const daysOverdue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

            let urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
            let action: string;

            if (daysOverdue > 30) {
                urgency = 'CRITICAL';
                action = 'Escalate to Founder. Consider service suspension.';
            } else if (daysOverdue > 14) {
                urgency = 'HIGH';
                action = 'Personal call from Account Manager required.';
            } else if (daysOverdue > 7) {
                urgency = 'MEDIUM';
                action = 'Send formal reminder email.';
            } else if (daysOverdue > 0) {
                urgency = 'LOW';
                action = 'Send friendly payment reminder.';
            } else {
                urgency = 'LOW';
                action = 'No action - not yet due.';
            }

            return {
                invoiceId: inv.id,
                invoiceNumber: inv.invoiceNumber,
                company: inv.subscription?.crmCompany?.name || 'Unknown',
                amount: Number(inv.total),
                dueDate: inv.dueDate,
                daysOverdue: Math.max(0, daysOverdue),
                urgency,
                action,
            };
        });
    }

    /**
     * Generate collection reminder for an invoice
     */
    async generateCollectionReminder(invoiceId: string): Promise<{
        subject: string;
        body: string;
        urgency: string;
    }> {
        const invoice = await this.prisma.saasInvoice.findUnique({
            where: { id: invoiceId },
            include: {
                subscription: {
                    include: { crmCompany: true },
                },
            },
        });

        if (!invoice) {
            throw new Error('Invoice not found');
        }

        const dueDate = new Date(invoice.dueDate);
        const daysOverdue = Math.floor((Date.now() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        const companyName = invoice.subscription?.crmCompany?.name || 'Valued Customer';

        if (daysOverdue > 14) {
            return {
                subject: `Urgent: Payment Overdue - Invoice ${invoice.invoiceNumber}`,
                body: `Dear ${companyName},

We notice that invoice ${invoice.invoiceNumber} for ₹${Number(invoice.total).toLocaleString()} is now ${daysOverdue} days past due.

To avoid any interruption to your service, we kindly request immediate payment.

If you have any questions or need to discuss payment arrangements, please contact us immediately.

Best regards,
Industrial Intelligence Finance Team`,
                urgency: 'HIGH',
            };
        }

        return {
            subject: `Payment Reminder - Invoice ${invoice.invoiceNumber}`,
            body: `Dear ${companyName},

This is a friendly reminder that invoice ${invoice.invoiceNumber} for ₹${Number(invoice.total).toLocaleString()} is due for payment.

Please arrange for payment at your earliest convenience.

If you've already made the payment, please disregard this message.

Best regards,
Industrial Intelligence Finance Team`,
            urgency: 'LOW',
        };
    }

    // =========================================
    // DEAL ANALYTICS
    // =========================================

    /**
     * Get deal velocity and conversion metrics
     */
    async getDealAnalytics() {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const closedDeals = await this.prisma.deal.findMany({
            where: {
                actualClose: { gte: ninetyDaysAgo },
                wonLost: { in: ['WON', 'LOST'] },
            },
        });

        const wonDeals = closedDeals.filter(d => d.wonLost === 'WON');
        const lostDeals = closedDeals.filter(d => d.wonLost === 'LOST');

        // Calculate average deal velocity
        const avgVelocity = wonDeals.length > 0
            ? Math.round(wonDeals.reduce((sum, d) => {
                const created = new Date(d.createdAt);
                const closed = new Date(d.actualClose!);
                return sum + (closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
            }, 0) / wonDeals.length)
            : 0;

        return {
            period: 'last_90_days',
            won: {
                count: wonDeals.length,
                value: wonDeals.reduce((sum, d) => sum + Number(d.value), 0),
                avgSize: wonDeals.length > 0
                    ? Math.round(wonDeals.reduce((sum, d) => sum + Number(d.value), 0) / wonDeals.length)
                    : 0,
            },
            lost: {
                count: lostDeals.length,
                value: lostDeals.reduce((sum, d) => sum + Number(d.value), 0),
                topReasons: this.aggregateLostReasons(lostDeals),
            },
            winRate: closedDeals.length > 0
                ? Math.round((wonDeals.length / closedDeals.length) * 100)
                : 0,
            avgDealVelocity: avgVelocity,
        };
    }

    private aggregateLostReasons(deals: any[]): Array<{ reason: string; count: number }> {
        const reasons: Record<string, number> = {};

        for (const deal of deals) {
            const reason = deal.lostReason || 'Unknown';
            reasons[reason] = (reasons[reason] || 0) + 1;
        }

        return Object.entries(reasons)
            .map(([reason, count]) => ({ reason, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }
}

