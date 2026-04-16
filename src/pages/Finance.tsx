import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    DollarSign,
    TrendingUp,
    TrendingDown,
    CreditCard,
    Receipt,
    FileText,
    Building,
    Calendar,
    Clock,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Eye,
    Download,
    Plus,
    Search,
    Filter,
    PieChart,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    BanknoteIcon,
    IndianRupee,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";
import { financeApi } from "@/lib/api-client";

// Payment status config
const paymentStatusConfig = {
    paid: { label: "Paid", color: "#10b981", bg: "rgba(16, 185, 129, 0.15)", icon: CheckCircle2 },
    partial: { label: "Partial", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", icon: AlertTriangle },
    pending: { label: "Pending", color: "#3b82f6", bg: "rgba(59, 130, 246, 0.15)", icon: Clock },
    overdue: { label: "Overdue", color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", icon: XCircle },
};

// Invoice interface
interface Invoice {
    id: string;
    invoice_no: string;
    customer_name: string;
    customer_code: string;
    invoice_date: string;
    due_date: string;
    amount: number;
    paid_amount: number;
    balance: number;
    status: keyof typeof paymentStatusConfig;
    dispatch_id: string;
}

// Payment interface
interface Payment {
    id: string;
    payment_no: string;
    customer_name: string;
    invoice_no: string;
    payment_date: string;
    amount: number;
    payment_mode: string;
    reference: string;
    received_by: string;
}

// Fallback invoices
const fallbackInvoices: Invoice[] = [
    {
        id: "1",
        invoice_no: "INV-2024-001",
        customer_name: "ABC Pharmaceuticals",
        customer_code: "CUST001",
        invoice_date: "2024-12-01",
        due_date: "2024-12-31",
        amount: 125000,
        paid_amount: 125000,
        balance: 0,
        status: "paid",
        dispatch_id: "DISP-001",
    },
    {
        id: "2",
        invoice_no: "INV-2024-002",
        customer_name: "Fresh Foods Ltd",
        customer_code: "CUST002",
        invoice_date: "2024-12-10",
        due_date: "2025-01-09",
        amount: 85000,
        paid_amount: 40000,
        balance: 45000,
        status: "partial",
        dispatch_id: "DISP-002",
    },
    {
        id: "3",
        invoice_no: "INV-2024-003",
        customer_name: "Tech Parts Inc",
        customer_code: "CUST003",
        invoice_date: "2024-12-15",
        due_date: "2025-01-14",
        amount: 62000,
        paid_amount: 0,
        balance: 62000,
        status: "pending",
        dispatch_id: "DISP-003",
    },
    {
        id: "4",
        invoice_no: "INV-2024-004",
        customer_name: "Global Export Co",
        customer_code: "CUST004",
        invoice_date: "2024-11-15",
        due_date: "2024-12-15",
        amount: 180000,
        paid_amount: 0,
        balance: 180000,
        status: "overdue",
        dispatch_id: "DISP-004",
    },
    {
        id: "5",
        invoice_no: "INV-2024-005",
        customer_name: "MediCare Supplies",
        customer_code: "CUST005",
        invoice_date: "2024-12-20",
        due_date: "2025-01-19",
        amount: 98000,
        paid_amount: 98000,
        balance: 0,
        status: "paid",
        dispatch_id: "DISP-005",
    },
];

// Fallback payments
const fallbackPayments: Payment[] = [
    { id: "1", payment_no: "PAY-2024-001", customer_name: "ABC Pharmaceuticals", invoice_no: "INV-2024-001", payment_date: "2024-12-25", amount: 125000, payment_mode: "NEFT", reference: "UTR123456", received_by: "Admin" },
    { id: "2", payment_no: "PAY-2024-002", customer_name: "Fresh Foods Ltd", invoice_no: "INV-2024-002", payment_date: "2024-12-26", amount: 40000, payment_mode: "Cheque", reference: "CHQ789012", received_by: "Admin" },
    { id: "3", payment_no: "PAY-2024-003", customer_name: "MediCare Supplies", invoice_no: "INV-2024-005", payment_date: "2024-12-27", amount: 98000, payment_mode: "UPI", reference: "UPI345678", received_by: "Admin" },
];

export default function Finance() {
    const [activeView, setActiveView] = useState<"invoices" | "payments" | "ledger">("invoices");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
    const [payments, setPayments] = useState<Payment[]>(fallbackPayments);
    const [loading, setLoading] = useState(true);

    // Fetch data from API
    useEffect(() => {
        const fetchFinanceData = async () => {
            setLoading(true);
            try {
                const [invoicesRes, paymentsRes] = await Promise.all([
                    financeApi.getInvoices(),
                    financeApi.getPayments()
                ]);

                if (invoicesRes.data && Array.isArray(invoicesRes.data) && invoicesRes.data.length > 0) {
                    setInvoices(invoicesRes.data.map((inv: any) => ({
                        id: inv.id,
                        invoice_no: inv.invoiceNo || inv.invoice_no || inv.id,
                        customer_name: inv.customer?.name || inv.customerName || '',
                        customer_code: inv.customer?.code || inv.customerCode || '',
                        invoice_date: inv.invoiceDate || inv.invoice_date || '',
                        due_date: inv.dueDate || inv.due_date || '',
                        amount: inv.amount || inv.totalAmount || 0,
                        paid_amount: inv.paidAmount || inv.paid_amount || 0,
                        balance: inv.balance || (inv.amount - (inv.paidAmount || 0)) || 0,
                        status: inv.status || 'pending',
                        dispatch_id: inv.dispatchId || inv.dispatch_id || '',
                    })));
                } else {
                    setInvoices(fallbackInvoices);
                }

                if (paymentsRes.data && Array.isArray(paymentsRes.data) && paymentsRes.data.length > 0) {
                    setPayments(paymentsRes.data.map((pay: any) => ({
                        id: pay.id,
                        payment_no: pay.paymentNo || pay.payment_no || pay.id,
                        customer_name: pay.customer?.name || pay.customerName || '',
                        invoice_no: pay.invoice?.invoiceNo || pay.invoiceNo || '',
                        payment_date: pay.paymentDate || pay.payment_date || '',
                        amount: pay.amount || 0,
                        payment_mode: pay.paymentMode || pay.payment_mode || '',
                        reference: pay.reference || '',
                        received_by: pay.receivedBy || pay.received_by || '',
                    })));
                } else {
                    setPayments(fallbackPayments);
                }
            } catch (error) {
                console.log('Using fallback finance data');
                setInvoices(fallbackInvoices);
                setPayments(fallbackPayments);
            } finally {
                setLoading(false);
            }
        };

        fetchFinanceData();
    }, []);

    // Form state for Payment Entry
    interface PaymentFormData {
        customer_id?: string;
        invoice_id?: string;
        amount?: number;
        payment_mode?: string;
        payment_date?: string;
        reference?: string;
        remarks?: string;
    }

    interface FormErrors {
        [key: string]: string | undefined;
    }

    const defaultPaymentFormState: PaymentFormData = {
        customer_id: "",
        invoice_id: "",
        amount: 0,
        payment_mode: "NEFT/RTGS",
        payment_date: new Date().toISOString().slice(0, 10),
        reference: "",
        remarks: "",
    };

    const [formData, setFormData] = useState<PaymentFormData>(defaultPaymentFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleFormChange = (field: keyof PaymentFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const validatePaymentForm = (): boolean => {
        const errors: FormErrors = {};
        if (!formData.customer_id) errors.customer_id = "Select customer";
        if (!formData.invoice_id) errors.invoice_id = "Select invoice";
        if (!formData.amount || formData.amount <= 0) errors.amount = "Enter valid amount";
        if (!formData.payment_mode) errors.payment_mode = "Select payment mode";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validatePaymentForm()) return;

        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("Submitting Payment:", formData);

        setIsSubmitting(false);
        setIsPaymentModalOpen(false);
        setFormData(defaultPaymentFormState);
        setFormErrors({});
    };

    // Calculate KPIs
    const kpis = useMemo(() => {
        const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.amount, 0);
        const totalReceived = invoices.reduce((acc, inv) => acc + inv.paid_amount, 0);
        const totalOutstanding = invoices.reduce((acc, inv) => acc + inv.balance, 0);
        const overdueAmount = invoices
            .filter(inv => inv.status === "overdue")
            .reduce((acc, inv) => acc + inv.balance, 0);
        const collectionRate = totalInvoiced > 0 ? ((totalReceived / totalInvoiced) * 100).toFixed(1) : "0";
        const overdueCount = invoices.filter(inv => inv.status === "overdue").length;

        return {
            totalInvoiced,
            totalReceived,
            totalOutstanding,
            overdueAmount,
            collectionRate,
            overdueCount,
        };
    }, [invoices]);

    // KPI Cards
    const kpiCards: KPICardData[] = [
        {
            id: "total-invoiced",
            label: "Total Invoiced",
            value: `₹${(kpis.totalInvoiced / 100000).toFixed(1)}L`,
            icon: Receipt,
            color: "blue",
            details: [
                { label: "This month", value: `₹${kpis.totalInvoiced.toLocaleString()}` },
            ],
        },
        {
            id: "collected",
            label: "Collected",
            value: `₹${(kpis.totalReceived / 100000).toFixed(1)}L`,
            icon: BanknoteIcon,
            color: "green",
            progress: parseFloat(kpis.collectionRate),
            details: [
                { label: "Collection rate", value: `${kpis.collectionRate}%` },
            ],
        },
        {
            id: "outstanding",
            label: "Outstanding",
            value: `₹${(kpis.totalOutstanding / 100000).toFixed(1)}L`,
            icon: Wallet,
            color: "orange",
            details: [
                { label: "Pending collection", value: `₹${kpis.totalOutstanding.toLocaleString()}` },
            ],
        },
        {
            id: "overdue",
            label: "Overdue",
            value: `₹${(kpis.overdueAmount / 100000).toFixed(1)}L`,
            icon: AlertTriangle,
            color: "red",
            details: [
                { label: "Overdue invoices", value: kpis.overdueCount },
            ],
        },
    ];

    // Filter invoices
    const filteredInvoices = useMemo(() => {
        return invoices.filter(inv => {
            const matchesSearch =
                inv.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
                inv.customer_name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [invoices, searchQuery, statusFilter]);

    // Invoice columns
    const invoiceColumns: Column<Invoice>[] = [
        {
            key: "invoice_no",
            header: "Invoice",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-mono text-amber-400">{row.invoice_no}</div>
                    <div className="text-xs text-white/40">{row.dispatch_id}</div>
                </div>
            ),
        },
        {
            key: "customer_name",
            header: "Customer",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-medium text-white">{row.customer_name}</div>
                    <div className="text-xs text-white/40">{row.customer_code}</div>
                </div>
            ),
        },
        {
            key: "invoice_date",
            header: "Date",
            sortable: true,
            render: (row) => (
                <div className="text-sm text-white/70">
                    {new Date(row.invoice_date).toLocaleDateString("en-IN")}
                </div>
            ),
        },
        {
            key: "due_date",
            header: "Due Date",
            sortable: true,
            render: (row) => {
                const isOverdue = new Date(row.due_date) < new Date() && row.balance > 0;
                return (
                    <div className={`text-sm ${isOverdue ? "text-red-400" : "text-white/70"}`}>
                        {new Date(row.due_date).toLocaleDateString("en-IN")}
                    </div>
                );
            },
        },
        {
            key: "amount",
            header: "Amount",
            sortable: true,
            render: (row) => (
                <div className="font-bold text-white">₹{row.amount.toLocaleString()}</div>
            ),
        },
        {
            key: "balance",
            header: "Balance",
            sortable: true,
            render: (row) => (
                <div className={`font-bold ${row.balance > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                    ₹{row.balance.toLocaleString()}
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            sortable: true,
            render: (row) => {
                const config = paymentStatusConfig[row.status];
                const Icon = config.icon;
                return (
                    <span
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium"
                        style={{ background: config.bg, color: config.color }}
                    >
                        <Icon className="w-3 h-3" />
                        {config.label}
                    </span>
                );
            },
        },
        {
            key: "actions",
            header: "Actions",
            render: (row) => (
                <div className="flex gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-emerald-400">
                        <IndianRupee className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-400">
                        <Download className="w-3.5 h-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    // Payment columns
    const paymentColumns: Column<Payment>[] = [
        {
            key: "payment_no",
            header: "Payment ID",
            render: (row) => <span className="font-mono text-emerald-400">{row.payment_no}</span>,
        },
        {
            key: "customer_name",
            header: "Customer",
            render: (row) => <span className="text-white">{row.customer_name}</span>,
        },
        {
            key: "invoice_no",
            header: "Invoice",
            render: (row) => <span className="text-white/70">{row.invoice_no}</span>,
        },
        {
            key: "payment_date",
            header: "Date",
            render: (row) => (
                <span className="text-white/70">
                    {new Date(row.payment_date).toLocaleDateString("en-IN")}
                </span>
            ),
        },
        {
            key: "amount",
            header: "Amount",
            render: (row) => (
                <span className="font-bold text-emerald-400">₹{row.amount.toLocaleString()}</span>
            ),
        },
        {
            key: "payment_mode",
            header: "Mode",
            render: (row) => (
                <span className="px-2 py-1 rounded bg-white/10 text-xs text-white/70">
                    {row.payment_mode}
                </span>
            ),
        },
        {
            key: "reference",
            header: "Reference",
            render: (row) => <span className="text-xs text-white/50">{row.reference}</span>,
        },
    ];

    return (
        <>
            <Helmet>
                <title>Finance | Industrial Intelligence</title>
            </Helmet>

            <div className="fixed inset-0 pointer-events-none">
                <IntelligenceGrid />
                <CinematicLight />
            </div>

            <HUDNavbar />

            <main className="relative z-10 pt-24 pb-16 min-h-screen">
                <div className="container px-4 md:px-6 lg:px-8 mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <Link to="/">
                                <Button variant="ghost" size="sm" className="gap-2 text-white/60 hover:text-white">
                                    <ArrowLeft className="w-4 h-4" />
                                    Dashboard
                                </Button>
                            </Link>
                        </div>

                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold">
                                    <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                                        Finance & Accounts
                                    </span>
                                </h1>
                                <p className="text-white/60 mt-1">
                                    Invoices, payments & receivables management
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <Button variant="outline" className="gap-2 border-white/20 hover:bg-white/10">
                                    <Download className="w-4 h-4" />
                                    Export
                                </Button>
                                <Button
                                    className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                                >
                                    <Plus className="w-4 h-4" />
                                    Record Payment
                                </Button>
                            </div>
                        </div>
                    </motion.div>

                    {/* KPIs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <KPIGrid cards={kpiCards} columns={4} />
                    </motion.div>

                    {/* Revenue Flow Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
                    >
                        <GlassCard className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-white">Receivables Aging</h3>
                                <PieChart className="w-5 h-5 text-white/40" />
                            </div>
                            <div className="space-y-3">
                                {[
                                    { label: "0-30 Days", value: 145000, color: "#10b981" },
                                    { label: "31-60 Days", value: 45000, color: "#f59e0b" },
                                    { label: "61-90 Days", value: 80000, color: "#f97316" },
                                    { label: "90+ Days", value: 17000, color: "#ef4444" },
                                ].map((item) => (
                                    <div key={item.label} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-3 h-3 rounded"
                                                style={{ background: item.color }}
                                            />
                                            <span className="text-white/70 text-sm">{item.label}</span>
                                        </div>
                                        <span className="font-medium text-white">
                                            ₹{(item.value / 1000).toFixed(0)}K
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        <GlassCard className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-white">This Month Summary</h3>
                                <BarChart3 className="w-5 h-5 text-white/40" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-white/70">Invoices Generated</span>
                                    <div className="flex items-center gap-2">
                                        <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                                        <span className="font-bold text-emerald-400">
                                            ₹{(kpis.totalInvoiced / 100000).toFixed(1)}L
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-white/70">Payments Received</span>
                                    <div className="flex items-center gap-2">
                                        <ArrowUpRight className="w-4 h-4 text-blue-400" />
                                        <span className="font-bold text-blue-400">
                                            ₹{(kpis.totalReceived / 100000).toFixed(1)}L
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-white/70">Net Outstanding</span>
                                    <div className="flex items-center gap-2">
                                        <ArrowDownRight className="w-4 h-4 text-amber-400" />
                                        <span className="font-bold text-amber-400">
                                            ₹{(kpis.totalOutstanding / 100000).toFixed(1)}L
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* View Tabs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex gap-2 mb-6"
                    >
                        {[
                            { key: "invoices", label: "Invoices", icon: Receipt },
                            { key: "payments", label: "Payments", icon: BanknoteIcon },
                            { key: "ledger", label: "Customer Ledger", icon: FileText },
                        ].map((tab) => (
                            <Button
                                key={tab.key}
                                variant={activeView === tab.key ? "default" : "ghost"}
                                className={`gap-2 ${activeView === tab.key
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                    : "text-white/60 hover:text-white"
                                    }`}
                                onClick={() => setActiveView(tab.key as typeof activeView)}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </Button>
                        ))}
                    </motion.div>

                    {/* Status Filter */}
                    {activeView === "invoices" && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="flex flex-wrap gap-4 mb-6"
                        >
                            <div className="relative flex-1 min-w-[250px] max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                                <Input
                                    placeholder="Search invoices..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                                />
                            </div>

                            <div className="flex gap-2">
                                {Object.entries(paymentStatusConfig).map(([key, config]) => (
                                    <Button
                                        key={key}
                                        variant="ghost"
                                        size="sm"
                                        className={`${statusFilter === key
                                            ? "bg-white/10 text-white"
                                            : "text-white/50 hover:text-white"
                                            }`}
                                        onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
                                    >
                                        {config.label}
                                    </Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Main Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="p-6">
                            {activeView === "invoices" && (
                                <DataTable
                                    data={filteredInvoices}
                                    columns={invoiceColumns}
                                    searchable={false}
                                    pageSize={10}
                                    emptyMessage="No invoices found"
                                />
                            )}

                            {activeView === "payments" && (
                                <DataTable
                                    data={payments}
                                    columns={paymentColumns}
                                    searchable={true}
                                    pageSize={10}
                                    emptyMessage="No payments found"
                                />
                            )}

                            {activeView === "ledger" && (
                                <div className="text-center py-12">
                                    <FileText className="w-16 h-16 text-white/20 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-white mb-2">Customer Ledger</h3>
                                    <p className="text-white/50 mb-4">Select a customer to view their transaction ledger</p>
                                    <Button variant="outline" className="border-white/20">
                                        Select Customer
                                    </Button>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>
                </div>
            </main>

            <Footer />

            {/* Payment Entry Modal */}
            <FormModal
                isOpen={isPaymentModalOpen}
                onClose={() => {
                    setIsPaymentModalOpen(false);
                    setFormData(defaultPaymentFormState);
                    setFormErrors({});
                }}
                title="Record Payment"
                subtitle="Enter payment details"
                icon={<BanknoteIcon className="w-5 h-5" />}
                mode="add"
                onSubmit={handlePaymentSubmit}
                isSubmitting={isSubmitting}
                submitLabel="Record Payment"
                size="lg"
            >
                <div className="space-y-1">
                    <FormSection title="Payment Details" icon={<Wallet className="w-4 h-4" />} color="green">
                        <FormRow cols={2}>
                            <FormField label="Customer" required error={formErrors.customer_id}>
                                <select
                                    value={formData.customer_id || ""}
                                    onChange={(e) => handleFormChange("customer_id", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Customer...</option>
                                    {[...new Set(mockInvoices.map(inv => inv.customer_name))].map(cust => (
                                        <option key={cust} value={cust}>{cust}</option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Invoice" required error={formErrors.invoice_id}>
                                <select
                                    value={formData.invoice_id || ""}
                                    onChange={(e) => handleFormChange("invoice_id", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Invoice...</option>
                                    {mockInvoices
                                        .filter(inv => !formData.customer_id || inv.customer_name === formData.customer_id)
                                        .filter(inv => inv.balance > 0)
                                        .map(inv => (
                                            <option key={inv.id} value={inv.id}>
                                                {inv.invoice_no} - Balance: ₹{inv.balance.toLocaleString()}
                                            </option>
                                        ))}
                                </select>
                            </FormField>
                        </FormRow>
                        <FormRow cols={3}>
                            <FormField label="Amount" required error={formErrors.amount}>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={formData.amount || ""}
                                        onChange={(e) => handleFormChange("amount", parseInt(e.target.value) || 0)}
                                        placeholder="0"
                                        className="pl-7"
                                        required
                                    />
                                </div>
                            </FormField>
                            <FormField label="Payment Mode" required error={formErrors.payment_mode}>
                                <select
                                    value={formData.payment_mode || ""}
                                    onChange={(e) => handleFormChange("payment_mode", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="NEFT/RTGS">NEFT/RTGS</option>
                                    <option value="Cash">Cash</option>
                                    <option value="Cheque">Cheque</option>
                                    <option value="UPI">UPI</option>
                                    <option value="Credit Note">Credit Note</option>
                                </select>
                            </FormField>
                            <FormField label="Payment Date">
                                <Input
                                    type="date"
                                    value={formData.payment_date || new Date().toISOString().slice(0, 10)}
                                    onChange={(e) => handleFormChange("payment_date", e.target.value)}
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={2}>
                            <FormField label="Reference / Transaction ID">
                                <Input
                                    value={formData.reference || ""}
                                    onChange={(e) => handleFormChange("reference", e.target.value)}
                                    placeholder="UTR, Cheque No., etc."
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Remarks" icon={<FileText className="w-4 h-4" />} color="blue" collapsible defaultOpen={false}>
                        <FormRow cols={1}>
                            <FormField label="Notes">
                                <textarea
                                    value={formData.remarks || ""}
                                    onChange={(e) => handleFormChange("remarks", e.target.value)}
                                    className="w-full min-h-[60px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-y"
                                    placeholder="Additional notes..."
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>
        </>
    );
}

