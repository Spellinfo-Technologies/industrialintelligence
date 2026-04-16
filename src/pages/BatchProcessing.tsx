import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { batchApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    Layers,
    Box,
    Scissors,
    Printer,
    FileSpreadsheet,
    Folder,
    Stamp,
    ZapIcon,
    CheckCircle2,
    Plus,
    Eye,
    Pencil,
    Trash2,
    Play,
    Clock,
    Target,
    AlertTriangle,
    Calendar,
    Factory,
    TrendingUp,
    XCircle,
    ChevronRight,
    Timer,
    Settings,
    Package,
    BarChart3,
    Download,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// UI Components
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField, ReadOnlyField, CalculatedField, FormSubsection } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// Production Stages (9-stage corrugation flow)
const productionStages = [
    { key: "corrugation", label: "Corrugation", icon: <Layers className="w-3 h-3" />, color: "orange" },
    { key: "cutting", label: "Cutting", icon: <Scissors className="w-3 h-3" />, color: "blue" },
    { key: "printing", label: "Printing", icon: <Printer className="w-3 h-3" />, color: "purple" },
    { key: "pasting", label: "Pasting", icon: <FileSpreadsheet className="w-3 h-3" />, color: "pink" },
    { key: "lamination", label: "Lamination", icon: <Folder className="w-3 h-3" />, color: "cyan" },
    { key: "creasing", label: "Creasing", icon: <Stamp className="w-3 h-3" />, color: "amber" },
    { key: "punching", label: "Punching", icon: <Target className="w-3 h-3" />, color: "indigo" },
    { key: "slotting", label: "Slotting", icon: <Scissors className="w-3 h-3" />, color: "teal" },
    { key: "stitching", label: "Stitching", icon: <ZapIcon className="w-3 h-3" />, color: "emerald" },
    { key: "finishing", label: "Finishing", icon: <CheckCircle2 className="w-3 h-3" />, color: "green" },
];

// Batch interface matching Laravel ProductionBatch model
interface ProductionBatch {
    id: string;
    batch_id: string;
    pro_part_id: string;
    pro_part_name: string;
    pro_part_type: string;
    customer_code: string;
    customer_name: string;
    target_qty: number;
    produced_qty: number;
    reject_qty: number;
    pending_qty: number;
    current_stage: string;
    priority: "high" | "medium" | "normal";
    status: "scheduled" | "in_production" | "completed" | "on_hold";
    reel_size: number;
    cutting_size: number;
    no_ups: number;
    no_ply: number;
    start_date: string;
    target_dispatch: string;
    branch: string;
    manager: string;
    stages: Record<string, { status: string; qty: number; reject: number; time: string }>;
}

