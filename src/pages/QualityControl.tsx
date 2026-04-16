import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Clock,
    Target,
    Eye,
    Pencil,
    Plus,
    Download,
    Filter,
    Search,
    TrendingUp,
    TrendingDown,
    BarChart3,
    FileText,
    Camera,
    ThumbsUp,
    ThumbsDown,
    Ruler,
    Gauge,
    Scale,
    ListChecks,
    ShieldCheck,
    Play,
    Pause,
    RotateCcw,
    ChevronRight,
    Settings,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { qcApi } from "@/lib/api-client";

// UI Components
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField, ReadOnlyField, CalculatedField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// QC Test Categories
const testCategories = [
    { key: "dimensional", label: "Dimensional", icon: <Ruler className="w-4 h-4" />, color: "#3b82f6" },
    { key: "visual", label: "Visual", icon: <Eye className="w-4 h-4" />, color: "#8b5cf6" },
    { key: "structural", label: "Structural", icon: <Gauge className="w-4 h-4" />, color: "#f59e0b" },
    { key: "material", label: "Material", icon: <Scale className="w-4 h-4" />, color: "#10b981" },
    { key: "functional", label: "Functional", icon: <ListChecks className="w-4 h-4" />, color: "#ec4899" },
];

// Result status badges
const statusConfig = {
    passed: { label: "Passed", color: "#10b981", bg: "rgba(16, 185, 129, 0.15)", icon: CheckCircle2 },
    failed: { label: "Failed", color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", icon: XCircle },
    pending: { label: "Pending", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", icon: Clock },
    conditional: { label: "Conditional", color: "#8b5cf6", bg: "rgba(139, 92, 246, 0.15)", icon: AlertTriangle },
    retest: { label: "Retest Required", color: "#3b82f6", bg: "rgba(59, 130, 246, 0.15)", icon: RotateCcw },
};

// QC Result Interface (for local use)
interface QCResult {
    id: string;
    result_code: string;
    batch_id: string;
    batch_name: string;
    test_code: string;
    test_name: string;
    test_category: keyof typeof testCategories | string;
    stage: string;
    status: keyof typeof statusConfig;
    measured_value: number | null;
    target_min: number | null;
    target_max: number | null;
    unit: string;
    defects_found: number;
    sample_size: number;
    inspector: string;
    tested_at: string;
    remarks: string;
    approved_by: string | null;
    approved_at: string | null;
}

// QC Test Definition Interface
interface QCTest {
    id: string;
    test_code: string;
    test_name: string;
    category: string;
    measurement_type: "pass_fail" | "numeric" | "scale" | "checklist";
    min_value: number | null;
    max_value: number | null;
    unit: string;
    tolerance_percent: number;
    is_mandatory: boolean;
    is_active: boolean;
}

// Fallback QC Results Data
const fallbackQCResults: QCResult[] = [
    {
        id: "1",
        result_code: "QC-241227-001",
        batch_id: "BATCH-2024-001",
        batch_name: "Pharmaceutical Carton 200x150x100",
        test_code: "DIM-LEN",
        test_name: "Length Measurement",
        test_category: "dimensional",
        stage: "cutting",
        status: "passed",
        measured_value: 200.2,
        target_min: 199,
        target_max: 201,
        unit: "mm",
        defects_found: 0,
        sample_size: 10,
        inspector: "John Smith",
        tested_at: "2024-12-27T10:30:00",
        remarks: "Within tolerance",
        approved_by: "QC Manager",
        approved_at: "2024-12-27T11:00:00",
    },
    {
        id: "2",
        result_code: "QC-241227-002",
        batch_id: "BATCH-2024-002",
        batch_name: "Food Grade Box 300x200x150",
        test_code: "VIS-SRF",
        test_name: "Surface Quality",
        test_category: "visual",
        stage: "printing",
        status: "failed",
        measured_value: 4,
        target_min: 6,
        target_max: 10,
        unit: "scale",
        defects_found: 3,
        sample_size: 10,
        inspector: "Jane Doe",
        tested_at: "2024-12-27T11:15:00",
        remarks: "Print misalignment detected on 3 samples",
        approved_by: null,
        approved_at: null,
    },
    {
        id: "3",
        result_code: "QC-241227-003",
        batch_id: "BATCH-2024-003",
        batch_name: "E-commerce Mailer 250x180x80",
        test_code: "STR-BCT",
        test_name: "Box Compression Test",
        test_category: "structural",
        stage: "finish",
        status: "passed",
        measured_value: 450,
        target_min: 400,
        target_max: null,
        unit: "kgf",
        defects_found: 0,
        sample_size: 5,
        inspector: "Mike Wilson",
        tested_at: "2024-12-27T12:00:00",
        remarks: "Exceeds minimum BCT requirement",
        approved_by: "QC Manager",
        approved_at: "2024-12-27T12:30:00",
    },
];

// Fallback QC Tests
const fallbackQCTests: QCTest[] = [
    { id: "1", test_code: "DIM-LEN", test_name: "Length Measurement", category: "dimensional", measurement_type: "numeric", min_value: null, max_value: null, unit: "mm", tolerance_percent: 1, is_mandatory: true, is_active: true },
    { id: "2", test_code: "VIS-SRF", test_name: "Surface Quality", category: "visual", measurement_type: "scale", min_value: 6, max_value: 10, unit: "scale", tolerance_percent: 0, is_mandatory: true, is_active: true },
    { id: "3", test_code: "STR-BCT", test_name: "Box Compression Test", category: "structural", measurement_type: "numeric", min_value: 400, max_value: null, unit: "kgf", tolerance_percent: 5, is_mandatory: true, is_active: true },
];

export default function QualityControl() {
    const [selectedView, setSelectedView] = useState<"results" | "tests" | "pending">("results");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");
    const [isResultModalOpen, setIsResultModalOpen] = useState(false);
    const [isTestModalOpen, setIsTestModalOpen] = useState(false);
    const [selectedResult, setSelectedResult] = useState<QCResult | null>(null);
    const [selectedTest, setSelectedTest] = useState<QCTest | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // API state
    const [qcResults, setQcResults] = useState<QCResult[]>([]);
    const [qcTests, setQcTests] = useState<QCTest[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch QC data from API
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [resultsRes, testsRes] = await Promise.all([
                    qcApi.getResults(),
                    qcApi.getTests()
                ]);

                if (resultsRes.data && resultsRes.data.length > 0) {
                    setQcResults(resultsRes.data.map(r => ({
                        ...r,
                        batch_name: r.batch_name || '',
                        remarks: r.remarks || '',
                    })) as QCResult[]);
                } else {
                    setQcResults(fallbackQCResults);
                }

                if (testsRes.data && testsRes.data.length > 0) {
                    setQcTests(testsRes.data as QCTest[]);
                } else {
                    setQcTests(fallbackQCTests);
                }
            } catch (error) {
                console.log('Using fallback QC data');
                setQcResults(fallbackQCResults);
                setQcTests(fallbackQCTests);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Form state for QC Result
    interface QCResultFormData {
        batch_id?: string;
        test_code?: string;
        test_name?: string;
        test_category?: string;
        stage?: string;
        status?: string;
        measured_value?: number | null;
        target_min?: number | null;
        target_max?: number | null;
        unit?: string;
        defects_found?: number;
        sample_size?: number;
        inspector?: string;
        tested_at?: string;
        remarks?: string;
    }

    interface FormErrors {
        [key: string]: string | undefined;
    }

    const defaultQCResultFormState: QCResultFormData = {
        batch_id: "",
        test_code: "",
        test_name: "",
        test_category: "",
        stage: "",
        status: "",
        measured_value: null,
        target_min: null,
        target_max: null,
        unit: "",
        defects_found: 0,
        sample_size: 5,
        inspector: "",
        tested_at: new Date().toISOString().slice(0, 16),
        remarks: "",
    };

    const [formData, setFormData] = useState<QCResultFormData>(defaultQCResultFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    // Form state for Test Definition
    interface TestFormData {
        test_code?: string;
        test_name?: string;
        category?: string;
        measurement_type?: string;
        min_value?: number | null;
        max_value?: number | null;
        unit?: string;
        tolerance_percent?: number;
        is_mandatory?: boolean;
        is_active?: boolean;
    }

    const defaultTestFormState: TestFormData = {
        test_code: "",
        test_name: "",
        category: "",
        measurement_type: "numeric",
        min_value: null,
        max_value: null,
        unit: "",
        tolerance_percent: 0,
        is_mandatory: false,
        is_active: true,
    };

    const [testFormData, setTestFormData] = useState<TestFormData>(defaultTestFormState);

    // Form change handlers
    const handleFormChange = (field: keyof QCResultFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when field is updated
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const handleTestFormChange = (field: keyof TestFormData, value: any) => {
        setTestFormData(prev => ({ ...prev, [field]: value }));
    };

    // Validation
    const validateResultForm = (): boolean => {
        const errors: FormErrors = {};

        if (!formData.batch_id) {
            errors.batch_id = "Please select a batch";
        }
        if (!formData.test_code) {
            errors.test_code = "Please select a test";
        }
        if (!formData.inspector?.trim()) {
            errors.inspector = "Inspector name is required";
        }
        if (!formData.sample_size || formData.sample_size < 1) {
            errors.sample_size = "Sample size must be at least 1";
        }
        if (!formData.status) {
            errors.status = "Please select a status";
        }
        if (formData.defects_found && formData.sample_size && formData.defects_found > formData.sample_size) {
            errors.defects_found = "Defects cannot exceed sample size";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Submit handlers
    const handleResultSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateResultForm()) {
            return;
        }

        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        // For now, just log and close
        console.log("Submitting QC Result:", formData);

        setIsSubmitting(false);
        setIsResultModalOpen(false);
        setFormData(defaultQCResultFormState);
        setFormErrors({});
    };

    const handleTestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log("Submitting Test Definition:", testFormData);

        setIsSubmitting(false);
        setIsTestModalOpen(false);
        setTestFormData(defaultTestFormState);
    };

    // Calculate KPIs
    const kpis = useMemo(() => {
        const total = qcResults.length;
        const passed = qcResults.filter(r => r.status === "passed").length;
        const failed = qcResults.filter(r => r.status === "failed").length;
        const pending = qcResults.filter(r => r.status === "pending").length;
        const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : "0";
        const defects = qcResults.reduce((acc, r) => acc + r.defects_found, 0);
        const samples = qcResults.reduce((acc, r) => acc + r.sample_size, 0);
        const defectRate = samples > 0 ? ((defects / samples) * 100).toFixed(2) : "0";
        const awaitingApproval = qcResults.filter(r => !r.approved_by && r.status !== "pending").length;

        return {
            total,
            passed,
            failed,
            pending,
            passRate,
            defects,
            defectRate,
            awaitingApproval,
        };
    }, [qcResults]);

    // KPI Cards
    const kpiCards: KPICardData[] = [
        {
            id: "pass-rate",
            label: "Pass Rate",
            value: `${kpis.passRate}%`,
            icon: TrendingUp,
            color: "green",
            progress: parseFloat(kpis.passRate),
            details: [
                { label: "Passed", value: kpis.passed },
                { label: "Failed", value: kpis.failed },
            ],
        },
        {
            id: "tests-today",
            label: "Tests Today",
            value: kpis.total,
            icon: ClipboardCheck,
            color: "blue",
            progress: 100,
            details: [
                { label: "Pending", value: kpis.pending },
            ],
        },
        {
            id: "defect-rate",
            label: "Defect Rate",
            value: `${kpis.defectRate}%`,
            icon: AlertTriangle,
            color: "orange",
            progress: parseFloat(kpis.defectRate),
            details: [
                { label: "Defects Found", value: kpis.defects },
            ],
        },
        {
            id: "pending-approval",
            label: "Pending Approval",
            value: kpis.awaitingApproval,
            icon: Clock,
            color: "purple",
            details: [
                { label: "Awaiting QC Manager", value: kpis.awaitingApproval },
            ],
        },
    ];

    // Filter results
    const filteredResults = useMemo(() => {
        return qcResults.filter(result => {
            const matchesSearch =
                result.batch_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                result.batch_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                result.test_name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === "all" || result.status === statusFilter;
            const matchesCategory = categoryFilter === "all" || result.test_category === categoryFilter;
            return matchesSearch && matchesStatus && matchesCategory;
        });
    }, [qcResults, searchQuery, statusFilter, categoryFilter]);

    // Table columns for QC Results
    const resultColumns: Column<QCResult>[] = [
        {
            key: "result_code",
            header: "Result ID",
            sortable: true,
            render: (row) => (
                <div className="font-mono text-xs text-amber-400">{row.result_code}</div>
            ),
        },
        {
            key: "batch_id",
            header: "Batch",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-medium text-white/90">{row.batch_id}</div>
                    <div className="text-xs text-white/50 truncate max-w-[150px]">{row.batch_name}</div>
                </div>
            ),
        },
        {
            key: "test_name",
            header: "Test",
            sortable: true,
            render: (row) => {
                const cat = testCategories.find(c => c.key === row.test_category);
                return (
                    <div className="flex items-center gap-2">
                        <div
                            className="w-6 h-6 rounded flex items-center justify-center"
                            style={{ background: `${cat?.color || "#666"}20` }}
                        >
                            {cat?.icon}
                        </div>
                        <div>
                            <div className="text-sm text-white/90">{row.test_name}</div>
                            <div className="text-xs text-white/50">{row.test_code}</div>
                        </div>
                    </div>
                );
            },
        },
        {
            key: "measured_value",
            header: "Result",
            sortable: true,
            render: (row) => {
                if (row.measured_value === null) {
                    return <span className="text-white/40">—</span>;
                }
                const inRange = row.target_min !== null && row.target_max !== null
                    ? row.measured_value >= row.target_min && row.measured_value <= row.target_max
                    : row.target_min !== null
                        ? row.measured_value >= row.target_min
                        : true;
                return (
                    <div>
                        <div className={`font-bold ${inRange ? "text-emerald-400" : "text-red-400"}`}>
                            {row.measured_value} {row.unit}
                        </div>
                        {(row.target_min !== null || row.target_max !== null) && (
                            <div className="text-xs text-white/40">
                                Target: {row.target_min ?? "—"} - {row.target_max ?? "∞"} {row.unit}
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            key: "status",
            header: "Status",
            sortable: true,
            render: (row) => {
                const config = statusConfig[row.status];
                const Icon = config.icon;
                return (
                    <div
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium"
                        style={{ background: config.bg, color: config.color }}
                    >
                        <Icon className="w-3 h-3" />
                        {config.label}
                    </div>
                );
            },
        },
        {
            key: "inspector",
            header: "Inspector",
            render: (row) => (
                <div className="text-sm text-white/70">{row.inspector}</div>
            ),
        },
        {
            key: "tested_at",
            header: "Tested",
            sortable: true,
            render: (row) => (
                <div className="text-xs text-white/50">
                    {new Date(row.tested_at).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </div>
            ),
        },
        {
            key: "actions",
            header: "Actions",
            render: (row) => (
                <div className="flex gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => {
                            setSelectedResult(row);
                            setIsResultModalOpen(true);
                        }}
                    >
                        <Eye className="w-3.5 h-3.5" />
                    </Button>
                    {!row.approved_by && row.status !== "pending" && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-emerald-400 hover:text-emerald-300"
                            onClick={() => console.log("Approve", row.id)}
                        >
                            <ThumbsUp className="w-3.5 h-3.5" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    // Pending batches for QC
    const pendingBatches = [
        { id: "BATCH-2024-005", name: "Premium Carton 400x300x250", stage: "finish", pending_tests: 3 },
        { id: "BATCH-2024-006", name: "Industrial Box 500x400x300", stage: "finish", pending_tests: 4 },
        { id: "BATCH-2024-007", name: "Food Grade Container", stage: "printing", pending_tests: 2 },
    ];

    return (
        <>
            <Helmet>
                <title>Quality Control | Industrial Intelligence</title>
            </Helmet>

            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none">
                <IntelligenceGrid />
                <CinematicLight />
            </div>

            {/* Navigation */}
            <HUDNavbar />

            {/* Main Content */}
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
                                    <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                                        Quality Control
                                    </span>
                                </h1>
                                <p className="text-white/60 mt-1">
                                    Test management, results tracking & approval workflow
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    className="gap-2 border-white/20 hover:bg-white/10"
                                    onClick={() => setIsTestModalOpen(true)}
                                >
                                    <Settings className="w-4 h-4" />
                                    Manage Tests
                                </Button>
                                <Button
                                    className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                                    onClick={() => {
                                        setSelectedResult(null);
                                        setIsResultModalOpen(true);
                                    }}
                                >
                                    <Plus className="w-4 h-4" />
                                    New QC Entry
                                </Button>
                            </div>
                        </div>
                    </motion.div>

                    {/* KPI Grid */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <KPIGrid cards={kpiCards} columns={4} />
                    </motion.div>

                    {/* Status Summary Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8"
                    >
                        {Object.entries(statusConfig).map(([key, config]) => {
                            const count = qcResults.filter(r => r.status === key).length;
                            const Icon = config.icon;
                            return (
                                <GlassCard
                                    key={key}
                                    className={`p-4 cursor-pointer transition-all ${statusFilter === key ? "ring-2" : ""}`}
                                    style={{ "--ring-color": config.color } as React.CSSProperties}
                                    onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                                            style={{ background: config.bg }}
                                        >
                                            <Icon className="w-5 h-5" style={{ color: config.color }} />
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-white">{count}</div>
                                            <div className="text-xs text-white/50">{config.label}</div>
                                        </div>
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </motion.div>

                    {/* View Tabs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex gap-2 mb-6"
                    >
                        {[
                            { key: "results", label: "QC Results", icon: ClipboardCheck },
                            { key: "pending", label: "Pending Batches", icon: Clock },
                            { key: "tests", label: "Test Definitions", icon: ListChecks },
                        ].map((tab) => (
                            <Button
                                key={tab.key}
                                variant={selectedView === tab.key ? "default" : "ghost"}
                                className={`gap-2 ${selectedView === tab.key
                                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                    : "text-white/60 hover:text-white"
                                    }`}
                                onClick={() => setSelectedView(tab.key as typeof selectedView)}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </Button>
                        ))}
                    </motion.div>

                    {/* Filters */}
                    {selectedView === "results" && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="flex flex-wrap gap-4 mb-6"
                        >
                            <div className="relative flex-1 min-w-[250px] max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                                <Input
                                    placeholder="Search batch, test, or result code..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                                />
                            </div>

                            <div className="flex gap-2">
                                {testCategories.map((cat) => (
                                    <Button
                                        key={cat.key}
                                        variant="ghost"
                                        size="sm"
                                        className={`gap-1.5 ${categoryFilter === cat.key
                                            ? "bg-white/10 text-white"
                                            : "text-white/50 hover:text-white"
                                            }`}
                                        style={categoryFilter === cat.key ? { borderColor: cat.color } : {}}
                                        onClick={() => setCategoryFilter(categoryFilter === cat.key ? "all" : cat.key)}
                                    >
                                        {cat.icon}
                                        {cat.label}
                                    </Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Main Content Area */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="p-6">
                            {selectedView === "results" && (
                                <DataTable
                                    data={filteredResults}
                                    columns={resultColumns}
                                    searchable={false}
                                    pageSize={10}
                                    emptyMessage="No QC results found"
                                />
                            )}

                            {selectedView === "pending" && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-white mb-4">
                                        Batches Awaiting QC ({pendingBatches.length})
                                    </h3>
                                    {pendingBatches.map((batch) => (
                                        <div
                                            key={batch.id}
                                            className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:border-amber-500/30 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                                    <ShieldCheck className="w-6 h-6 text-amber-400" />
                                                </div>
                                                <div>
                                                    <div className="font-medium text-white">{batch.id}</div>
                                                    <div className="text-sm text-white/50">{batch.name}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-center">
                                                    <div className="text-sm text-white/40">Stage</div>
                                                    <div className="text-amber-400 capitalize">{batch.stage}</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm text-white/40">Pending Tests</div>
                                                    <div className="text-xl font-bold text-white">{batch.pending_tests}</div>
                                                </div>
                                                <Button
                                                    className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500"
                                                    onClick={() => {
                                                        setSelectedResult(null);
                                                        setIsResultModalOpen(true);
                                                    }}
                                                >
                                                    <Play className="w-4 h-4" />
                                                    Start QC
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {selectedView === "tests" && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold text-white">
                                            Test Definitions ({qcTests.length})
                                        </h3>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-2 border-white/20"
                                            onClick={() => {
                                                setSelectedTest(null);
                                                setIsTestModalOpen(true);
                                            }}
                                        >
                                            <Plus className="w-4 h-4" />
                                            Add Test
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {qcTests.map((test) => {
                                            const cat = testCategories.find(c => c.key === test.category);
                                            return (
                                                <div
                                                    key={test.id}
                                                    className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/20 transition-colors"
                                                >
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className="w-8 h-8 rounded flex items-center justify-center"
                                                                style={{ background: `${cat?.color || "#666"}20` }}
                                                            >
                                                                {cat?.icon}
                                                            </div>
                                                            <div>
                                                                <div className="font-medium text-white">{test.test_name}</div>
                                                                <div className="text-xs text-white/40">{test.test_code}</div>
                                                            </div>
                                                        </div>
                                                        {test.is_mandatory && (
                                                            <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400">
                                                                Required
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                                        <div>
                                                            <span className="text-white/40">Type:</span>{" "}
                                                            <span className="text-white/70 capitalize">{test.measurement_type.replace("_", " ")}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-white/40">Unit:</span>{" "}
                                                            <span className="text-white/70">{test.unit}</span>
                                                        </div>
                                                        {test.tolerance_percent > 0 && (
                                                            <div>
                                                                <span className="text-white/40">Tolerance:</span>{" "}
                                                                <span className="text-white/70">±{test.tolerance_percent}%</span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <span className={`${test.is_active ? "text-emerald-400" : "text-red-400"}`}>
                                                                {test.is_active ? "Active" : "Inactive"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>
                </div>
            </main>

            <Footer />

            {/* QC Result Entry Modal */}
            <FormModal
                isOpen={isResultModalOpen}
                onClose={() => {
                    setIsResultModalOpen(false);
                    setSelectedResult(null);
                    setFormData(defaultQCResultFormState);
                    setFormErrors({});
                }}
                title={selectedResult ? `Edit: ${selectedResult.result_code}` : "New QC Entry"}
                subtitle={selectedResult ? selectedResult.batch_name : "Record quality control test result"}
                icon={<ClipboardCheck className="w-5 h-5" />}
                mode={selectedResult ? "edit" : "add"}
                onSubmit={handleResultSubmit}
                isSubmitting={isSubmitting}
                submitLabel={selectedResult ? "Update Result" : "Submit QC Entry"}
                size="lg"
            >
                <div className="space-y-1">
                    <FormSection title="Test Information" icon={<Target className="w-4 h-4" />} color="purple">
                        <FormRow cols={2}>
                            <FormField label="Batch" required error={formErrors.batch_id}>
                                <select
                                    value={formData.batch_id || ""}
                                    onChange={(e) => handleFormChange("batch_id", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Batch...</option>
                                    {pendingBatches.map(b => (
                                        <option key={b.id} value={b.id}>{b.id} - {b.name}</option>
                                    ))}
                                    <option value="BATCH-2024-001">BATCH-2024-001 - Pharmaceutical Carton</option>
                                    <option value="BATCH-2024-002">BATCH-2024-002 - Food Grade Box</option>
                                    <option value="BATCH-2024-003">BATCH-2024-003 - E-commerce Mailer</option>
                                </select>
                            </FormField>
                            <FormField label="QC Test" required error={formErrors.test_code}>
                                <select
                                    value={formData.test_code || ""}
                                    onChange={(e) => {
                                        const test = qcTests.find(t => t.test_code === e.target.value);
                                        handleFormChange("test_code", e.target.value);
                                        if (test) {
                                            handleFormChange("test_name", test.test_name);
                                            handleFormChange("test_category", test.category);
                                        }
                                    }}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Test...</option>
                                    {qcTests.filter(t => t.is_active).map(test => (
                                        <option key={test.test_code} value={test.test_code}>
                                            {test.test_name} ({test.test_code})
                                        </option>
                                    ))}
                                </select>
                            </FormField>
                        </FormRow>
                        <FormRow cols={3}>
                            <FormField label="Stage">
                                <select
                                    value={formData.stage || ""}
                                    onChange={(e) => handleFormChange("stage", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                >
                                    <option value="">Select Stage...</option>
                                    <option value="corrugation">Corrugation</option>
                                    <option value="cutting">Cutting</option>
                                    <option value="creasing">Creasing</option>
                                    <option value="printing">Printing</option>
                                    <option value="slotting">Slotting</option>
                                    <option value="gluing">Gluing</option>
                                    <option value="stitching">Stitching</option>
                                    <option value="packing">Packing</option>
                                    <option value="finish">Finish</option>
                                </select>
                            </FormField>
                            <FormField label="Inspector" required error={formErrors.inspector}>
                                <Input
                                    value={formData.inspector || ""}
                                    onChange={(e) => handleFormChange("inspector", e.target.value)}
                                    placeholder="Inspector name"
                                    required
                                />
                            </FormField>
                            <FormField label="Test Date">
                                <Input
                                    type="datetime-local"
                                    value={formData.tested_at || new Date().toISOString().slice(0, 16)}
                                    onChange={(e) => handleFormChange("tested_at", e.target.value)}
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Test Results" icon={<Gauge className="w-4 h-4" />} color="green">
                        <FormRow cols={4}>
                            <FormField label="Measured Value" error={formErrors.measured_value}>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.measured_value ?? ""}
                                    onChange={(e) => handleFormChange("measured_value", e.target.value ? parseFloat(e.target.value) : null)}
                                    placeholder="Enter value"
                                />
                            </FormField>
                            <FormField label="Target Min">
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.target_min ?? ""}
                                    onChange={(e) => handleFormChange("target_min", e.target.value ? parseFloat(e.target.value) : null)}
                                    placeholder="Min value"
                                />
                            </FormField>
                            <FormField label="Target Max">
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.target_max ?? ""}
                                    onChange={(e) => handleFormChange("target_max", e.target.value ? parseFloat(e.target.value) : null)}
                                    placeholder="Max value"
                                />
                            </FormField>
                            <FormField label="Unit">
                                <Input
                                    value={formData.unit || ""}
                                    onChange={(e) => handleFormChange("unit", e.target.value)}
                                    placeholder="mm, gsm, etc."
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={3}>
                            <FormField label="Sample Size" required error={formErrors.sample_size}>
                                <Input
                                    type="number"
                                    min={1}
                                    value={formData.sample_size || ""}
                                    onChange={(e) => handleFormChange("sample_size", parseInt(e.target.value) || 0)}
                                    placeholder="Number of samples"
                                    required
                                />
                            </FormField>
                            <FormField label="Defects Found" error={formErrors.defects_found}>
                                <Input
                                    type="number"
                                    min={0}
                                    max={formData.sample_size || 999}
                                    value={formData.defects_found ?? ""}
                                    onChange={(e) => handleFormChange("defects_found", parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                />
                            </FormField>
                            <FormField label="Status" required error={formErrors.status}>
                                <select
                                    value={formData.status || ""}
                                    onChange={(e) => handleFormChange("status", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Status...</option>
                                    <option value="passed">✓ Passed</option>
                                    <option value="failed">✗ Failed</option>
                                    <option value="conditional">⚠ Conditional Pass</option>
                                    <option value="retest">↻ Retest Required</option>
                                </select>
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Remarks" icon={<FileText className="w-4 h-4" />} color="blue" collapsible defaultOpen={false}>
                        <FormRow cols={1}>
                            <FormField label="Notes / Observations">
                                <textarea
                                    value={formData.remarks || ""}
                                    onChange={(e) => handleFormChange("remarks", e.target.value)}
                                    className="w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-y"
                                    placeholder="Enter any additional observations or notes..."
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>

            {/* Test Definition Modal */}
            <FormModal
                isOpen={isTestModalOpen}
                onClose={() => {
                    setIsTestModalOpen(false);
                    setSelectedTest(null);
                }}
                title={selectedTest ? `Edit: ${selectedTest.test_name}` : "Add Test Definition"}
                subtitle="Configure QC test parameters"
                icon={<ListChecks className="w-5 h-5" />}
                mode={selectedTest ? "edit" : "add"}
                onSubmit={handleTestSubmit}
                isSubmitting={isSubmitting}
                submitLabel={selectedTest ? "Update Test" : "Add Test"}
                size="lg"
            >
                <div className="space-y-1">
                    <FormSection title="Test Details" icon={<ClipboardCheck className="w-4 h-4" />} color="orange">
                        <FormRow cols={3}>
                            <FormField label="Test Code" required>
                                <Input
                                    value={testFormData.test_code || ""}
                                    onChange={(e) => handleTestFormChange("test_code", e.target.value.toUpperCase())}
                                    placeholder="e.g., DIM-LEN"
                                    required
                                />
                            </FormField>
                            <FormField label="Test Name" required>
                                <Input
                                    value={testFormData.test_name || ""}
                                    onChange={(e) => handleTestFormChange("test_name", e.target.value)}
                                    placeholder="e.g., Length Measurement"
                                    required
                                />
                            </FormField>
                            <FormField label="Category" required>
                                <select
                                    value={testFormData.category || ""}
                                    onChange={(e) => handleTestFormChange("category", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Category...</option>
                                    {testCategories.map(cat => (
                                        <option key={cat.key} value={cat.key}>{cat.label}</option>
                                    ))}
                                </select>
                            </FormField>
                        </FormRow>
                        <FormRow cols={4}>
                            <FormField label="Measurement Type" required>
                                <select
                                    value={testFormData.measurement_type || ""}
                                    onChange={(e) => handleTestFormChange("measurement_type", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Type...</option>
                                    <option value="numeric">Numeric</option>
                                    <option value="pass_fail">Pass / Fail</option>
                                    <option value="scale">Scale (1-10)</option>
                                    <option value="checklist">Checklist</option>
                                </select>
                            </FormField>
                            <FormField label="Unit">
                                <Input
                                    value={testFormData.unit || ""}
                                    onChange={(e) => handleTestFormChange("unit", e.target.value)}
                                    placeholder="mm, gsm, kgf..."
                                />
                            </FormField>
                            <FormField label="Min Value">
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={testFormData.min_value ?? ""}
                                    onChange={(e) => handleTestFormChange("min_value", e.target.value ? parseFloat(e.target.value) : null)}
                                />
                            </FormField>
                            <FormField label="Max Value">
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={testFormData.max_value ?? ""}
                                    onChange={(e) => handleTestFormChange("max_value", e.target.value ? parseFloat(e.target.value) : null)}
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={3}>
                            <FormField label="Tolerance (%)">
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.5"
                                    value={testFormData.tolerance_percent ?? ""}
                                    onChange={(e) => handleTestFormChange("tolerance_percent", parseFloat(e.target.value) || 0)}
                                />
                            </FormField>
                            <FormField label="Mandatory">
                                <div className="flex items-center h-10 gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={testFormData.is_mandatory || false}
                                            onChange={(e) => handleTestFormChange("is_mandatory", e.target.checked)}
                                            className="w-4 h-4 rounded border-input"
                                        />
                                        <span className="text-sm">Required for all batches</span>
                                    </label>
                                </div>
                            </FormField>
                            <FormField label="Status">
                                <div className="flex items-center h-10 gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={testFormData.is_active ?? true}
                                            onChange={(e) => handleTestFormChange("is_active", e.target.checked)}
                                            className="w-4 h-4 rounded border-input"
                                        />
                                        <span className="text-sm">Active</span>
                                    </label>
                                </div>
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>
        </>
    );
}

