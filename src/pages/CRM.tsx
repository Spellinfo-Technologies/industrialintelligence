import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Users,
    UserPlus,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Target,
    Phone,
    Mail,
    Calendar,
    MessageSquare,
    ChevronRight,
    Eye,
    Pencil,
    Plus,
    Search,
    Filter,
    Building,
    Globe,
    Clock,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Zap,
    BarChart3,
    PieChart,
    Activity,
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

// Lead sources
const leadSources = ["Website", "Referral", "Trade Show", "Cold Call", "LinkedIn", "Advertisement"];

// Lead status pipeline
const pipelineStages = [
    { key: "new", label: "New Leads", color: "#3b82f6" },
    { key: "contacted", label: "Contacted", color: "#8b5cf6" },
    { key: "qualified", label: "Qualified", color: "#f59e0b" },
    { key: "proposal", label: "Proposal Sent", color: "#ec4899" },
    { key: "negotiation", label: "Negotiation", color: "#06b6d4" },
    { key: "won", label: "Won", color: "#10b981" },
    { key: "lost", label: "Lost", color: "#ef4444" },
];

// Lead interface
interface Lead {
    id: string;
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    source: string;
    stage: string;
    value: number;
    probability: number;
    assigned_to: string;
    last_contact: string;
    next_followup: string;
    notes: string;
    created_at: string;
}

// Mock leads data
const mockLeads: Lead[] = [
    {
        id: "1",
        company_name: "ABC Pharmaceuticals",
        contact_name: "Dr. Ramesh Patel",
        email: "ramesh@abcpharma.com",
        phone: "+91 98765 43210",
        source: "Trade Show",
        stage: "proposal",
        value: 500000,
        probability: 60,
        assigned_to: "Sales Team A",
        last_contact: "2024-12-25",
        next_followup: "2024-12-28",
        notes: "Interested in bulk packaging solutions",
        created_at: "2024-12-01",
    },
    {
        id: "2",
        company_name: "Fresh Foods Ltd",
        contact_name: "Priya Menon",
        email: "priya@freshfoods.in",
        phone: "+91 98765 43211",
        source: "LinkedIn",
        stage: "qualified",
        value: 320000,
        probability: 40,
        assigned_to: "Sales Team B",
        last_contact: "2024-12-26",
        next_followup: "2024-12-29",
        notes: "Food-grade packaging inquiry",
        created_at: "2024-12-10",
    },
    {
        id: "3",
        company_name: "Tech Parts Inc",
        contact_name: "Suresh Kumar",
        email: "suresh@techparts.com",
        phone: "+91 98765 43212",
        source: "Website",
        stage: "new",
        value: 180000,
        probability: 20,
        assigned_to: "Unassigned",
        last_contact: "2024-12-27",
        next_followup: "2024-12-30",
        notes: "Enquiry from website form",
        created_at: "2024-12-27",
    },
    {
        id: "4",
        company_name: "Global Export Co",
        contact_name: "Ahmed Khan",
        email: "ahmed@globalexport.in",
        phone: "+91 98765 43213",
        source: "Referral",
        stage: "negotiation",
        value: 750000,
        probability: 75,
        assigned_to: "Sales Team A",
        last_contact: "2024-12-24",
        next_followup: "2024-12-27",
        notes: "Export-quality boxes for international shipment",
        created_at: "2024-11-15",
    },
    {
        id: "5",
        company_name: "MediCare Supplies",
        contact_name: "Dr. Anita Rao",
        email: "anita@medicare.com",
        phone: "+91 98765 43214",
        source: "Cold Call",
        stage: "won",
        value: 420000,
        probability: 100,
        assigned_to: "Sales Team B",
        last_contact: "2024-12-20",
        next_followup: "",
        notes: "Deal closed - First order placed",
        created_at: "2024-10-05",
    },
];

// Opportunity interface
interface Opportunity {
    id: string;
    name: string;
    customer: string;
    stage: string;
    value: number;
    probability: number;
    expected_close: string;
}

// Mock opportunities
const mockOpportunities: Opportunity[] = [
    { id: "1", name: "Bulk Packaging Deal", customer: "ABC Pharma", stage: "proposal", value: 500000, probability: 60, expected_close: "2025-01-15" },
    { id: "2", name: "Annual Contract", customer: "Fresh Foods", stage: "negotiation", value: 850000, probability: 70, expected_close: "2025-01-20" },
    { id: "3", name: "New Product Launch", customer: "Tech Parts", stage: "qualified", value: 280000, probability: 30, expected_close: "2025-02-01" },
    { id: "4", name: "Export Order", customer: "Global Export", stage: "proposal", value: 620000, probability: 50, expected_close: "2025-01-25" },
];