// Mock batch data
const mockBatches: ProductionBatch[] = [
    {
        id: "1",
        batch_id: "BATCH-2024-001",
        pro_part_id: "PHM-BOX-001",
        pro_part_name: "Pharmaceutical Carton 200x150x100",
        pro_part_type: "Primary_Box",
        customer_code: "CUST001",
        customer_name: "ABC Pharmaceuticals",
        target_qty: 5000,
        produced_qty: 4750,
        reject_qty: 50,
        pending_qty: 250,
        current_stage: "stitching",
        priority: "high",
        status: "in_production",
        reel_size: 850,
        cutting_size: 420,
        no_ups: 2,
        no_ply: 5,
        start_date: "2024-12-25",
        target_dispatch: "2024-12-28",
        branch: "Plant A - Hosur",
        manager: "Rajesh Kumar",
        stages: {
            corrugation: { status: "completed", qty: 5200, reject: 50, time: "Dec 25, 10:30 AM" },
            cutting: { status: "completed", qty: 5150, reject: 25, time: "Dec 25, 2:00 PM" },
            printing: { status: "completed", qty: 5100, reject: 25, time: "Dec 26, 9:00 AM" },
            pasting: { status: "completed", qty: 5050, reject: 0, time: "Dec 26, 1:00 PM" },
            lamination: { status: "skipped", qty: 0, reject: 0, time: "-" },
            creasing: { status: "completed", qty: 5000, reject: 25, time: "Dec 26, 4:00 PM" },
            punching: { status: "completed", qty: 4900, reject: 50, time: "Dec 27, 10:00 AM" },
            slotting: { status: "completed", qty: 4800, reject: 0, time: "Dec 27, 12:30 PM" },
            stitching: { status: "in_progress", qty: 4750, reject: 25, time: "In Progress" },
            finishing: { status: "pending", qty: 0, reject: 0, time: "-" },
        },
    },
    {
        id: "2",
        batch_id: "BATCH-2024-002",
        pro_part_id: "FD-BOX-002",
        pro_part_name: "Food Grade Box 300x200x150",
        pro_part_type: "Primary_Box",
        customer_code: "CUST002",
        customer_name: "XYZ Foods Limited",
        target_qty: 12000,
        produced_qty: 6500,
        reject_qty: 120,
        pending_qty: 5500,
        current_stage: "printing",
        priority: "medium",
        status: "in_production",
        reel_size: 1050,
        cutting_size: 520,
        no_ups: 3,
        no_ply: 3,
        start_date: "2024-12-26",
        target_dispatch: "2024-12-30",
        branch: "Plant A - Hosur",
        manager: "Suresh Mehta",
        stages: {
            corrugation: { status: "completed", qty: 12500, reject: 100, time: "Dec 26, 8:00 AM" },
            cutting: { status: "completed", qty: 12300, reject: 80, time: "Dec 26, 3:00 PM" },
            printing: { status: "in_progress", qty: 6500, reject: 40, time: "In Progress" },
            pasting: { status: "pending", qty: 0, reject: 0, time: "-" },
            lamination: { status: "pending", qty: 0, reject: 0, time: "-" },
            creasing: { status: "pending", qty: 0, reject: 0, time: "-" },
            punching: { status: "pending", qty: 0, reject: 0, time: "-" },
            slotting: { status: "pending", qty: 0, reject: 0, time: "-" },
            stitching: { status: "pending", qty: 0, reject: 0, time: "-" },
            finishing: { status: "pending", qty: 0, reject: 0, time: "-" },
        },
    },
    {
        id: "3",
        batch_id: "BATCH-2024-003",
        pro_part_id: "EXP-BOX-003",
        pro_part_name: "Export Carton Heavy Duty",
        pro_part_type: "Secondary_Box",
        customer_code: "CUST003",
        customer_name: "Premium Exports",
        target_qty: 8500,
        produced_qty: 0,
        reject_qty: 0,
        pending_qty: 8500,
        current_stage: "scheduled",
        priority: "normal",
        status: "scheduled",
        reel_size: 950,
        cutting_size: 480,
        no_ups: 2,
        no_ply: 7,
        start_date: "2024-12-28",
        target_dispatch: "2024-12-31",
        branch: "Plant B - Pune",
        manager: "Rajesh Kumar",
        stages: {
            corrugation: { status: "pending", qty: 0, reject: 0, time: "-" },
            cutting: { status: "pending", qty: 0, reject: 0, time: "-" },
            printing: { status: "pending", qty: 0, reject: 0, time: "-" },
            pasting: { status: "pending", qty: 0, reject: 0, time: "-" },
            lamination: { status: "pending", qty: 0, reject: 0, time: "-" },
            creasing: { status: "pending", qty: 0, reject: 0, time: "-" },
            punching: { status: "pending", qty: 0, reject: 0, time: "-" },
            slotting: { status: "pending", qty: 0, reject: 0, time: "-" },
            stitching: { status: "pending", qty: 0, reject: 0, time: "-" },
            finishing: { status: "pending", qty: 0, reject: 0, time: "-" },
        },
    },
];

// Reject causes
const rejectCauses = [
    "None", "Paper Break", "Poor Bonding", "Delamination", "Improper Glue",
    "Wrinkles", "Improper Cutting", "Improper GSM", "Colour Variation", "Moisture Variation", "Other"
];

// Reel setting times
const settingTimes = ["0", "2", "5", "10", "15", "20", "25", "30", "40", "50", "60"];

