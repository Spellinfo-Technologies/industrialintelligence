import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    Filter,
    Package,
    AlertTriangle,
    AlertCircle,
    CheckCircle2,
    Plus,
    ChevronRight,
    ChevronDown,
    Layers,
    Scale,
    MapPin,
    Calendar,
    TrendingDown,
    TrendingUp,
    BarChart3,
    Eye,
    Edit,
    QrCode,
    Printer,
    RefreshCw,
    Truck,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SmartReorderPanel } from "@/components/ui/SmartReorderPanel";
import { reelApi } from "@/lib/api-client";

// Paper types for corrugation
const paperTypes = [
    { key: "kraft", label: "Kraft Paper", color: "orange" },
    { key: "flute", label: "Flute Paper", color: "blue" },
    { key: "liner", label: "Liner Paper", color: "green" },
    { key: "top", label: "Top Paper", color: "purple" },
];

// Stock status
const stockStatusConfig = {
    healthy: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30", label: "Healthy" },
    warning: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30", label: "Low Stock" },
    critical: { bg: "bg-signal-red/20", text: "text-signal-red", border: "border-signal-red/30", label: "Critical" },
    ordered: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30", label: "PO Raised" },
};

// Fallback reel inventory data - based on Laravel Reel model
const fallbackReels = [
    {
        id: "REEL-2024-001",
        paperType: "kraft",
        description: "Kraft Paper 180 GSM BF-22",
        specs: {
            gsm: 180,
            bf: 22,
            shade: "Natural Brown",
            width: 1600,
        },
        supplier: "ABC Paper Mills",
        batchNo: "BATCH-PM-2024-456",
        receivedDate: "Dec 15, 2024",
        location: "Rack A-12",
        weight: {
            initial: 850,
            current: 320,
            used: 530,
        },
        status: "warning",
        alertQty: 200,
        pricePerKg: 45,
        recentUsage: [
            { batchId: "BATCH-2024-1247", usedWeight: 180, date: "Dec 26" },
            { batchId: "BATCH-2024-1245", usedWeight: 200, date: "Dec 25" },
            { batchId: "BATCH-2024-1242", usedWeight: 150, date: "Dec 24" },
        ],
    },
    {
        id: "REEL-2024-002",
        paperType: "flute",
        description: "Flute Paper 120 GSM BF-18",
        specs: {
            gsm: 120,
            bf: 18,
            shade: "White",
            width: 1400,
        },
        supplier: "XYZ Paper Industries",
        batchNo: "BATCH-PM-2024-457",
        receivedDate: "Dec 18, 2024",
        location: "Rack B-05",
        weight: {
            initial: 720,
            current: 580,
            used: 140,
        },
        status: "healthy",
        alertQty: 150,
        pricePerKg: 38,
        recentUsage: [
            { batchId: "BATCH-2024-1248", usedWeight: 80, date: "Dec 27" },
            { batchId: "BATCH-2024-1246", usedWeight: 60, date: "Dec 26" },
        ],
    },
    {
        id: "REEL-2024-003",
        paperType: "liner",
        description: "Liner Paper 150 GSM BF-20",
        specs: {
            gsm: 150,
            bf: 20,
            shade: "Semi-Kraft",
            width: 1500,
        },
        supplier: "Premium Papers Ltd",
        batchNo: "BATCH-PM-2024-458",
        receivedDate: "Dec 20, 2024",
        location: "Rack A-08",
        weight: {
            initial: 680,
            current: 45,
            used: 635,
        },
        status: "critical",
        alertQty: 100,
        pricePerKg: 42,
        recentUsage: [
            { batchId: "BATCH-2024-1247", usedWeight: 365, date: "Dec 26" },
            { batchId: "BATCH-2024-1244", usedWeight: 270, date: "Dec 25" },
        ],
    },
    {
        id: "REEL-2024-004",
        paperType: "top",
        description: "Top Paper 200 GSM BF-24 Coated",
        specs: {
            gsm: 200,
            bf: 24,
            shade: "Bleached White",
            width: 1600,
        },
        supplier: "Elite Paper Corp",
        batchNo: "BATCH-PM-2024-459",
        receivedDate: "Dec 22, 2024",
        location: "Rack C-03",
        weight: {
            initial: 920,
            current: 780,
            used: 140,
        },
        status: "healthy",
        alertQty: 200,
        pricePerKg: 55,
        recentUsage: [
            { batchId: "BATCH-2024-1248", usedWeight: 140, date: "Dec 27" },
        ],
    },
    {
        id: "REEL-2024-005",
        paperType: "kraft",
        description: "Kraft Paper 140 GSM BF-18",
        specs: {
            gsm: 140,
            bf: 18,
            shade: "Natural Brown",
            width: 1200,
        },
        supplier: "ABC Paper Mills",
        batchNo: "BATCH-PM-2024-460",
        receivedDate: "Dec 10, 2024",
        location: "Rack A-15",
        weight: {
            initial: 600,
            current: 120,
            used: 480,
        },
        status: "critical",
        alertQty: 150,
        pricePerKg: 40,
        recentUsage: [
            { batchId: "BATCH-2024-1247", usedWeight: 200, date: "Dec 26" },
            { batchId: "BATCH-2024-1243", usedWeight: 280, date: "Dec 24" },
        ],
    },
];

