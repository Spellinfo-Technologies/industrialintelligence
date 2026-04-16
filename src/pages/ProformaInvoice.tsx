import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    FileText,
    Plus,
    Eye,
    Download,
    Copy,
    Send,
    Printer,
    Search,
    Calendar,
    Building,
    Package,
    DollarSign,
    CheckCircle2,
    Clock,
    XCircle,
    AlertTriangle,
    Edit,
    Trash2,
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
import { proformaApi } from "@/lib/api-client";

// PI Status config
const statusConfig = {
    draft: { label: "Draft", color: "#6b7280", bg: "rgba(107, 114, 128, 0.15)", icon: Edit },
    sent: { label: "Sent", color: "#3b82f6", bg: "rgba(59, 130, 246, 0.15)", icon: Send },
    accepted: { label: "Accepted", color: "#10b981", bg: "rgba(16, 185, 129, 0.15)", icon: CheckCircle2 },
    rejected: { label: "Rejected", color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", icon: XCircle },
    expired: { label: "Expired", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", icon: Clock },
    converted: { label: "Converted", color: "#8b5cf6", bg: "rgba(139, 92, 246, 0.15)", icon: CheckCircle2 },
};

// Proforma Invoice interface
interface ProformaInvoice {
    id: string;
    pi_no: string;
    customer_name: string;
    customer_code: string;
    pi_date: string;
    valid_until: string;
    total_amount: number;
    tax_amount: number;
    grand_total: number;
    status: keyof typeof statusConfig;
    items_count: number;
    created_by: string;
    notes: string;
}

// Fallback proforma invoices
const fallbackProformas: ProformaInvoice[] = [
    {
        id: "1",
        pi_no: "PI-2024-001",
        customer_name: "ABC Pharmaceuticals",
        customer_code: "CUST001",
        pi_date: "2024-12-20",
        valid_until: "2025-01-20",
        total_amount: 250000,
        tax_amount: 45000,
        grand_total: 295000,
        status: "sent",
        items_count: 5,
        created_by: "Admin",
        notes: "Bulk packaging order enquiry",
    },
    {
        id: "2",
        pi_no: "PI-2024-002",
        customer_name: "Fresh Foods Ltd",
        customer_code: "CUST002",
        pi_date: "2024-12-22",
        valid_until: "2025-01-22",
        total_amount: 180000,
        tax_amount: 32400,
        grand_total: 212400,
        status: "accepted",
        items_count: 3,
        created_by: "Sales Team",
        notes: "Food-grade boxes confirmed",
    },
    {
        id: "3",
        pi_no: "PI-2024-003",
        customer_name: "Tech Parts Inc",
        customer_code: "CUST003",
        pi_date: "2024-12-25",
        valid_until: "2025-01-25",
        total_amount: 95000,
        tax_amount: 17100,
        grand_total: 112100,
        status: "draft",
        items_count: 2,
        created_by: "Admin",
        notes: "Pending review",
    },
    {
        id: "4",
        pi_no: "PI-2024-004",
        customer_name: "Global Export Co",
        customer_code: "CUST004",
        pi_date: "2024-11-15",
        valid_until: "2024-12-15",
        total_amount: 320000,
        tax_amount: 57600,
        grand_total: 377600,
        status: "expired",
        items_count: 8,
        created_by: "Sales Team",
        notes: "Export order - validity lapsed",
    },
    {
        id: "5",
        pi_no: "PI-2024-005",
        customer_name: "MediCare Supplies",
        customer_code: "CUST005",
        pi_date: "2024-12-18",
        valid_until: "2025-01-18",
        total_amount: 145000,
        tax_amount: 26100,
        grand_total: 171100,
        status: "converted",
        items_count: 4,
        created_by: "Admin",
        notes: "Converted to Sales Order SO-2024-089",
    },
    {
        id: "6",
        pi_no: "PI-2024-006",
        customer_name: "Industrial Boxes Ltd",
        customer_code: "CUST006",
        pi_date: "2024-12-10",
        valid_until: "2025-01-10",
        total_amount: 420000,
        tax_amount: 75600,
        grand_total: 495600,
        status: "rejected",
        items_count: 6,
        created_by: "Sales Team",
        notes: "Customer went with competitor pricing",
    },
];

export default function ProformaInvoice() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [proformas, setProformas] = useState<ProformaInvoice[]>(fallbackProformas);
    const [loading, setLoading] = useState(true);

    // Fetch proformas from API
    useEffect(() => {
        const fetchProformas = async () => {
            setLoading(true);
            try {
                const response = await proformaApi.getAll();

                if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                    setProformas(response.data.map((pi: any) => ({
                        id: pi.id,
                        pi_no: pi.proformaNo || pi.pi_no || pi.id,
                        customer_name: pi.customer?.name || pi.customerName || '',
                        customer_code: pi.customer?.code || pi.customerCode || '',
                        pi_date: pi.createdAt || pi.pi_date || '',
                        valid_until: pi.validUntil || pi.valid_until || '',
                        total_amount: pi.subtotal || pi.total_amount || 0,
                        tax_amount: pi.taxAmount || pi.tax_amount || 0,
                        grand_total: pi.totalAmount || pi.grand_total || 0,
                        status: pi.status || 'draft',
                        items_count: pi.items?.length || pi.itemsCount || 0,
                        created_by: pi.createdBy?.name || pi.created_by || '',
                        notes: pi.notes || '',
                    })));
                } else {
                    setProformas(fallbackProformas);
                }
            } catch (error) {
                console.log('Using fallback proforma data');
                setProformas(fallbackProformas);
            } finally {
                setLoading(false);
            }
        };

        fetchProformas();
    }, []);

    // Form state
    interface PIFormData {
        customer_name?: string;
        valid_until?: string;
        notes?: string;
        // Line items would typically be an array, simplified for demo
    }

    interface FormErrors {
        [key: string]: string | undefined;
    }

    const defaultPIFormState: PIFormData = {
        customer_name: "",
        valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 30 days from now
        notes: "",
    };

    const [formData, setFormData] = useState<PIFormData>(defaultPIFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleFormChange = (field: keyof PIFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const validateForm = (): boolean => {
        const errors: FormErrors = {};
        if (!formData.customer_name?.trim()) errors.customer_name = "Customer is required";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("Submitting PI:", formData);

        setIsSubmitting(false);
        setIsModalOpen(false);
        setFormData(defaultPIFormState);
        setFormErrors({});
    };

    // Calculate KPIs
    const kpis = useMemo(() => {
        const total = proformas.length;
        const draft = proformas.filter(p => p.status === "draft").length;
        const sent = proformas.filter(p => p.status === "sent").length;
        const accepted = proformas.filter(p => p.status === "accepted").length;
        const converted = proformas.filter(p => p.status === "converted").length;
        const totalValue = proformas.reduce((acc, p) => acc + p.grand_total, 0);
        const acceptedValue = proformas
            .filter(p => ["accepted", "converted"].includes(p.status))
            .reduce((acc, p) => acc + p.grand_total, 0);
        const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : "0";

        return {
            total,
            draft,
            sent,
            accepted,
            converted,
            totalValue,
            acceptedValue,
            conversionRate,
        };
    }, [proformas]);

    // KPI Cards
    const kpiCards: KPICardData[] = [
        {
            id: "total-quotations",
            label: "Total Quotations",
            value: kpis.total,
            icon: FileText,
            color: "blue",
            progress: 100,
            details: [
                { label: "All proforma invoices", value: kpis.total },
            ],
        },
        {
            id: "pending-response",
            label: "Pending Response",
            value: kpis.sent,
            icon: Send,
            color: "orange",
            details: [
                { label: "Awaiting customer", value: kpis.sent },
            ],
        },
        {
            id: "accepted-value",
            label: "Accepted Value",
            value: `₹${(kpis.acceptedValue / 100000).toFixed(1)}L`,
            icon: CheckCircle2,
            color: "green",
            details: [
                { label: "Confirmed orders", value: `₹${kpis.acceptedValue.toLocaleString()}` },
            ],
        },
        {
            id: "conversion-rate",
            label: "Conversion Rate",
            value: `${kpis.conversionRate}%`,
            icon: DollarSign,
            color: "purple",
            progress: parseFloat(kpis.conversionRate),
            details: [
                { label: "PI to Order", value: `${kpis.conversionRate}%` },
            ],
        },
    ];

    // Filter proformas
    const filteredProformas = useMemo(() => {
        return mockProformas.filter(pi => {
            const matchesSearch =
                pi.pi_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
                pi.customer_name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === "all" || pi.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [searchQuery, statusFilter]);

    // Table columns
    const columns: Column<ProformaInvoice>[] = [
        {
            key: "pi_no",
            header: "PI Number",
            sortable: true,
            render: (row) => (
                <div className="font-mono text-cyan-400">{row.pi_no}</div>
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
            key: "pi_date",
            header: "Date",
            sortable: true,
            render: (row) => (
                <div className="text-sm text-white/70">
                    {new Date(row.pi_date).toLocaleDateString("en-IN")}
                </div>
            ),
        },
        {
            key: "valid_until",
            header: "Valid Until",
            sortable: true,
            render: (row) => {
                const isExpired = new Date(row.valid_until) < new Date();
                return (
                    <div className={`text-sm ${isExpired ? "text-red-400" : "text-white/70"}`}>
                        {new Date(row.valid_until).toLocaleDateString("en-IN")}
                    </div>
                );
            },
        },
        {
            key: "items_count",
            header: "Items",
            render: (row) => (
                <span className="px-2 py-1 rounded bg-white/10 text-xs text-white/70">
                    {row.items_count} items
                </span>
            ),
        },
        {
            key: "grand_total",
            header: "Amount",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-bold text-emerald-400">₹{row.grand_total.toLocaleString()}</div>
                    <div className="text-xs text-white/40">+GST ₹{row.tax_amount.toLocaleString()}</div>
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            sortable: true,
            render: (row) => {
                const config = statusConfig[row.status];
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
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View">
                        <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-400" title="Download PDF">
                        <Download className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-purple-400" title="Duplicate">
                        <Copy className="w-3.5 h-3.5" />
                    </Button>
                    {row.status === "draft" && (
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-emerald-400" title="Send">
                            <Send className="w-3.5 h-3.5" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Helmet>
                <title>Proforma Invoice | Industrial Intelligence</title>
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
                                    <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                                        Proforma Invoices
                                    </span>
                                </h1>
                                <p className="text-white/60 mt-1">
                                    Quotations, pricing & order management
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <Button variant="outline" className="gap-2 border-white/20 hover:bg-white/10">
                                    <Download className="w-4 h-4" />
                                    Export
                                </Button>
                                <Button
                                    className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                                    onClick={() => setIsModalOpen(true)}
                                >
                                    <Plus className="w-4 h-4" />
                                    Create PI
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

                    {/* Status Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-8"
                    >
                        {Object.entries(statusConfig).map(([key, config]) => {
                            const count = mockProformas.filter(p => p.status === key).length;
                            const Icon = config.icon;
                            return (
                                <GlassCard
                                    key={key}
                                    className={`p-3 cursor-pointer transition-all ${statusFilter === key ? "ring-2" : ""}`}
                                    style={{ "--ring-color": config.color } as React.CSSProperties}
                                    onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
                                >
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-8 h-8 rounded flex items-center justify-center"
                                            style={{ background: config.bg }}
                                        >
                                            <Icon className="w-4 h-4" style={{ color: config.color }} />
                                        </div>
                                        <div>
                                            <div className="text-lg font-bold text-white">{count}</div>
                                            <div className="text-xs text-white/50">{config.label}</div>
                                        </div>
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </motion.div>

                    {/* Filters */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex flex-wrap gap-4 mb-6"
                    >
                        <div className="relative flex-1 min-w-[250px] max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                            <Input
                                placeholder="Search proforma invoices..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                            />
                        </div>
                    </motion.div>

                    {/* Data Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                    >
                        <GlassCard className="p-6">
                            <DataTable
                                data={filteredProformas}
                                columns={columns}
                                searchable={false}
                                pageSize={10}
                                emptyMessage="No proforma invoices found"
                            />
                        </GlassCard>
                    </motion.div>
                </div>
            </main>

            <Footer />

            {/* PI Entry Modal */}
            <FormModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setFormData(defaultPIFormState);
                    setFormErrors({});
                }}
                title="Create Proforma Invoice"
                subtitle="Generate quotation"
                icon={<FileText className="w-5 h-5" />}
                mode="add"
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                submitLabel="Create PI"
                size="lg"
            >
                <div className="space-y-1">
                    <FormSection title="Customer Details" icon={<Building className="w-4 h-4" />} color="purple">
                        <FormRow cols={2}>
                            <FormField label="Customer" required error={formErrors.customer_name}>
                                <select
                                    value={formData.customer_name || ""}
                                    onChange={(e) => handleFormChange("customer_name", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Customer...</option>
                                    {[...new Set(mockProformas.map(p => p.customer_name))].map(cust => (
                                        <option key={cust} value={cust}>{cust}</option>
                                    ))}
                                    <option value="New Customer">+ New Customer</option>
                                </select>
                            </FormField>
                            <FormField label="Valid Until">
                                <Input
                                    type="date"
                                    value={formData.valid_until || ""}
                                    onChange={(e) => handleFormChange("valid_until", e.target.value)}
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Line Items" icon={<Package className="w-4 h-4" />} color="green">
                        <div className="text-center py-8 text-white/50">
                            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p className="text-sm">Line items will be added after creation</p>
                            <p className="text-xs mt-1">Select parts, quantities, and rates</p>
                        </div>
                    </FormSection>

                    <FormSection title="Notes" icon={<FileText className="w-4 h-4" />} color="blue" collapsible defaultOpen={false}>
                        <FormRow cols={1}>
                            <FormField label="Terms & Conditions / Notes">
                                <textarea
                                    value={formData.notes || ""}
                                    onChange={(e) => handleFormChange("notes", e.target.value)}
                                    className="w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-y"
                                    placeholder="Payment terms, delivery conditions, etc."
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>
        </>
    );
}