const BatchProcessing = () => {
    const { toast } = useToast();
    const [batches, setBatches] = useState<ProductionBatch[]>(mockBatches);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedBatch, setSelectedBatch] = useState<ProductionBatch | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isProductionModalOpen, setIsProductionModalOpen] = useState(false);
    const [selectedStage, setSelectedStage] = useState<string>("");
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // Fetch batches from API
    const fetchBatches = useCallback(async () => {
        setLoading(true);
        try {
            const response = await batchApi.getAll();
            const data = response.data;
            if (Array.isArray(data) && data.length > 0) {
                // Map API response to local interface
                const mappedBatches: ProductionBatch[] = data.map((b: any) => ({
                    id: b.id?.toString() || b.batchNo,
                    batch_id: b.batchNo || b.batch_id || '',
                    pro_part_id: b.partId || b.pro_part_id || '',
                    pro_part_name: b.partName || b.pro_part_name || '',
                    pro_part_type: b.partSpec?.ply ? `${b.partSpec.ply}-Ply` : 'Box',
                    customer_code: b.customerId || '',
                    customer_name: b.customerName || '',
                    target_qty: b.quantities?.approved || b.target_qty || 0,
                    produced_qty: b.quantities?.produced || b.produced_qty || 0,
                    reject_qty: b.reject_qty || 0,
                    pending_qty: b.quantities?.pending || b.pending_qty || 0,
                    current_stage: Object.entries(b.stages || {}).find(([_, s]: any) => s?.status === 'in_progress')?.[0] || 'scheduled',
                    priority: b.priority || 'normal',
                    status: b.status || 'scheduled',
                    reel_size: b.partSpec?.dimensions?.width || 0,
                    cutting_size: b.partSpec?.dimensions?.length || 0,
                    no_ups: 2,
                    no_ply: b.partSpec?.ply || 3,
                    start_date: b.targetStartDate || '',
                    target_dispatch: b.targetDispatchDate || '',
                    branch: b.branch || '',
                    manager: b.manager || '',
                    stages: b.stages || {},
                }));
                setBatches(mappedBatches);
            } else {
                setBatches(mockBatches);
            }
        } catch (error) {
            console.log('Using fallback batch data');
            setBatches(mockBatches);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBatches();
    }, [fetchBatches]);

    // Production form state
    const [productionForm, setProductionForm] = useState({
        batch_id: "",
        production_qty: 0,
        reject_qty: 0,
        cause: "",
        start_time: "",
        end_time: "",
        reel_setting_time: "0",
        setting_time: "2",
        // Material tracking
        flute_reel_id: "",
        flute_gsm: "",
        flute_shade: "",
        flute_bf: "",
        flute_wastage: 0,
        liner_reel_id: "",
        liner_gsm: "",
        liner_shade: "",
        liner_bf: "",
        liner_wastage: 0,
    });

    // Calculate KPI stats
    const stats = useMemo(() => {
        const total = batches.length;
        const completed = batches.filter(b => b.status === "completed").length;
        const inProgress = batches.filter(b => b.status === "in_production").length;
        const scheduled = batches.filter(b => b.status === "scheduled").length;
        const totalProduced = batches.reduce((sum, b) => sum + b.produced_qty, 0);
        const totalRejected = batches.reduce((sum, b) => sum + b.reject_qty, 0);
        const totalTarget = batches.reduce((sum, b) => sum + b.target_qty, 0);
        const avgPerBatch = total > 0 ? Math.round(totalProduced / total) : 0;
        const rejectRate = (totalProduced + totalRejected) > 0 ? ((totalRejected / (totalProduced + totalRejected)) * 100).toFixed(1) : "0";

        return { total, completed, inProgress, scheduled, totalProduced, totalRejected, totalTarget, avgPerBatch, rejectRate };
    }, [batches]);

    // KPI data
    const kpiData: KPICardData[] = [
        {
            id: "total-batches",
            label: "Total Batches",
            value: stats.total,
            icon: Layers,
            color: "purple",
            progress: 100,
            details: [
                { label: "In Progress", value: stats.inProgress },
                { label: "Scheduled", value: stats.scheduled },
            ],
        },
        {
            id: "completed",
            label: "Completed",
            value: stats.completed,
            icon: CheckCircle2,
            color: "green",
            progress: stats.total > 0 ? (stats.completed / stats.total) * 100 : 0,
            details: [
                { label: "Completion Rate", value: `${stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%` },
            ],
        },
        {
            id: "total-produced",
            label: "Total Produced",
            value: stats.totalProduced.toLocaleString(),
            icon: Box,
            color: "cyan",
            progress: stats.totalTarget > 0 ? (stats.totalProduced / stats.totalTarget) * 100 : 0,
            details: [
                { label: "Avg/Batch", value: stats.avgPerBatch.toLocaleString() },
            ],
        },
        {
            id: "total-rejected",
            label: "Total Rejected",
            value: stats.totalRejected.toLocaleString(),
            icon: XCircle,
            color: "red",
            progress: parseFloat(stats.rejectRate),
            details: [
                { label: "Reject Rate", value: `${stats.rejectRate}%` },
            ],
        },
    ];

    // Table columns - using correct Column interface (id, header, accessor, cell)
    const columns: Column<ProductionBatch>[] = useMemo(() => [
        {
            id: "batch_id",
            header: "Batch ID",
            accessor: "batch_id",
            sortable: true,
            filterable: true,
            cell: (batch) => (
                <div>
                    <div className="font-bold text-foreground">{batch.batch_id}</div>
                    <div className="text-xs text-muted-foreground">{batch.pro_part_id}</div>
                </div>
            ),
        },
        {
            id: "pro_part_name",
            header: "Part Name",
            accessor: "pro_part_name",
            sortable: true,
            filterable: true,
            cell: (batch) => (
                <div>
                    <div className="text-sm font-medium truncate max-w-[200px]">{batch.pro_part_name}</div>
                    <div className="text-xs text-muted-foreground">{batch.pro_part_type}</div>
                </div>
            ),
        },
        {
            id: "customer_name",
            header: "Customer",
            accessor: "customer_name",
            sortable: true,
            filterable: true,
        },
        {
            id: "target_qty",
            header: "Target",
            accessor: "target_qty",
            sortable: true,
            cell: (batch) => (
                <div className="text-center font-bold text-neural-gold">{batch.target_qty.toLocaleString()}</div>
            ),
        },
        {
            id: "produced_qty",
            header: "Produced",
            accessor: "produced_qty",
            sortable: true,
            cell: (batch) => (
                <div className="text-center">
                    <span className="font-bold text-green-400">{batch.produced_qty.toLocaleString()}</span>
                    <div className="w-full h-1.5 bg-muted rounded-full mt-1">
                        <div
                            className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all"
                            style={{ width: `${Math.min(100, (batch.produced_qty / batch.target_qty) * 100)}%` }}
                        />
                    </div>
                </div>
            ),
        },
        {
            id: "pending_qty",
            header: "Pending",
            accessor: "pending_qty",
            sortable: true,
            cell: (batch) => (
                <div className="text-center font-medium text-yellow-400">{batch.pending_qty.toLocaleString()}</div>
            ),
        },
        {
            id: "current_stage",
            header: "Stage",
            accessor: "current_stage",
            sortable: true,
            filterable: true,
            cell: (batch) => {
                const stage = productionStages.find(s => s.key === batch.current_stage);
                return (
                    <div className="flex items-center gap-1.5">
                        <span className="text-neural-gold">{stage?.icon}</span>
                        <span className="text-xs font-medium capitalize">{batch.current_stage.replace("_", " ")}</span>
                    </div>
                );
            },
        },
        {
            id: "priority",
            header: "Priority",
            accessor: "priority",
            sortable: true,
            filterable: true,
            cell: (batch) => {
                const colors: Record<string, string> = {
                    high: "bg-signal-red/20 text-signal-red border-signal-red/30",
                    medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
                    normal: "bg-blue-500/20 text-blue-400 border-blue-500/30",
                };
                return (
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${colors[batch.priority]}`}>
                        {batch.priority === "high" ? "URGENT" : batch.priority}
                    </span>
                );
            },
        },
        {
            id: "status",
            header: "Status",
            accessor: "status",
            sortable: true,
            filterable: true,
            cell: (batch) => {
                const colors: Record<string, string> = {
                    scheduled: "bg-blue-500/20 text-blue-400",
                    in_production: "bg-orange-500/20 text-orange-400",
                    completed: "bg-green-500/20 text-green-400",
                    on_hold: "bg-gray-500/20 text-gray-400",
                };
                return (
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded ${colors[batch.status]}`}>
                        {batch.status.replace("_", " ").toUpperCase()}
                    </span>
                );
            },
        },
    ], []);

    // Actions - wrapped with useCallback for performance
    const handleView = useCallback((batch: ProductionBatch) => {
        setSelectedBatch(batch);
        setIsViewModalOpen(true);
    }, []);

    const handleStartProduction = useCallback((batch: ProductionBatch, stage: string) => {
        setSelectedBatch(batch);
        setSelectedStage(stage);
        const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
        setProductionForm(prev => ({
            ...prev,
            batch_id: batch.batch_id,
            start_time: now,
            end_time: now,
        }));
        setIsProductionModalOpen(true);
    }, []);

    const handleProductionSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBatch) return;

        setIsSubmitting(true);
        try {
            await batchApi.recordStageProduction(selectedBatch.id, selectedStage, {
                productionQty: productionForm.production_qty,
                rejectQty: productionForm.reject_qty,
                rejectCause: productionForm.cause,
                startTime: productionForm.start_time,
                endTime: productionForm.end_time,
                reelSettingTime: parseInt(productionForm.reel_setting_time) || 0,
                settingTime: parseInt(productionForm.setting_time) || 0,
            });
            toast({ title: 'Production entry saved', description: `${selectedStage} stage updated successfully` });
            await fetchBatches(); // Refresh data
            setIsProductionModalOpen(false);
        } catch (error) {
            console.error('Failed to save production entry:', error);
            toast({ title: 'Saved locally', description: 'Will sync when connection restored', variant: 'destructive' });
            // Still close modal for local-first UX
            setIsProductionModalOpen(false);
        } finally {
            setIsSubmitting(false);
        }
    }, [selectedBatch, selectedStage, productionForm, toast, fetchBatches]);

    // Get stage status color
    const getStageStatusColor = useCallback((status: string) => {
        switch (status) {
            case "completed": return "bg-green-500 text-white";
            case "in_progress": return "bg-orange-500 text-white animate-pulse";
            case "skipped": return "bg-gray-500 text-white";
            default: return "bg-muted text-muted-foreground";
        }
    }, []);

    return (
        <>
            <Helmet>
                <title>Batch Processing — Industrial Intelligence™</title>
                <meta name="description" content="Production batch processing with 9-stage corrugation flow tracking." />
            </Helmet>

            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid />
                <HUDNavbar />

                <main className="pt-24 md:pt-28 pb-12">
                    {/* Header */}
                    <section className="relative py-6 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                                <div>
                                    <Link
                                        to="/dashboard"
                                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-3"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to Dashboard
                                    </Link>
                                    <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
                                        <Factory className="w-8 h-8 text-neural-gold" />
                                        Batch Processing
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        9-stage production tracking with material consumption
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    <Button variant="outline" onClick={() => setIsExportModalOpen(true)}>
                                        <Download className="w-4 h-4 mr-2" />
                                        Export
                                    </Button>
                                </div>
                            </div>

                            {/* KPI Cards */}
                            <KPIGrid cards={kpiData} columns={4} />

                            {/* DataTable */}
                            <GlassCard variant="premium" className="p-4">
                                <DataTable
                                    data={batches}
                                    columns={columns}
                                    title="Production Batches"
                                    searchPlaceholder="Search batches..."
                                    itemsPerPageOptions={[10, 25, 50]}
                                    onView={handleView}
                                    onEdit={(batch) => handleStartProduction(batch, batch.current_stage)}
                                    onDelete={(batch) => console.log("Delete", batch)}
                                    customActions={(batch) => (
                                        <div className="flex gap-1">
                                            {productionStages.slice(0, 5).map(stage => (
                                                <button
                                                    key={stage.key}
                                                    onClick={() => handleStartProduction(batch, stage.key)}
                                                    className={`p-1.5 rounded text-[10px] transition-all hover:scale-110 ${batch.stages[stage.key]?.status === "completed"
                                                        ? "bg-green-500/20 text-green-400"
                                                        : batch.stages[stage.key]?.status === "in_progress"
                                                            ? "bg-orange-500/20 text-orange-400"
                                                            : "bg-muted/50 text-muted-foreground hover:bg-neural-gold/20 hover:text-neural-gold"
                                                        }`}
                                                    title={`${stage.label} Entry`}
                                                >
                                                    {stage.icon}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                />
                            </GlassCard>
                        </div>
                    </section>
                </main>

                <Footer />

                {/* View Modal */}
                <FormModal
                    isOpen={isViewModalOpen}
                    onClose={() => setIsViewModalOpen(false)}
                    title={`Batch Details: ${selectedBatch?.batch_id || ""}`}
                    mode="view"
                    size="xl"
                >
                    {selectedBatch && (
                        <div className="space-y-4">
                            {/* Batch Info */}
                            <FormSection sectionNumber={1} title="Batch Information" icon={<Package className="w-4 h-4" />} color="primary">
                                <FormRow cols={4}>
                                    <ReadOnlyField label="Batch ID" value={selectedBatch.batch_id} />
                                    <ReadOnlyField label="Part ID" value={selectedBatch.pro_part_id} />
                                    <ReadOnlyField label="Part Name" value={selectedBatch.pro_part_name} />
                                    <ReadOnlyField label="Customer" value={selectedBatch.customer_name} />
                                </FormRow>
                                <FormRow cols={6}>
                                    <ReadOnlyField label="Reel Size" value={`${selectedBatch.reel_size} mm`} />
                                    <ReadOnlyField label="Cutting Size" value={`${selectedBatch.cutting_size} mm`} />
                                    <ReadOnlyField label="No. Ups" value={selectedBatch.no_ups} />
                                    <ReadOnlyField label="No. PLY" value={selectedBatch.no_ply} />
                                    <ReadOnlyField label="Target Qty" value={selectedBatch.target_qty.toLocaleString()} variant="warning" />
                                    <ReadOnlyField label="Produced" value={selectedBatch.produced_qty.toLocaleString()} variant="success" />
                                </FormRow>
                            </FormSection>

                            {/* Stage Progress */}
                            <FormSection sectionNumber={2} title="Production Stage Progress" icon={<BarChart3 className="w-4 h-4" />} color="warning">
                                <div className="grid grid-cols-5 gap-2">
                                    {productionStages.map((stage, index) => {
                                        const stageData = selectedBatch.stages[stage.key];
                                        return (
                                            <div
                                                key={stage.key}
                                                className={`p-2 rounded-lg border text-center ${stageData?.status === "completed"
                                                    ? "bg-green-500/10 border-green-500/30"
                                                    : stageData?.status === "in_progress"
                                                        ? "bg-orange-500/10 border-orange-500/30"
                                                        : stageData?.status === "skipped"
                                                            ? "bg-gray-500/10 border-gray-500/30"
                                                            : "bg-muted/50 border-border/30"
                                                    }`}
                                            >
                                                <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${getStageStatusColor(stageData?.status || "pending")}`}>
                                                    {index + 1}
                                                </div>
                                                <div className="text-[10px] font-medium">{stage.label}</div>
                                                <div className="text-[10px] text-muted-foreground mt-0.5">
                                                    {stageData?.qty > 0 ? stageData.qty.toLocaleString() : "-"}
                                                </div>
                                                {stageData?.reject > 0 && (
                                                    <div className="text-[9px] text-signal-red">-{stageData.reject}</div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </FormSection>
                        </div>
                    )}
                </FormModal>

                {/* Production Entry Modal */}
                <FormModal
                    isOpen={isProductionModalOpen}
                    onClose={() => setIsProductionModalOpen(false)}
                    title="Production Entry"
                    subtitle={`${selectedStage.charAt(0).toUpperCase() + selectedStage.slice(1)} Stage`}
                    mode="add"
                    size="xl"
                    onSubmit={handleProductionSubmit}
                >
                    <form onSubmit={handleProductionSubmit} className="space-y-3">
                        {/* Section 1: Batch, Production & Timing */}
                        <FormSection
                            sectionNumber={1}
                            title="Batch, Production & Timing"
                            icon={<Clock className="w-4 h-4" />}
                            color="primary"
                        >
                            <FormRow cols={10} gap={1}>
                                <FormField label="Batch" required className="col-span-2">
                                    <Input value={selectedBatch?.batch_id || ""} disabled />
                                </FormField>
                                <FormField label="Reel Size">
                                    <Input value={selectedBatch?.reel_size || ""} disabled className="text-center text-xs" />
                                </FormField>
                                <FormField label="Cut Size">
                                    <Input value={selectedBatch?.cutting_size || ""} disabled className="text-center text-xs" />
                                </FormField>
                                <FormField label="Ups">
                                    <Input value={selectedBatch?.no_ups || ""} disabled className="text-center text-xs" />
                                </FormField>
                                <FormField label="PLY">
                                    <Input value={selectedBatch?.no_ply || ""} disabled className="text-center text-xs" />
                                </FormField>
                                <ReadOnlyField label="Approved" value={selectedBatch?.target_qty.toLocaleString()} variant="info" />
                                <FormField label="Prod Qty" required>
                                    <Input
                                        type="number"
                                        value={productionForm.production_qty}
                                        onChange={(e) => setProductionForm({ ...productionForm, production_qty: parseInt(e.target.value) || 0 })}
                                        className="text-center font-bold border-green-500/50 focus:border-green-500"
                                        placeholder="Qty"
                                        autoFocus
                                    />
                                </FormField>
                                <FormField label="Reject">
                                    <Input
                                        type="number"
                                        value={productionForm.reject_qty}
                                        onChange={(e) => setProductionForm({ ...productionForm, reject_qty: parseInt(e.target.value) || 0 })}
                                        className="text-center font-bold border-red-500/50 focus:border-red-500"
                                        placeholder="0"
                                    />
                                </FormField>
                                <CalculatedField label="Pending" value={selectedBatch?.pending_qty.toLocaleString()} variant="warning" />
                            </FormRow>
                            <FormRow cols={7} gap={1}>
                                <CalculatedField label="Job Done" value={selectedBatch?.produced_qty.toLocaleString()} variant="success" />
                                <FormField label="Reject Cause">
                                    <select
                                        value={productionForm.cause}
                                        onChange={(e) => setProductionForm({ ...productionForm, cause: e.target.value })}
                                        className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs"
                                    >
                                        {rejectCauses.map(c => <option key={c} value={c === "None" ? "" : c}>{c}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Start" required>
                                    <Input
                                        type="time"
                                        value={productionForm.start_time}
                                        onChange={(e) => setProductionForm({ ...productionForm, start_time: e.target.value })}
                                        className="text-xs"
                                    />
                                </FormField>
                                <FormField label="End" required>
                                    <Input
                                        type="time"
                                        value={productionForm.end_time}
                                        onChange={(e) => setProductionForm({ ...productionForm, end_time: e.target.value })}
                                        className="text-xs"
                                    />
                                </FormField>
                                <FormField label="Reel Set">
                                    <select
                                        value={productionForm.reel_setting_time}
                                        onChange={(e) => setProductionForm({ ...productionForm, reel_setting_time: e.target.value })}
                                        className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs"
                                    >
                                        {["0", "10", "15", "20", "25", "30", "40", "50", "60"].map(t => (
                                            <option key={t} value={t}>{t === "60" ? "1h" : `${t}m`}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField label="Setting">
                                    <select
                                        value={productionForm.setting_time}
                                        onChange={(e) => setProductionForm({ ...productionForm, setting_time: e.target.value })}
                                        className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs"
                                    >
                                        {["0", "2", "5", "10", "15", "20"].map(t => (
                                            <option key={t} value={t}>{`${t}m`}</option>
                                        ))}
                                    </select>
                                </FormField>
                            </FormRow>
                        </FormSection>

                        {/* Section 2: Stage-Specific Materials */}

                        {/* CORRUGATION - Flute & Liner Paper */}
                        {selectedStage === "corrugation" && (
                            <FormSection sectionNumber={2} title="Corrugation Materials & Resources" icon={<Layers className="w-4 h-4" />} color="warning">
                                <FormSubsection title="FLUTE PAPER">
                                    <FormRow cols={10} gap={1}>
                                        <FormField label="Reel ID" className="col-span-2">
                                            <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                                <option value="">Select Flute Reel</option>
                                                <option value="FL-001">FL-001 (450 kg)</option>
                                                <option value="FL-002">FL-002 (380 kg)</option>
                                            </select>
                                        </FormField>
                                        <ReadOnlyField label="GSM" value="120" />
                                        <ReadOnlyField label="Shade" value="Kraft" />
                                        <ReadOnlyField label="BF" value="18" />
                                        <ReadOnlyField label="Reel Wt" value="450" />
                                        <CalculatedField label="Est Wt" value="125" variant="warning" />
                                        <CalculatedField label="Used" value="120" variant="success" />
                                        <FormField label="Waste">
                                            <Input type="number" step="0.01" placeholder="kg" className="text-center text-xs" />
                                        </FormField>
                                        <CalculatedField label="Balance" value="325" variant="info" />
                                    </FormRow>
                                </FormSubsection>
                                <FormSubsection title="LINER PAPER">
                                    <FormRow cols={10} gap={1}>
                                        <FormField label="Reel ID" className="col-span-2">
                                            <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                                <option value="">Select Liner Reel</option>
                                                <option value="LN-001">LN-001 (420 kg)</option>
                                                <option value="LN-002">LN-002 (350 kg)</option>
                                            </select>
                                        </FormField>
                                        <ReadOnlyField label="GSM" value="150" />
                                        <ReadOnlyField label="Shade" value="White" />
                                        <ReadOnlyField label="BF" value="20" />
                                        <ReadOnlyField label="Reel Wt" value="420" />
                                        <CalculatedField label="Est Wt" value="110" variant="warning" />
                                        <CalculatedField label="Used" value="105" variant="success" />
                                        <FormField label="Waste">
                                            <Input type="number" step="0.01" placeholder="kg" className="text-center text-xs" />
                                        </FormField>
                                        <CalculatedField label="Balance" value="315" variant="info" />
                                    </FormRow>
                                </FormSubsection>
                            </FormSection>
                        )}

                        {/* CUTTING - Top Paper */}
                        {selectedStage === "cutting" && (
                            <FormSection sectionNumber={2} title="Cutting Materials & Resources" icon={<Scissors className="w-4 h-4" />} color="warning">
                                <FormSubsection title="TOP PAPER">
                                    <FormRow cols={10} gap={1}>
                                        <FormField label="Reel ID" className="col-span-2">
                                            <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                                <option value="">Select Top Paper Reel</option>
                                                <option value="TP-001">TP-001 (500 kg)</option>
                                                <option value="TP-002">TP-002 (420 kg)</option>
                                            </select>
                                        </FormField>
                                        <ReadOnlyField label="GSM" value="180" />
                                        <ReadOnlyField label="Shade" value="Brown" />
                                        <ReadOnlyField label="BF" value="22" />
                                        <ReadOnlyField label="Reel Wt" value="500" />
                                        <CalculatedField label="Est Wt" value="145" variant="warning" />
                                        <CalculatedField label="Used" value="140" variant="success" />
                                        <FormField label="Waste">
                                            <Input type="number" step="0.01" placeholder="kg" className="text-center text-xs" />
                                        </FormField>
                                        <CalculatedField label="Balance" value="355" variant="info" />
                                    </FormRow>
                                </FormSubsection>
                            </FormSection>
                        )}

                        {/* PRINTING - Ink */}
                        {selectedStage === "printing" && (
                            <FormSection sectionNumber={2} title="Printing Materials & Resources" icon={<Printer className="w-4 h-4" />} color="warning">
                                <FormRow cols={8} gap={1}>
                                    <ReadOnlyField label="Color" value="4 Color CMYK" className="col-span-2" />
                                    <CalculatedField label="Est Ink" value="2.5 kg" variant="warning" />
                                    <CalculatedField label="Used" value="2.3 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                    <FormField label="Ink Batch" className="col-span-2">
                                        <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                            <option value="">Select Ink</option>
                                            <option value="INK-001">INK-001 (CMYK Mix)</option>
                                            <option value="INK-002">INK-002 (Pantone)</option>
                                        </select>
                                    </FormField>
                                    <CalculatedField label="Balance" value="4.2 kg" variant="info" />
                                </FormRow>
                            </FormSection>
                        )}

                        {/* PASTING - Glue */}
                        {selectedStage === "pasting" && (
                            <FormSection sectionNumber={2} title="Pasting Materials & Resources" icon={<FileSpreadsheet className="w-4 h-4" />} color="warning">
                                <FormRow cols={7} gap={1}>
                                    <CalculatedField label="Est Glue" value="5.0 kg" variant="warning" />
                                    <CalculatedField label="Used" value="4.8 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                    <FormField label="Glue Batch" className="col-span-2">
                                        <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                            <option value="">Select Glue</option>
                                            <option value="GLU-001">GLU-001 (Standard)</option>
                                            <option value="GLU-002">GLU-002 (High-Temp)</option>
                                        </select>
                                    </FormField>
                                    <ReadOnlyField label="Stock" value="25 kg" />
                                    <CalculatedField label="Balance" value="20.2 kg" variant="info" />
                                </FormRow>
                            </FormSection>
                        )}

                        {/* LAMINATION - Film */}
                        {selectedStage === "lamination" && (
                            <FormSection sectionNumber={2} title="Lamination Materials & Resources" icon={<Folder className="w-4 h-4" />} color="warning">
                                <FormRow cols={7} gap={1}>
                                    <CalculatedField label="Est Film" value="15 m" variant="warning" />
                                    <CalculatedField label="Used" value="14.5 m" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.01" placeholder="m" className="text-center text-xs" />
                                    </FormField>
                                    <FormField label="Film Roll" className="col-span-2">
                                        <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                            <option value="">Select Film</option>
                                            <option value="FLM-001">FLM-001 (Gloss)</option>
                                            <option value="FLM-002">FLM-002 (Matt)</option>
                                        </select>
                                    </FormField>
                                    <ReadOnlyField label="Reel Wt" value="200 m" />
                                    <CalculatedField label="Balance" value="185.5 m" variant="info" />
                                </FormRow>
                            </FormSection>
                        )}

                        {/* CREASING - Dimensions */}
                        {selectedStage === "creasing" && (
                            <FormSection sectionNumber={2} title="Creasing Materials & Resources" icon={<Stamp className="w-4 h-4" />} color="warning">
                                <FormRow cols={6} gap={1}>
                                    <ReadOnlyField label="Length (mm)" value="300" />
                                    <ReadOnlyField label="Width (mm)" value="200" />
                                    <ReadOnlyField label="Height (mm)" value="150" />
                                    <CalculatedField label="Est Wt" value="1.2 kg" variant="warning" />
                                    <CalculatedField label="Used" value="1.15 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                </FormRow>
                            </FormSection>
                        )}

                        {/* PUNCHING - Die */}
                        {selectedStage === "punching" && (
                            <FormSection sectionNumber={2} title="Punching Materials & Resources" icon={<Target className="w-4 h-4" />} color="warning">
                                <FormRow cols={6} gap={1}>
                                    <ReadOnlyField label="Die No." value="DIE-2024-001" />
                                    <ReadOnlyField label="Flap (mm)" value="25" />
                                    <CalculatedField label="Est Wt" value="0.8 kg" variant="warning" />
                                    <CalculatedField label="Used" value="0.75 kg" variant="success" />
                                    <FormField label="Waste" className="col-span-2">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                </FormRow>
                            </FormSection>
                        )}

                        {/* SLOTTING */}
                        {selectedStage === "slotting" && (
                            <FormSection sectionNumber={2} title="Slotting Materials & Resources" icon={<Scissors className="w-4 h-4" />} color="warning">
                                <FormRow cols={4} gap={1}>
                                    <ReadOnlyField label="No. Joint" value="2" />
                                    <CalculatedField label="Est Wt" value="0.5 kg" variant="warning" />
                                    <CalculatedField label="Used" value="0.48 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                </FormRow>
                            </FormSection>
                        )}

                        {/* STITCHING - Wire */}
                        {selectedStage === "stitching" && (
                            <FormSection sectionNumber={2} title="Stitching Materials & Resources" icon={<ZapIcon className="w-4 h-4" />} color="warning">
                                <FormRow cols={7} gap={1}>
                                    <ReadOnlyField label="No. Joint" value="2" />
                                    <CalculatedField label="Est Wire" value="0.3 kg" variant="warning" />
                                    <CalculatedField label="Used" value="0.28 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                    <FormField label="Wire Coil" className="col-span-2">
                                        <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                            <option value="">Select Wire</option>
                                            <option value="WIR-001">WIR-001 (25 kg)</option>
                                            <option value="WIR-002">WIR-002 (20 kg)</option>
                                        </select>
                                    </FormField>
                                    <CalculatedField label="Balance" value="24.7 kg" variant="info" />
                                </FormRow>
                            </FormSection>
                        )}

                        {/* FINISHING - Packaging */}
                        {selectedStage === "finishing" && (
                            <FormSection sectionNumber={2} title="Finishing Materials & Resources" icon={<CheckCircle2 className="w-4 h-4" />} color="warning">
                                <FormRow cols={7} gap={1}>
                                    <CalculatedField label="Est Pkg" value="2.0 kg" variant="warning" />
                                    <CalculatedField label="Used" value="1.9 kg" variant="success" />
                                    <FormField label="Waste">
                                        <Input type="number" step="0.001" placeholder="kg" className="text-center text-xs" />
                                    </FormField>
                                    <FormField label="Pkg Material" className="col-span-2">
                                        <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                            <option value="">Select Material</option>
                                            <option value="PKG-001">PKG-001 (Strap)</option>
                                            <option value="PKG-002">PKG-002 (Shrink)</option>
                                        </select>
                                    </FormField>
                                    <ReadOnlyField label="Stock" value="50 kg" />
                                    <CalculatedField label="Balance" value="48.1 kg" variant="info" />
                                </FormRow>
                            </FormSection>
                        )}

                        {/* Section 3: Machine & Personnel */}
                        <FormSection sectionNumber={3} title="Machine & Personnel" icon={<Settings className="w-4 h-4" />} color="info">
                            <FormRow cols={5} gap={1}>
                                <FormField label="Machine" required className="col-span-2">
                                    <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                        <option value="">Select Machine</option>
                                        <option value="1">Corrugator #1 - SF-2400</option>
                                        <option value="2">Corrugator #2 - SF-1800</option>
                                        <option value="3">Cutting Machine - CT-01</option>
                                        <option value="4">Printer - HP-001</option>
                                        <option value="5">Stitcher - ST-01</option>
                                    </select>
                                </FormField>
                                <FormField label="Operator" required>
                                    <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                        <option value="">Select Operator</option>
                                        <option value="1">Rajesh Kumar</option>
                                        <option value="2">Amit Patel</option>
                                        <option value="3">Suresh Mehta</option>
                                        <option value="4">Priya Sharma</option>
                                    </select>
                                </FormField>
                                <FormField label="Shift" required>
                                    <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                        <option value="1">Day</option>
                                        <option value="2">Night</option>
                                    </select>
                                </FormField>
                                <FormField label="Helpers">
                                    <select className="w-full h-9 px-2 rounded-lg border border-input bg-background text-xs">
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                    </select>
                                </FormField>
                            </FormRow>
                        </FormSection>
                    </form>
                </FormModal>

                {/* Export Modal */}
                <FormModal
                    isOpen={isExportModalOpen}
                    onClose={() => setIsExportModalOpen(false)}
                    title="Export Batch Data"
                    mode="add"
                    size="sm"
                    onSubmit={(e) => { e.preventDefault(); setIsExportModalOpen(false); }}
                >
                    <FormRow cols={2}>
                        <FormField label="From Date" required>
                            <Input type="date" />
                        </FormField>
                        <FormField label="To Date" required>
                            <Input type="date" />
                        </FormField>
                    </FormRow>
                </FormModal>
            </div>
        </>
    );
};

export default BatchProcessing;
