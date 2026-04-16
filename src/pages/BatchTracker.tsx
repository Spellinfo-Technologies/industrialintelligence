import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    Filter,
    Package,
    Factory,
    Clock,
    CheckCircle2,
    AlertCircle,
    Play,
    Pause,
    ChevronRight,
    ChevronDown,
    Layers,
    Scissors,
    Printer,
    Box,
    Grid3X3,
    Hammer,
    Wrench,
    Target,
    Calendar,
    User,
    MoreVertical,
    Eye,
    TrendingUp,
    AlertTriangle,
    Zap,
    BarChart3,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { batchApi, ProductionBatch } from "@/lib/api-client";

// 9 Production Stages as per Laravel Factory OS
const productionStages = [
    { key: "corrugation", label: "Corrugation", icon: <Layers className="w-4 h-4" />, color: "orange" },
    { key: "cutting", label: "Cutting", icon: <Scissors className="w-4 h-4" />, color: "blue" },
    { key: "printing", label: "Printing", icon: <Printer className="w-4 h-4" />, color: "purple" },
    { key: "pasting", label: "Pasting", icon: <Box className="w-4 h-4" />, color: "cyan" },
    { key: "lamination", label: "Lamination", icon: <Grid3X3 className="w-4 h-4" />, color: "indigo" },
    { key: "creasing", label: "Creasing", icon: <Hammer className="w-4 h-4" />, color: "pink" },
    { key: "punching", label: "Punching", icon: <Target className="w-4 h-4" />, color: "red" },
    { key: "slotting", label: "Slotting", icon: <Wrench className="w-4 h-4" />, color: "yellow" },
    { key: "stitching", label: "Stitching", icon: <Zap className="w-4 h-4" />, color: "emerald" },
    { key: "finishing", label: "Finishing", icon: <CheckCircle2 className="w-4 h-4" />, color: "green" },
];

// Stage status colors
const stageStatusColors: Record<string, { bg: string; text: string; border: string }> = {
    completed: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30" },
    in_progress: { bg: "bg-orange-500/20", text: "text-orange-400", border: "border-orange-500/30" },
    pending: { bg: "bg-muted/20", text: "text-muted-foreground", border: "border-border/30" },
    skipped: { bg: "bg-gray-500/20", text: "text-gray-400", border: "border-gray-500/30" },
};

// Fallback mock data when API has no data
const fallbackBatches: ProductionBatch[] = [
    {
        id: "BATCH-2024-1247",
        batchNo: "PB-1247",
        customerId: "CUST001",
        customerName: "ABC Pharmaceuticals Pvt Ltd",
        partId: "PART-PHM-001",
        partName: "Pharmaceutical Carton 150x100x50",
        partSpec: { dimensions: { length: 150, width: 100, height: 50 }, ply: 3, printing: true, printingColor: "4+0", lamination: true },
        poNumber: "PO-2024-4521",
        poDate: "Dec 20, 2024",
        priority: "high",
        targetStartDate: "Dec 25, 2024",
        targetDispatchDate: "Dec 28, 2024",
        quantities: { approved: 5000, produced: 4750, pending: 250, instock: 0 },
        stages: {
            corrugation: { status: "completed", qty: 5200, rejectQty: 0, machine: "Corrugator #1", time: "Dec 25, 2:30 PM" },
            cutting: { status: "completed", qty: 5150, rejectQty: 50, machine: "Die Cut #1", time: "Dec 25, 6:00 PM" },
            printing: { status: "completed", qty: 5100, rejectQty: 50, machine: "Flexo #2", time: "Dec 26, 10:00 AM" },
            pasting: { status: "in_progress", qty: 3500, rejectQty: 50, machine: "Pasting #1", time: "In Progress" },
            lamination: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
            creasing: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
            punching: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
            slotting: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
            stitching: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
            finishing: { status: "pending", qty: 0, rejectQty: 0, machine: "-", time: "-" },
        },
        reelStockouts: [
            { reelId: "REEL-001", paper: "Top Kraft 180 GSM", weight: 450, usedWeight: 380 },
        ],
        qcChecker: "Amit Patel",
        manager: "Rajesh Kumar",
        branch: "Plant A - Hosur",
        status: "in_production",
    },
];

// Priority badge styling
const priorityStyles: Record<string, { bg: string; text: string; border: string; label: string }> = {
    high: { bg: "bg-signal-red/20", text: "text-signal-red", border: "border-signal-red/30", label: "URGENT" },
    medium: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30", label: "MEDIUM" },
    normal: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30", label: "NORMAL" },
};