export default function CRM() {
    const [activeView, setActiveView] = useState<"leads" | "pipeline" | "opportunities">("leads");
    const [searchQuery, setSearchQuery] = useState("");
    const [stageFilter, setStageFilter] = useState<string>("all");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    interface LeadFormData {
        company_name?: string;
        contact_name?: string;
        email?: string;
        phone?: string;
        source?: string;
        stage?: string;
        value?: number;
        probability?: number;
        assigned_to?: string;
        next_followup?: string;
        notes?: string;
    }

    interface FormErrors {
        [key: string]: string | undefined;
    }

    const defaultLeadFormState: LeadFormData = {
        company_name: "",
        contact_name: "",
        email: "",
        phone: "",
        source: "",
        stage: "new",
        value: 0,
        probability: 20,
        assigned_to: "",
        next_followup: "",
        notes: "",
    };

    const [formData, setFormData] = useState<LeadFormData>(defaultLeadFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    // Form handlers
    const handleFormChange = (field: keyof LeadFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const validateForm = (): boolean => {
        const errors: FormErrors = {};
        if (!formData.company_name?.trim()) errors.company_name = "Company name is required";
        if (!formData.contact_name?.trim()) errors.contact_name = "Contact name is required";
        if (!formData.phone?.trim()) errors.phone = "Phone is required";
        if (!formData.source) errors.source = "Source is required";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("Submitting Lead:", formData);

        setIsSubmitting(false);
        setIsAddModalOpen(false);
        setFormData(defaultLeadFormState);
        setFormErrors({});
    };

    // Calculate KPIs
    const kpis = useMemo(() => {
        const totalLeads = mockLeads.length;
        const newLeads = mockLeads.filter(l => l.stage === "new").length;
        const wonDeals = mockLeads.filter(l => l.stage === "won").length;
        const pipelineValue = mockLeads.filter(l => !["won", "lost"].includes(l.stage))
            .reduce((acc, l) => acc + l.value, 0);
        const weightedValue = mockLeads.filter(l => !["won", "lost"].includes(l.stage))
            .reduce((acc, l) => acc + (l.value * l.probability / 100), 0);
        const conversionRate = totalLeads > 0 ? ((wonDeals / totalLeads) * 100).toFixed(1) : "0";

        return {
            totalLeads,
            newLeads,
            wonDeals,
            pipelineValue,
            weightedValue,
            conversionRate,
        };
    }, []);

    // KPI Cards
    const kpiCards: KPICardData[] = [
        {
            id: "pipeline-value",
            label: "Pipeline Value",
            value: `₹${(kpis.pipelineValue / 100000).toFixed(1)}L`,
            icon: TrendingUp,
            color: "green",
            details: [
                { label: "Active opportunities", value: kpis.pipelineValue },
            ],
        },
        {
            id: "total-leads",
            label: "Total Leads",
            value: kpis.totalLeads,
            icon: Users,
            color: "blue",
            progress: 100,
            details: [
                { label: "All time leads", value: kpis.totalLeads },
            ],
        },
        {
            id: "conversion-rate",
            label: "Conversion Rate",
            value: `${kpis.conversionRate}%`,
            icon: Target,
            color: "purple",
            progress: parseFloat(kpis.conversionRate),
            details: [
                { label: "Leads to deals", value: `${kpis.conversionRate}%` },
            ],
        },
        {
            id: "weighted-value",
            label: "Weighted Value",
            value: `₹${(kpis.weightedValue / 100000).toFixed(1)}L`,
            icon: BarChart3,
            color: "orange",
            details: [
                { label: "Probability adjusted", value: kpis.weightedValue },
            ],
        },
    ];

    // Filter leads
    const filteredLeads = useMemo(() => {
        return mockLeads.filter(lead => {
            const matchesSearch =
                lead.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.contact_name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStage = stageFilter === "all" || lead.stage === stageFilter;
            return matchesSearch && matchesStage;
        });
    }, [searchQuery, stageFilter]);

    // Leads by stage for pipeline view
    const leadsByStage = useMemo(() => {
        return pipelineStages.map(stage => ({
            ...stage,
            leads: mockLeads.filter(l => l.stage === stage.key),
            value: mockLeads.filter(l => l.stage === stage.key).reduce((acc, l) => acc + l.value, 0),
        }));
    }, []);

    // Table columns
    const columns: Column<Lead>[] = [
        {
            key: "company_name",
            header: "Company",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-medium text-white">{row.company_name}</div>
                    <div className="text-xs text-white/50">{row.contact_name}</div>
                </div>
            ),
        },
        {
            key: "source",
            header: "Source",
            render: (row) => (
                <span className="text-xs px-2 py-1 rounded bg-white/10 text-white/70">
                    {row.source}
                </span>
            ),
        },
        {
            key: "stage",
            header: "Stage",
            sortable: true,
            render: (row) => {
                const stage = pipelineStages.find(s => s.key === row.stage);
                return (
                    <span
                        className="px-2 py-1 rounded text-xs font-medium"
                        style={{ background: `${stage?.color}20`, color: stage?.color }}
                    >
                        {stage?.label}
                    </span>
                );
            },
        },
        {
            key: "value",
            header: "Value",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-medium text-emerald-400">₹{row.value.toLocaleString()}</div>
                    <div className="text-xs text-white/40">{row.probability}% prob.</div>
                </div>
            ),
        },
        {
            key: "next_followup",
            header: "Next Follow-up",
            render: (row) => row.next_followup ? (
                <div className="text-xs">
                    <div className="text-amber-400">{new Date(row.next_followup).toLocaleDateString("en-IN")}</div>
                </div>
            ) : <span className="text-white/30">—</span>,
        },
        {
            key: "assigned_to",
            header: "Assigned",
            render: (row) => <span className="text-white/70 text-sm">{row.assigned_to}</span>,
        },
        {
            key: "actions",
            header: "Actions",
            render: (row) => (
                <div className="flex gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-400">
                        <Phone className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-emerald-400">
                        <MessageSquare className="w-3.5 h-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Helmet>
                <title>CRM | Industrial Intelligence</title>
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
                                    <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
                                        CRM Pipeline
                                    </span>
                                </h1>
                                <p className="text-white/60 mt-1">
                                    Lead management, opportunities & customer relationships
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                                >
                                    <UserPlus className="w-4 h-4" />
                                    Add Lead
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

                    {/* View Tabs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="flex gap-2 mb-6"
                    >
                        {[
                            { key: "leads", label: "All Leads", icon: Users },
                            { key: "pipeline", label: "Pipeline View", icon: Activity },
                            { key: "opportunities", label: "Opportunities", icon: Target },
                        ].map((tab) => (
                            <Button
                                key={tab.key}
                                variant={activeView === tab.key ? "default" : "ghost"}
                                className={`gap-2 ${activeView === tab.key
                                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                    : "text-white/60 hover:text-white"
                                    }`}
                                onClick={() => setActiveView(tab.key as typeof activeView)}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </Button>
                        ))}
                    </motion.div>

                    {/* Main Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        {activeView === "leads" && (
                            <>
                                {/* Filters */}
                                <div className="flex flex-wrap gap-4 mb-6">
                                    <div className="relative flex-1 min-w-[250px] max-w-md">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                                        <Input
                                            placeholder="Search leads..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                                        />
                                    </div>
                                </div>

                                <GlassCard className="p-6">
                                    <DataTable
                                        data={filteredLeads}
                                        columns={columns}
                                        searchable={false}
                                        pageSize={10}
                                        emptyMessage="No leads found"
                                    />
                                </GlassCard>
                            </>
                        )}

                        {activeView === "pipeline" && (
                            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
                                {leadsByStage.map((stage) => (
                                    <GlassCard key={stage.key} className="p-4">
                                        <div
                                            className="h-1 rounded mb-3"
                                            style={{ background: stage.color }}
                                        />
                                        <div className="flex justify-between items-center mb-3">
                                            <h3 className="font-medium text-white text-sm">{stage.label}</h3>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                                                {stage.leads.length}
                                            </span>
                                        </div>
                                        <div className="text-lg font-bold text-emerald-400 mb-4">
                                            ₹{(stage.value / 1000).toFixed(0)}K
                                        </div>
                                        <div className="space-y-2">
                                            {stage.leads.slice(0, 3).map((lead) => (
                                                <div
                                                    key={lead.id}
                                                    className="p-2 bg-white/5 rounded border border-white/10 hover:border-white/20 transition-colors cursor-pointer"
                                                >
                                                    <div className="text-sm text-white font-medium truncate">
                                                        {lead.company_name}
                                                    </div>
                                                    <div className="text-xs text-white/50">
                                                        ₹{(lead.value / 1000).toFixed(0)}K
                                                    </div>
                                                </div>
                                            ))}
                                            {stage.leads.length > 3 && (
                                                <div className="text-xs text-center text-white/40 pt-1">
                                                    +{stage.leads.length - 3} more
                                                </div>
                                            )}
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        )}

                        {activeView === "opportunities" && (
                            <GlassCard className="p-6">
                                <h3 className="text-lg font-semibold text-white mb-4">
                                    Active Opportunities ({mockOpportunities.length})
                                </h3>
                                <div className="space-y-4">
                                    {mockOpportunities.map((opp) => {
                                        const stage = pipelineStages.find(s => s.key === opp.stage);
                                        return (
                                            <div
                                                key={opp.id}
                                                className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:border-purple-500/30 transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div
                                                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                                                        style={{ background: `${stage?.color}20` }}
                                                    >
                                                        <Target className="w-6 h-6" style={{ color: stage?.color }} />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-white">{opp.name}</div>
                                                        <div className="text-sm text-white/50">{opp.customer}</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-8">
                                                    <div className="text-center">
                                                        <div className="text-sm text-white/40">Value</div>
                                                        <div className="text-lg font-bold text-emerald-400">
                                                            ₹{(opp.value / 1000).toFixed(0)}K
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-sm text-white/40">Probability</div>
                                                        <div className="text-lg font-bold text-amber-400">
                                                            {opp.probability}%
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-sm text-white/40">Expected Close</div>
                                                        <div className="text-white/70">
                                                            {new Date(opp.expected_close).toLocaleDateString("en-IN")}
                                                        </div>
                                                    </div>
                                                    <Button variant="ghost" size="sm">
                                                        <ChevronRight className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </GlassCard>
                        )}
                    </motion.div>
                </div>
            </main>

            <Footer />

            {/* Lead Entry Modal */}
            <FormModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setSelectedLead(null);
                    setFormData(defaultLeadFormState);
                    setFormErrors({});
                }}
                title={selectedLead ? `Edit: ${selectedLead.company_name}` : "Add New Lead"}
                subtitle={selectedLead ? selectedLead.contact_name : "Create lead record"}
                icon={<UserPlus className="w-5 h-5" />}
                mode={selectedLead ? "edit" : "add"}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                submitLabel={selectedLead ? "Update Lead" : "Add Lead"}
                size="lg"
            >
                <div className="space-y-1">
                    <FormSection title="Company Information" icon={<Building className="w-4 h-4" />} color="purple">
                        <FormRow cols={2}>
                            <FormField label="Company Name" required error={formErrors.company_name}>
                                <Input
                                    value={formData.company_name || ""}
                                    onChange={(e) => handleFormChange("company_name", e.target.value)}
                                    placeholder="Company name"
                                    required
                                />
                            </FormField>
                            <FormField label="Contact Person" required error={formErrors.contact_name}>
                                <Input
                                    value={formData.contact_name || ""}
                                    onChange={(e) => handleFormChange("contact_name", e.target.value)}
                                    placeholder="Contact name"
                                    required
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={3}>
                            <FormField label="Email">
                                <Input
                                    type="email"
                                    value={formData.email || ""}
                                    onChange={(e) => handleFormChange("email", e.target.value)}
                                    placeholder="email@company.com"
                                />
                            </FormField>
                            <FormField label="Phone" required error={formErrors.phone}>
                                <Input
                                    value={formData.phone || ""}
                                    onChange={(e) => handleFormChange("phone", e.target.value)}
                                    placeholder="+91 XXXXX XXXXX"
                                    required
                                />
                            </FormField>
                            <FormField label="Source" required error={formErrors.source}>
                                <select
                                    value={formData.source || ""}
                                    onChange={(e) => handleFormChange("source", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Source...</option>
                                    {leadSources.map(src => (
                                        <option key={src} value={src}>{src}</option>
                                    ))}
                                </select>
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Opportunity Details" icon={<Target className="w-4 h-4" />} color="green">
                        <FormRow cols={4}>
                            <FormField label="Stage">
                                <select
                                    value={formData.stage || "new"}
                                    onChange={(e) => handleFormChange("stage", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                >
                                    {pipelineStages.map(stage => (
                                        <option key={stage.key} value={stage.key}>{stage.label}</option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Estimated Value">
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={formData.value || ""}
                                        onChange={(e) => handleFormChange("value", parseInt(e.target.value) || 0)}
                                        placeholder="0"
                                        className="pl-7"
                                    />
                                </div>
                            </FormField>
                            <FormField label="Probability (%)">
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={formData.probability || 20}
                                    onChange={(e) => handleFormChange("probability", parseInt(e.target.value) || 0)}
                                />
                            </FormField>
                            <FormField label="Assigned To">
                                <select
                                    value={formData.assigned_to || ""}
                                    onChange={(e) => handleFormChange("assigned_to", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                >
                                    <option value="">Unassigned</option>
                                    <option value="Sales Team A">Sales Team A</option>
                                    <option value="Sales Team B">Sales Team B</option>
                                </select>
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Follow-up" icon={<Calendar className="w-4 h-4" />} color="blue" collapsible defaultOpen={false}>
                        <FormRow cols={2}>
                            <FormField label="Next Follow-up Date">
                                <Input
                                    type="date"
                                    value={formData.next_followup || ""}
                                    onChange={(e) => handleFormChange("next_followup", e.target.value)}
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={1}>
                            <FormField label="Notes">
                                <textarea
                                    value={formData.notes || ""}
                                    onChange={(e) => handleFormChange("notes", e.target.value)}
                                    className="w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-y"
                                    placeholder="Additional notes about this lead..."
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>
        </>
    );
}