// Summary stats
const inventorySummary = {
    totalReels: 42,
    totalWeight: 18500,
    criticalItems: 5,
    lowStock: 8,
    recentPOs: 3,
    avgDailyUsage: 850,
};

const MaterialInventory = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedReel, setSelectedReel] = useState<string | null>(null);
    const [reels, setReels] = useState(fallbackReels);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(inventorySummary);

    // Fetch reels from API
    useEffect(() => {
        const fetchReels = async () => {
            setLoading(true);
            try {
                const [reelsRes, summaryRes] = await Promise.all([
                    reelApi.getAll(),
                    reelApi.getInventorySummary()
                ]);

                if (reelsRes.data && Array.isArray(reelsRes.data) && reelsRes.data.length > 0) {
                    // Map API data to local format
                    setReels(reelsRes.data.map((r: any) => ({
                        id: r.reelId || r.id,
                        paperType: r.shade?.toLowerCase().includes('kraft') ? 'kraft' :
                            r.shade?.toLowerCase().includes('flute') ? 'flute' :
                                r.shade?.toLowerCase().includes('liner') ? 'liner' : 'top',
                        description: `${r.shade || 'Paper'} ${r.gsm} GSM BF-${r.bf}`,
                        specs: {
                            gsm: r.gsm || 0,
                            bf: r.bf || 0,
                            shade: r.shade || '',
                            width: r.reelSize || 0,
                        },
                        supplier: r.supplier?.name || 'Unknown Supplier',
                        batchNo: r.batchNo || '',
                        receivedDate: r.receivedDate || new Date().toLocaleDateString(),
                        location: r.location || 'Unassigned',
                        weight: {
                            initial: r.initialWeight || r.weight || 0,
                            current: r.currentWeight || r.weight || 0,
                            used: (r.initialWeight || r.weight || 0) - (r.currentWeight || r.weight || 0),
                        },
                        status: r.currentWeight <= r.alertQty ? 'critical' :
                            r.currentWeight <= r.alertQty * 1.5 ? 'warning' : 'healthy',
                        alertQty: r.alertQty || 100,
                        pricePerKg: r.pricePerKg || 0,
                        recentUsage: r.stockOuts?.slice(0, 3).map((s: any) => ({
                            batchId: s.batchId || 'Unknown',
                            usedWeight: s.weight || 0,
                            date: s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : '',
                        })) || [],
                    })));
                } else {
                    setReels(fallbackReels);
                }

                if (summaryRes.data) {
                    setSummary({
                        totalReels: summaryRes.data.totalReels || summary.totalReels,
                        totalWeight: summaryRes.data.totalWeight || summary.totalWeight,
                        criticalItems: summaryRes.data.criticalItems || summary.criticalItems,
                        lowStock: summaryRes.data.lowStock || summary.lowStock,
                        recentPOs: summaryRes.data.recentPOs || summary.recentPOs,
                        avgDailyUsage: summaryRes.data.avgDailyUsage || summary.avgDailyUsage,
                    });
                }
            } catch (error) {
                console.log('Using fallback reel data');
                setReels(fallbackReels);
            } finally {
                setLoading(false);
            }
        };

        fetchReels();
    }, []);

    const filteredReels = reels.filter(reel => {
        const matchesSearch = reel.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            reel.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            reel.supplier.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = filterType === "all" || reel.paperType === filterType;
        const matchesStatus = filterStatus === "all" || reel.status === filterStatus;
        return matchesSearch && matchesType && matchesStatus;
    });

    const selectedReelData = reels.find(r => r.id === selectedReel);

    return (
        <>
            <Helmet>
                <title>Material & Reel Inventory — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Track paper reel inventory with real-time stock levels, consumption tracking, and automatic low-stock alerts for corrugation manufacturing."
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
                                        <Layers className="w-8 h-8 text-neural-gold" />
                                        Material & Reel Inventory
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Real-time paper stock tracking with consumption analytics
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-3">
                                    <Button variant="outline" className="border-neural-gold/30">
                                        <QrCode className="w-4 h-4 mr-2" />
                                        Scan Reel
                                    </Button>
                                    <Button variant="gold">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Reel
                                    </Button>
                                </div>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
                                {[
                                    { label: "Total Reels", value: summary.totalReels, icon: <Layers className="w-4 h-4" />, color: "gold" },
                                    { label: "Total Stock", value: `${(summary.totalWeight / 1000).toFixed(1)}T`, icon: <Scale className="w-4 h-4" />, color: "blue" },
                                    { label: "Critical", value: summary.criticalItems, icon: <AlertTriangle className="w-4 h-4" />, color: "red" },
                                    { label: "Low Stock", value: summary.lowStock, icon: <AlertCircle className="w-4 h-4" />, color: "yellow" },
                                    { label: "POs Pending", value: summary.recentPOs, icon: <Truck className="w-4 h-4" />, color: "purple" },
                                    { label: "Daily Usage", value: `${summary.avgDailyUsage}kg`, icon: <TrendingDown className="w-4 h-4" />, color: "cyan" },
                                ].map((stat, i) => (
                                    <motion.div
                                        key={i}
                                        className={`p-4 rounded-xl glass-card border ${stat.color === "red" ? "border-signal-red/30" :
                                            stat.color === "yellow" ? "border-yellow-500/30" :
                                                "border-border/30"
                                            }`}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <div className={`flex items-center gap-2 mb-2 ${stat.color === "gold" ? "text-neural-gold" :
                                            stat.color === "blue" ? "text-blue-400" :
                                                stat.color === "red" ? "text-signal-red" :
                                                    stat.color === "yellow" ? "text-yellow-400" :
                                                        stat.color === "purple" ? "text-purple-400" :
                                                            "text-cyan-400"
                                            }`}>
                                            {stat.icon}
                                        </div>
                                        <span className="text-xl font-bold text-foreground">{stat.value}</span>
                                        <div className="text-xs text-muted-foreground">{stat.label}</div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Filters */}
                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                <div className="relative flex-1 max-w-xs">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search reel ID, description..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    className="h-10 px-4 rounded-md bg-background border border-input text-sm focus:border-neural-gold/60 focus:outline-none"
                                >
                                    <option value="all">All Paper Types</option>
                                    {paperTypes.map(pt => (
                                        <option key={pt.key} value={pt.key}>{pt.label}</option>
                                    ))}
                                </select>
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="h-10 px-4 rounded-md bg-background border border-input text-sm focus:border-neural-gold/60 focus:outline-none"
                                >
                                    <option value="all">All Status</option>
                                    <option value="healthy">Healthy</option>
                                    <option value="warning">Low Stock</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-4">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Reel List */}
                                <div className="lg:col-span-2">
                                    <div className="space-y-3">
                                        {filteredReels.map((reel, i) => {
                                            const statusStyle = stockStatusConfig[reel.status];
                                            const usagePercent = ((reel.weight.initial - reel.weight.current) / reel.weight.initial) * 100;
                                            const paperType = paperTypes.find(pt => pt.key === reel.paperType);

                                            return (
                                                <motion.div
                                                    key={reel.id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.03 }}
                                                >
                                                    <GlassCard
                                                        variant={selectedReel === reel.id ? "gold" : "default"}
                                                        className={`p-4 cursor-pointer ${selectedReel === reel.id ? 'ring-1 ring-neural-gold/50' : ''}`}
                                                        hoverEffect={true}
                                                    >
                                                        <div onClick={() => setSelectedReel(reel.id)}>
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div className="flex items-start gap-3">
                                                                    {/* Paper Type Icon */}
                                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${paperType?.color === "orange" ? "bg-orange-500/20 text-orange-400" :
                                                                        paperType?.color === "blue" ? "bg-blue-500/20 text-blue-400" :
                                                                            paperType?.color === "green" ? "bg-green-500/20 text-green-400" :
                                                                                "bg-purple-500/20 text-purple-400"
                                                                        }`}>
                                                                        <Layers className="w-5 h-5" />
                                                                    </div>

                                                                    <div>
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <span className="font-bold text-foreground">{reel.id}</span>
                                                                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                                                                                {statusStyle.label}
                                                                            </span>
                                                                        </div>
                                                                        <div className="text-sm text-foreground">{reel.description}</div>
                                                                        <div className="text-xs text-muted-foreground mt-1">
                                                                            {reel.specs.gsm} GSM • BF-{reel.specs.bf} • {reel.specs.width}mm width
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="text-right">
                                                                    <div className={`text-lg font-bold ${reel.status === "critical" ? "text-signal-red" :
                                                                        reel.status === "warning" ? "text-yellow-400" :
                                                                            "text-green-400"
                                                                        }`}>
                                                                        {reel.weight.current} kg
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        of {reel.weight.initial} kg
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Usage Progress */}
                                                            <div className="mb-3">
                                                                <div className="flex justify-between text-xs mb-1">
                                                                    <span className="text-muted-foreground">
                                                                        Used: {reel.weight.used} kg ({usagePercent.toFixed(0)}%)
                                                                    </span>
                                                                    <span className="text-muted-foreground flex items-center gap-1">
                                                                        <MapPin className="w-3 h-3" />
                                                                        {reel.location}
                                                                    </span>
                                                                </div>
                                                                <div className="h-2 bg-carbon-dark rounded-full overflow-hidden">
                                                                    <motion.div
                                                                        className={`h-full ${reel.status === "critical" ? "bg-gradient-to-r from-signal-red to-red-400" :
                                                                            reel.status === "warning" ? "bg-gradient-to-r from-yellow-500 to-yellow-400" :
                                                                                "bg-gradient-to-r from-green-500 to-green-400"
                                                                            }`}
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${usagePercent}%` }}
                                                                        transition={{ duration: 0.8 }}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Footer Info */}
                                                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                                <span>Supplier: {reel.supplier}</span>
                                                                <span>Received: {reel.receivedDate}</span>
                                                            </div>
                                                        </div>
                                                    </GlassCard>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Selected Reel Detail */}
                                <div className="lg:sticky lg:top-28">
                                    {selectedReelData ? (
                                        <motion.div
                                            key={selectedReelData.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                        >
                                            <GlassCard variant="gold" className="p-6">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <h2 className="text-xl font-bold text-foreground">{selectedReelData.id}</h2>
                                                        <p className="text-sm text-muted-foreground">{selectedReelData.description}</p>
                                                    </div>
                                                    <span className={`text-xs px-3 py-1 rounded-full ${stockStatusConfig[selectedReelData.status].bg} ${stockStatusConfig[selectedReelData.status].text} border ${stockStatusConfig[selectedReelData.status].border}`}>
                                                        {stockStatusConfig[selectedReelData.status].label}
                                                    </span>
                                                </div>

                                                {/* Specifications */}
                                                <div className="grid grid-cols-2 gap-3 mb-6">
                                                    {[
                                                        { label: "GSM", value: selectedReelData.specs.gsm },
                                                        { label: "BF", value: selectedReelData.specs.bf },
                                                        { label: "Width", value: `${selectedReelData.specs.width}mm` },
                                                        { label: "Shade", value: selectedReelData.specs.shade },
                                                    ].map((spec, i) => (
                                                        <div key={i} className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                            <div className="text-xs text-muted-foreground">{spec.label}</div>
                                                            <div className="font-medium text-foreground">{spec.value}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Weight Info */}
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3">Stock Level</h3>
                                                    <div className="flex items-end justify-between mb-2">
                                                        <div>
                                                            <span className={`text-3xl font-bold ${selectedReelData.status === "critical" ? "text-signal-red" :
                                                                selectedReelData.status === "warning" ? "text-yellow-400" :
                                                                    "text-green-400"
                                                                }`}>
                                                                {selectedReelData.weight.current}
                                                            </span>
                                                            <span className="text-lg text-muted-foreground ml-1">kg remaining</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-sm text-muted-foreground">Alert at</div>
                                                            <div className="font-semibold text-yellow-400">{selectedReelData.alertQty} kg</div>
                                                        </div>
                                                    </div>
                                                    <div className="h-3 bg-carbon-dark rounded-full overflow-hidden mb-2">
                                                        <div
                                                            className={`h-full ${selectedReelData.status === "critical" ? "bg-signal-red" :
                                                                selectedReelData.status === "warning" ? "bg-yellow-500" :
                                                                    "bg-green-500"
                                                                }`}
                                                            style={{ width: `${(selectedReelData.weight.current / selectedReelData.weight.initial) * 100}%` }}
                                                        />
                                                    </div>
                                                    <div className="flex justify-between text-xs text-muted-foreground">
                                                        <span>Initial: {selectedReelData.weight.initial} kg</span>
                                                        <span>Used: {selectedReelData.weight.used} kg</span>
                                                    </div>
                                                </div>

                                                {/* Recent Usage */}
                                                <div className="mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                        <BarChart3 className="w-4 h-4 text-neural-gold" />
                                                        Recent Consumption
                                                    </h3>
                                                    <div className="space-y-2">
                                                        {selectedReelData.recentUsage.map((usage, i) => (
                                                            <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-arc-black/30 border border-border/20">
                                                                <div className="text-sm">
                                                                    <span className="text-neural-gold">{usage.batchId}</span>
                                                                </div>
                                                                <div className="text-right">
                                                                    <span className="text-sm font-medium text-foreground">{usage.usedWeight} kg</span>
                                                                    <span className="text-xs text-muted-foreground ml-2">{usage.date}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-3">
                                                    <Button variant="outline" size="sm" className="flex-1 border-neural-gold/30">
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </Button>
                                                    <Button variant="outline" size="sm" className="border-neural-gold/30">
                                                        <Printer className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" className="border-neural-gold/30">
                                                        <QrCode className="w-4 h-4" />
                                                    </Button>
                                                </div>

                                                {selectedReelData.status === "critical" && (
                                                    <Button variant="gold" className="w-full mt-4">
                                                        <Truck className="w-4 h-4 mr-2" />
                                                        Raise Purchase Order
                                                    </Button>
                                                )}
                                            </GlassCard>
                                        </motion.div>
                                    ) : (
                                        <GlassCard variant="default" className="p-12 text-center">
                                            <Layers className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-semibold text-foreground mb-2">Select a Reel</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Click on any reel to view detailed information & consumption history
                                            </p>
                                        </GlassCard>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Smart Reorder Suggestions Section */}
                <section className="py-8">
                    <div className="container px-4 md:px-6 lg:px-8">
                        <SmartReorderPanel
                            onCreatePO={(reelIds) => {
                                console.log("Creating PO for reels:", reelIds);
                                // TODO: Navigate to PO creation or open modal
                            }}
                        />
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
};

export default MaterialInventory;