// Status badge styling
const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
    scheduled: { bg: "bg-purple-500/20", text: "text-purple-400", label: "Scheduled" },
    in_production: { bg: "bg-orange-500/20", text: "text-orange-400", label: "In Production" },
    qc_pending: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "QC Pending" },
    completed: { bg: "bg-green-500/20", text: "text-green-400", label: "Completed" },
    instock: { bg: "bg-cyan-500/20", text: "text-cyan-400", label: "In Stock" },
};

const BatchTracker = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [expandedStage, setExpandedStage] = useState<string | null>(null);
    const [batches, setBatches] = useState<ProductionBatch[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ active: 0, scheduled: 0, totalBoxes: 0, avgStageTime: "2.5 hrs" });

    // Fetch batches from API
    useEffect(() => {
        const fetchBatches = async () => {
            setLoading(true);
            try {
                const [batchesRes, statsRes] = await Promise.all([
                    batchApi.getAll(filterStatus !== 'all' ? { status: filterStatus } : undefined),
                    batchApi.getStats(),
                ]);

                const data = batchesRes.data || [];
                if (data.length > 0) {
                    setBatches(data);
                    if (!selectedBatch) setSelectedBatch(data[0].id);
                } else {
                    setBatches(fallbackBatches);
                    if (!selectedBatch) setSelectedBatch(fallbackBatches[0].id);
                }

                const statsData = (statsRes.data as any) || {};
                setStats({
                    active: statsData.inProduction || batches.filter(b => b.status === 'in_production').length,
                    scheduled: statsData.scheduled || batches.filter(b => b.status === 'scheduled').length,
                    totalBoxes: statsData.totalProducedToday || 15420,
                    avgStageTime: statsData.avgStageTime || "2.5 hrs",
                });
            } catch (error) {
                console.log('Using fallback batch data');
                setBatches(fallbackBatches);
                if (!selectedBatch) setSelectedBatch(fallbackBatches[0].id);
            } finally {
                setLoading(false);
            }
        };

        fetchBatches();
    }, [filterStatus]);

    const filteredBatches = batches.filter(batch => {
        const matchesSearch = batch.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            batch.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            batch.partName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
    });

    const selectedBatchData = batches.find(b => b.id === selectedBatch);

    // Calculate overall progress
    const calculateProgress = (batch: ProductionBatch) => {
        const stages = Object.values(batch.stages);
        const completed = stages.filter(s => s.status === "completed").length;
        const total = stages.filter(s => s.status !== "skipped").length;
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    };

    // Get current stage
    const getCurrentStage = (batch: ProductionBatch) => {
        const stageEntries = Object.entries(batch.stages);
        const inProgress = stageEntries.find(([_, s]) => s.status === "in_progress");
        if (inProgress) return inProgress[0];
        const pending = stageEntries.find(([_, s]) => s.status === "pending");
        if (pending) return pending[0];
        return "finishing";
    };

    return (
        <>
            <Helmet>
                <title>Production Batch Tracker — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Track production batches through all 9 manufacturing stages. Real-time visibility from corrugation to finishing."
                />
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
                                        Production Batch Tracker
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        9-Stage Production Flow: Corrugation → Finishing
                                    </p>
                                </div>

                                {/* Search and Filter */}
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search batch, customer, part..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10 w-64"
                                        />
                                    </div>
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="h-10 px-4 rounded-md bg-background border border-input text-sm focus:border-neural-gold/60 focus:outline-none"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="scheduled">Scheduled</option>
                                        <option value="in_production">In Production</option>
                                        <option value="qc_pending">QC Pending</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                {[
                                    { label: "Active Batches", value: stats.active, icon: <Play className="w-4 h-4" />, color: "orange" },
                                    { label: "Scheduled", value: stats.scheduled, icon: <Calendar className="w-4 h-4" />, color: "purple" },
                                    { label: "Total Boxes Today", value: stats.totalBoxes.toLocaleString(), icon: <Package className="w-4 h-4" />, color: "gold" },
                                    { label: "Avg Stage Time", value: stats.avgStageTime, icon: <Clock className="w-4 h-4" />, color: "blue" },
                                ].map((stat, i) => (
                                    <motion.div
                                        key={i}
                                        className="p-4 rounded-xl glass-card border border-border/30"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <div className={`flex items-center gap-2 mb-2 ${stat.color === "orange" ? "text-orange-400" :
                                            stat.color === "purple" ? "text-purple-400" :
                                                stat.color === "gold" ? "text-neural-gold" :
                                                    "text-blue-400"
                                            }`}>
                                            {stat.icon}
                                            <span className="text-xs uppercase tracking-wider text-muted-foreground">{stat.label}</span>
                                        </div>
                                        <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-4">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Batch List */}
                                <div className="space-y-4">
                                    <h2 className="text-lg font-semibold text-foreground mb-3">Active Batches</h2>
                                    {filteredBatches.map((batch, i) => {
                                        const progress = calculateProgress(batch);
                                        const currentStage = getCurrentStage(batch);
                                        const stageInfo = productionStages.find(s => s.key === currentStage);

                                        return (
                                            <motion.div
                                                key={batch.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                            >
                                                <GlassCard
                                                    variant={selectedBatch === batch.id ? "gold" : "default"}
                                                    className={`p-4 cursor-pointer ${selectedBatch === batch.id ? 'ring-1 ring-neural-gold/50' : ''}`}
                                                    hoverEffect={true}
                                                >
                                                    <div onClick={() => setSelectedBatch(batch.id)}>
                                                        {/* Header */}
                                                        <div className="flex items-start justify-between mb-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-bold text-foreground">{batch.id}</span>
                                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${priorityStyles[batch.priority].bg} ${priorityStyles[batch.priority].text}`}>
                                                                        {priorityStyles[batch.priority].label}
                                                                    </span>
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">{batch.customerName}</div>
                                                            </div>
                                                            <span className={`text-xs px-2 py-1 rounded-full ${statusStyles[batch.status].bg} ${statusStyles[batch.status].text}`}>
                                                                {statusStyles[batch.status].label}
                                                            </span>
                                                        </div>

                                                        {/* Part Info */}
                                                        <div className="text-sm text-foreground mb-2">{batch.partName}</div>
                                                        <div className="text-xs text-muted-foreground mb-3">
                                                            {batch.partSpec?.ply || 3}-Ply • {batch.partSpec?.dimensions?.length || 0}×{batch.partSpec?.dimensions?.width || 0}×{batch.partSpec?.dimensions?.height || 0}mm
                                                        </div>

                                                        {/* Current Stage */}
                                                        {batch.status === "in_production" && stageInfo && (
                                                            <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                                                                <div className="text-orange-400">{stageInfo.icon}</div>
                                                                <span className="text-xs text-orange-400">Current: {stageInfo.label}</span>
                                                            </div>
                                                        )}

                                                        {/* Progress */}
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-xs text-muted-foreground">
                                                                {batch.quantities.produced.toLocaleString()} / {batch.quantities.approved.toLocaleString()} pcs
                                                            </span>
                                                            <span className="text-xs font-semibold text-neural-gold">{progress}%</span>
                                                        </div>
                                                        <div className="h-1.5 bg-carbon-dark rounded-full overflow-hidden">
                                                            <motion.div
                                                                className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${progress}%` }}
                                                                transition={{ duration: 0.8 }}
                                                            />
                                                        </div>
                                                    </div>
                                                </GlassCard>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Batch Detail */}
                                <div className="lg:col-span-2">
                                    {selectedBatchData ? (
                                        <motion.div
                                            key={selectedBatchData.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            <GlassCard variant="gold" className="p-6">
                                                {/* Header */}
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <h2 className="text-xl font-bold text-foreground">{selectedBatchData.id}</h2>
                                                            <span className={`text-xs px-2 py-1 rounded-full ${priorityStyles[selectedBatchData.priority].bg} ${priorityStyles[selectedBatchData.priority].text} border ${priorityStyles[selectedBatchData.priority].border}`}>
                                                                {priorityStyles[selectedBatchData.priority].label}
                                                            </span>
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">{selectedBatchData.customerName}</div>
                                                        <div className="text-sm text-foreground font-medium mt-1">{selectedBatchData.partName}</div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-xs text-muted-foreground">PO: {selectedBatchData.poNumber}</div>
                                                        <div className="text-xs text-muted-foreground">Due: {selectedBatchData.targetDispatchDate}</div>
                                                    </div>
                                                </div>

                                                {/* Quantities Summary */}
                                                <div className="grid grid-cols-4 gap-3 mb-6">
                                                    {[
                                                        { label: "Approved", value: selectedBatchData.quantities.approved, color: "blue" },
                                                        { label: "Produced", value: selectedBatchData.quantities.produced, color: "green" },
                                                        { label: "Pending", value: selectedBatchData.quantities.pending, color: "orange" },
                                                        { label: "In Stock", value: selectedBatchData.quantities.instock, color: "cyan" },
                                                    ].map((q, i) => (
                                                        <div key={i} className="p-3 rounded-lg bg-arc-black/50 border border-border/30 text-center">
                                                            <div className={`text-lg font-bold ${q.color === "blue" ? "text-blue-400" :
                                                                q.color === "green" ? "text-green-400" :
                                                                    q.color === "orange" ? "text-orange-400" :
                                                                        "text-cyan-400"
                                                                }`}>
                                                                {q.value.toLocaleString()}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">{q.label}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* 9-Stage Production Flow */}
                                                <div className="mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                                                        <BarChart3 className="w-4 h-4 text-neural-gold" />
                                                        9-Stage Production Flow
                                                    </h3>

                                                    <div className="space-y-2">
                                                        {productionStages.map((stage, i) => {
                                                            const stageData = selectedBatchData.stages[stage.key];
                                                            const statusStyle = stageStatusColors[stageData.status];
                                                            const isExpanded = expandedStage === stage.key;

                                                            return (
                                                                <motion.div
                                                                    key={stage.key}
                                                                    className={`rounded-lg border ${statusStyle.border} ${statusStyle.bg} overflow-hidden`}
                                                                    layout
                                                                >
                                                                    <div
                                                                        className="flex items-center justify-between p-3 cursor-pointer"
                                                                        onClick={() => setExpandedStage(isExpanded ? null : stage.key)}
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${statusStyle.bg} ${statusStyle.text}`}>
                                                                                {stageData.status === "completed" ? <CheckCircle2 className="w-4 h-4" /> : stage.icon}
                                                                            </div>
                                                                            <div>
                                                                                <div className={`font-medium ${statusStyle.text}`}>{stage.label}</div>
                                                                                <div className="text-xs text-muted-foreground">
                                                                                    {stageData.status === "skipped" ? "N/A" :
                                                                                        stageData.status === "pending" ? "Waiting" :
                                                                                            `${stageData.qty.toLocaleString()} pcs • ${stageData.machine}`}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-3">
                                                                            {stageData.rejectQty > 0 && (
                                                                                <span className="text-xs px-2 py-0.5 rounded bg-signal-red/20 text-signal-red">
                                                                                    -{stageData.rejectQty} reject
                                                                                </span>
                                                                            )}
                                                                            <span className={`text-xs ${statusStyle.text}`}>
                                                                                {stageData.time}
                                                                            </span>
                                                                            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                                                        </div>
                                                                    </div>

                                                                    <AnimatePresence>
                                                                        {isExpanded && stageData.status !== "skipped" && stageData.status !== "pending" && (
                                                                            <motion.div
                                                                                initial={{ height: 0, opacity: 0 }}
                                                                                animate={{ height: "auto", opacity: 1 }}
                                                                                exit={{ height: 0, opacity: 0 }}
                                                                                className="px-3 pb-3"
                                                                            >
                                                                                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border/30">
                                                                                    <div>
                                                                                        <div className="text-xs text-muted-foreground">Output Qty</div>
                                                                                        <div className="font-semibold text-foreground">{stageData.qty.toLocaleString()}</div>
                                                                                    </div>
                                                                                    <div>
                                                                                        <div className="text-xs text-muted-foreground">Reject Qty</div>
                                                                                        <div className="font-semibold text-signal-red">{stageData.rejectQty}</div>
                                                                                    </div>
                                                                                    <div>
                                                                                        <div className="text-xs text-muted-foreground">Machine</div>
                                                                                        <div className="font-semibold text-foreground">{stageData.machine}</div>
                                                                                    </div>
                                                                                </div>
                                                                            </motion.div>
                                                                        )}
                                                                    </AnimatePresence>
                                                                </motion.div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Reel Stockouts */}
                                                {selectedBatchData.reelStockouts.length > 0 && (
                                                    <div className="mb-6">
                                                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                            <Layers className="w-4 h-4 text-neural-gold" />
                                                            Material Consumption
                                                        </h3>
                                                        <div className="space-y-2">
                                                            {selectedBatchData.reelStockouts.map((reel, i) => (
                                                                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                                    <div>
                                                                        <div className="text-sm font-medium text-foreground">{reel.paper}</div>
                                                                        <div className="text-xs text-muted-foreground">Reel: {reel.reelId}</div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <div className="text-sm font-medium text-neural-gold">{reel.usedWeight} kg used</div>
                                                                        <div className="text-xs text-muted-foreground">of {reel.weight} kg</div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                <div className="flex items-center gap-3">
                                                    <Button variant="gold" className="flex-1">
                                                        <Eye className="w-4 h-4 mr-2" />
                                                        View Full Details
                                                    </Button>
                                                    <Button variant="outline" className="border-neural-gold/30">
                                                        <Printer className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    ) : (
                                        <GlassCard variant="default" className="p-12 text-center">
                                            <Factory className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-semibold text-foreground mb-2">Select a Batch</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Click on any batch to view detailed stage-wise tracking
                                            </p>
                                        </GlassCard>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default BatchTracker;
