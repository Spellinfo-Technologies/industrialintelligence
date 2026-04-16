import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { RecordPaymentDto, CreateCustomerDto } from './dto/finance.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class FinanceService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    // ============ CUSTOMERS ============

    async findAllCustomers(branchId: string) {
        return this.prisma.customer.findMany({
            where: { branchId },
            orderBy: { name: 'asc' },
        });
    }

    async createCustomer(branchId: string, dto: CreateCustomerDto, userId?: string) {
        const customer = await this.prisma.customer.create({
            data: {
                branchId,
                code: dto.code,
                name: dto.name,
                email: dto.email,
                phone: dto.phone,
                address: dto.address,
                gstin: dto.gstin,
                creditLimit: new Decimal(dto.creditLimit || 0),
                creditDays: dto.creditDays || 30,
            },
        });

        // Audit: Customer created
        await this.audit.logCreate('Customer', customer, { branchId, userId });

        return customer;
    }

    // ============ INVOICES ============

    async findAllInvoices(branchId: string, filters?: { status?: string; customerId?: string }) {
        const invoices = await this.prisma.invoice.findMany({
            where: {
                branchId,
                ...(filters?.status && { status: filters.status }),
                ...(filters?.customerId && { customerId: filters.customerId }),
            },
            include: { customer: { select: { code: true, name: true } } },
            orderBy: { invoiceDate: 'desc' },
        });
        return invoices.map(inv => this.transformInvoice(inv));
    }

    async getUnpaidInvoices(branchId: string, customerId: string) {
        const invoices = await this.prisma.invoice.findMany({
            where: {
                branchId,
                customerId,
                status: { in: ['pending', 'partial', 'overdue'] },
            },
            orderBy: { invoiceDate: 'asc' },
        });
        return invoices.map(inv => this.transformInvoice(inv));
    }

    // ============ PAYMENTS ============

    async findAllPayments(branchId: string) {
        const payments = await this.prisma.payment.findMany({
            where: { invoice: { branchId } },
            include: {
                invoice: {
                    select: { invoiceNo: true, customer: { select: { name: true } } },
                },
            },
            orderBy: { paymentDate: 'desc' },
            take: 100,
        });
        return payments.map(p => this.transformPayment(p));
    }

    async recordPayment(branchId: string, userId: string, dto: RecordPaymentDto) {
        // Verify invoice belongs to tenant
        const invoice = await this.prisma.invoice.findFirst({
            where: { id: dto.invoiceId, branchId },
            include: { customer: { select: { name: true } } },
        });

        if (!invoice) throw new NotFoundException('Invoice not found');

        const paymentAmount = new Decimal(dto.amount);
        const newPaidAmount = new Decimal(invoice.paidAmount).plus(paymentAmount);
        const newBalance = new Decimal(invoice.amount).minus(newPaidAmount);

        if (newBalance.lessThan(0)) {
            throw new BadRequestException('Payment exceeds invoice balance');
        }

        // Create payment and update invoice in transaction
        const [payment] = await this.prisma.$transaction([
            this.prisma.payment.create({
                data: {
                    invoiceId: dto.invoiceId,
                    amount: paymentAmount,
                    paymentMode: dto.paymentMode,
                    paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
                    reference: dto.reference,
                    remarks: dto.remarks,
                    recordedBy: userId,
                },
            }),
            this.prisma.invoice.update({
                where: { id: dto.invoiceId },
                data: {
                    paidAmount: newPaidAmount,
                    balance: newBalance,
                    status: newBalance.equals(0) ? 'paid' : 'partial',
                },
            }),
        ]);

        // Audit: Payment recorded
        await this.audit.log(
            'payment',
            'Payment',
            `Payment of ₹${dto.amount} recorded for invoice ${invoice.invoiceNo} (${invoice.customer?.name})`,
            { branchId, userId, modelId: payment.id, newValues: { amount: dto.amount, mode: dto.paymentMode } }
        );

        return this.transformPayment(payment);
    }

    // ============ DASHBOARD ============

    async getDashboardStats(branchId: string) {
        const [invoiceStats, overdueCount] = await Promise.all([
            this.prisma.invoice.aggregate({
                where: { branchId },
                _sum: { amount: true, paidAmount: true, balance: true },
            }),
            this.prisma.invoice.count({
                where: { branchId, status: 'overdue' },
            }),
        ]);

        return {
            totalInvoiced: Number(invoiceStats._sum.amount || 0),
            totalReceived: Number(invoiceStats._sum.paidAmount || 0),
            totalOutstanding: Number(invoiceStats._sum.balance || 0),
            overdueCount,
            collectionRate: invoiceStats._sum.amount
                ? ((Number(invoiceStats._sum.paidAmount || 0) / Number(invoiceStats._sum.amount)) * 100).toFixed(1)
                : '0',
        };
    }

    private transformInvoice(invoice: any) {
        return {
            ...invoice,
            amount: Number(invoice.amount),
            paidAmount: Number(invoice.paidAmount),
            balance: Number(invoice.balance),
            subtotal: Number(invoice.subtotal),
            taxAmount: Number(invoice.taxAmount),
        };
    }

    private transformPayment(payment: any) {
        return {
            ...payment,
            amount: Number(payment.amount),
        };
    }
}
