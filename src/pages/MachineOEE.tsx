import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    Factory,
    Settings,
    Play,
    Pause,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Gauge,
    Zap,
    TrendingUp,
    TrendingDown,
    Thermometer,
    Droplets,
    Activity,
    BarChart3,
    Calendar,
    Wrench,
    Power,
    Target,
    Timer,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OEEAnalyticsPanel } from "@/components/ui/OEEAnalyticsPanel";
import { oeeApi, MachineOEEData, OEELiveDashboard } from "@/lib/api-client";

// Machine types for corrugation factory
const machineTypes = [
    { key: "corrugator", label: "Corrugator", icon: "🏭" },
    { key: "die_cutter", label: "Die Cutter", icon: "✂️" },
    { key: "flexo_printer", label: "Flexo Printer", icon: "🖨️" },
    { key: "folder_gluer", label: "Folder Gluer", icon: "📦" },
    { key: "stitcher", label: "Stitcher", icon: "🧵" },
    { key: "laminator", label: "Laminator", icon: "🔲" },
];

// Machine status configurations
const machineStatusConfig: Record<string, { bg: string; text: string; border: string; label: string; dot: string }> = {
    running: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30", label: "Running", dot: "bg-green-500" },
    idle: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30", label: "Idle", dot: "bg-blue-500" },
    maintenance: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30", label: "Maintenance", dot: "bg-yellow-500" },
    breakdown: { bg: "bg-signal-red/20", text: "text-signal-red", border: "border-signal-red/30", label: "Breakdown", dot: "bg-signal-red" },
    scheduled: { bg: "bg-purple-500/20", text: "text-purple-400", border: "border-purple-500/30", label: "Scheduled", dot: "bg-purple-500" },
};

// Fallback data when API has no data
const fallbackMachines: MachineOEEData[] = [
    {
        machineId: "MACH-001",
        machineCode: "COR-001",
        machineName: "Corrugator Line #1",
        type: "corrugator",
        model: "Fosber Quantum X",
        manufacturer: "Fosber S.p.A",
        location: "Bay 1, Section A",
        status: "running",
        operator: "Rajesh Kumar",
        currentJob: {
            batchId: "BATCH-2024-1247",
            partName: "Pharmaceutical Carton 150x100x50",
            startTime: "06:00 AM",
            targetQty: 5000,
            producedQty: 3200,
        },
        oee: {
            availability: 94.5,
            performance: 88.2,
            quality: 98.7,
            overall: 82.4,
        },
        speed: { current: 145, max: 180, unit: "m/min" },
        metrics: { temperature: 68, humidity: 45, powerConsumption: 125, operatingHours: 4520 },
        maintenance: { lastDate: "Dec 20, 2024", nextDate: "Jan 20, 2025", status: "ok" },
        alerts: [{ type: "warning", message: "Bearing temperature slightly elevated", time: "15 min ago" }],
    },
    {
        machineId: "MACH-002",
        machineCode: "FLX-001",
        machineName: "Flexo Printer #1",
        type: "flexo_printer",
        model: "Bobst Master DRO",
        manufacturer: "Bobst Group",
        location: "Bay 2, Section B",
        status: "running",
        operator: "Amit Patel",
        currentJob: {
            batchId: "BATCH-2024-1248",
            partName: "Food Grade Box 300x200x150",
            startTime: "07:30 AM",
            targetQty: 12000,
            producedQty: 6500,
        },
        oee: {
            availability: 92.1,
            performance: 85.6,
            quality: 97.2,
            overall: 76.6,
        },
        speed: { current: 8500, max: 12000, unit: "sph" },
        metrics: { temperature: 42, humidity: 50, powerConsumption: 85, operatingHours: 3890 },
        maintenance: { lastDate: "Dec 15, 2024", nextDate: "Jan 15, 2025", status: "ok" },
        alerts: [],
    },
    {
        machineId: "MACH-003",
        machineCode: "DIE-001",
        machineName: "Die Cutter #1",
        type: "die_cutter",
        model: "Bobst Expertcut 1.6",
        manufacturer: "Bobst Group",
        location: "Bay 3, Section C",
        status: "running",
        operator: "Suresh Mehta",
        currentJob: {
            batchId: "BATCH-2024-1247",
            partName: "Pharmaceutical Carton 150x100x50",
            startTime: "09:00 AM",
            targetQty: 5000,
            producedQty: 4200,
        },
        oee: {
            availability: 96.2,
            performance: 91.4,
            quality: 99.1,
            overall: 87.2,
        },
        speed: { current: 4200, max: 5500, unit: "sph" },
        metrics: { temperature: 38, humidity: 48, powerConsumption: 65, operatingHours: 2150 },
        maintenance: { lastDate: "Dec 22, 2024", nextDate: "Jan 22, 2025", status: "ok" },
        alerts: [],
    },
    {
        machineId: "MACH-004",
        machineCode: "FLG-001",
        machineName: "Folder Gluer #1",
        type: "folder_gluer",
        model: "Bobst Expertfold 110",
        manufacturer: "Bobst Group",
        location: "Bay 4, Section D",
        status: "maintenance",
        operator: "-",
        currentJob: undefined,
        oee: { availability: 0, performance: 0, quality: 0, overall: 0 },
        speed: { current: 0, max: 6000, unit: "sph" },
        metrics: { temperature: 25, humidity: 52, powerConsumption: 0, operatingHours: 1820 },
        maintenance: { lastDate: "Dec 27, 2024", nextDate: "Dec 27, 2024", status: "in_progress", issue: "Belt replacement and calibration" },
        alerts: [{ type: "info", message: "Scheduled maintenance in progress", time: "2 hours ago" }],
    },
];

const fallbackSummary = {
    totalMachines: 8,
    running: 6,
    maintenance: 1,
    idle: 1,
    avgOEE: 79.4,
    targetOEE: 85,
    totalProduction: 15420,
    targetProduction: 20000,
};

const MachineOEE = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedMachine, setSelectedMachine] = useState<string | null>(null);
    const [machines, setMachines] = useState<MachineOEEData[]>([]);
    const [plantSummary, setPlantSummary] = useState(fallbackSummary);
    const [loading, setLoading] = useState(true);

    // Fetch machines from API
    useEffect(() => {
        const fetchMachines = async () => {
            setLoading(true);
            try {
                const response = await oeeApi.getLiveDashboard();
                const data = response.data as OEELiveDashboard;

                if (data?.machines && data.machines.length > 0) {
                    setMachines(data.machines);
                    if (!selectedMachine) setSelectedMachine(data.machines[0].machineId);
                    setPlantSummary({
                        totalMachines: data.summary.total,
                        running: data.summary.running,
                        maintenance: data.summary.maintenance,
                        idle: data.summary.idle,
                        avgOEE: data.plantOEE,
                        targetOEE: data.targetOEE,
                        totalProduction: data.totalProduction,
                        targetProduction: data.targetProduction,
                    });
                } else {
                    setMachines(fallbackMachines);
                    if (!selectedMachine) setSelectedMachine(fallbackMachines[0].machineId);
                }
            } catch (error) {
                console.log('Using fallback machine data');
                setMachines(fallbackMachines);
                if (!selectedMachine) setSelectedMachine(fallbackMachines[0].machineId);
            } finally {
                setLoading(false);
            }
        };

        fetchMachines();
        // Refresh every 30 seconds for live dashboard
        const interval = setInterval(fetchMachines, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredMachines = machines.filter(machine => {
        const matchesSearch = machine.machineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            machine.machineCode.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === "all" || machine.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const selectedMachineData = machines.find(m => m.machineId === selectedMachine);

    // OEE color based on value
    const getOEEColor = (oee: number) => {
        if (oee >= 85) return "text-green-400";
        if (oee >= 70) return "text-yellow-400";
        return "text-signal-red";
    };

    const getOEEBg = (oee: number) => {
        if (oee >= 85) return "bg-green-500";
        if (oee >= 70) return "bg-yellow-500";
        return "bg-signal-red";
    };

    return (
        <>
            <Helmet>
                <title>Machine OEE Dashboard — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Real-time OEE monitoring for corrugation factory machines. Track availability, performance, and quality metrics."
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
                                        <Gauge className="w-8 h-8 text-neural-gold" />
                                        Machine OEE Dashboard
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Real-time OEE monitoring: Availability × Performance × Quality
                                    </p>
                                </div>

                                {/* Plant OEE Gauge */}
                                <div className="flex items-center gap-6">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-neural-gold">{plantSummary.avgOEE}%</div>
                                        <div className="text-xs text-muted-foreground">Plant OEE</div>
                                    </div>
                                    <div className="h-12 w-px bg-border/30" />
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded-full bg-green-500" />
                                            <span className="text-sm text-foreground">{plantSummary.running}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                            <span className="text-sm text-foreground">{plantSummary.maintenance}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded-full bg-blue-500" />
                                            <span className="text-sm text-foreground">{plantSummary.idle}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="relative flex-1 max-w-xs">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search machine..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="h-10 px-4 rounded-md bg-background border border-input text-sm focus:border-neural-gold/60 focus:outline-none"
                                >
                                    <option value="all">All Status</option>
                                    <option value="running">Running</option>
                                    <option value="idle">Idle</option>
                                    <option value="maintenance">Maintenance</option>
                                    <option value="breakdown">Breakdown</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-4">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Machine List */}
                                <div className="space-y-3">
                                    {filteredMachines.map((machine, i) => {
                                        const statusStyle = machineStatusConfig[machine.status];
                                        const typeInfo = machineTypes.find(t => t.key === machine.type);

                                        return (
                                            <motion.div
                                                key={machine.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.03 }}
                                            >
                                                <GlassCard
                                                    variant={selectedMachine === machine.machineId ? "gold" : "default"}
                                                    className={`p-4 cursor-pointer ${selectedMachine === machine.machineId ? 'ring-1 ring-neural-gold/50' : ''}`}
                                                    hoverEffect={true}
                                                >
                                                    <div onClick={() => setSelectedMachine(machine.machineId)}>
                                                        {/* Header */}
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="flex items-start gap-3">
                                                                <div className="text-2xl">{typeInfo?.icon}</div>
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className="font-bold text-foreground">{machine.machineCode}</span>
                                                                        <div className={`w-2 h-2 rounded-full ${statusStyle.dot} ${machine.status === "running" ? "animate-pulse" : ""}`} />
                                                                    </div>
                                                                    <div className="text-sm text-foreground">{machine.machineName}</div>
                                                                </div>
                                                            </div>
                                                            <span className={`text-xs px-2 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                                                                {statusStyle.label}
                                                            </span>
                                                        </div>

                                                        {/* OEE Gauge */}
                                                        {machine.status === "running" && (
                                                            <div className="mb-3">
                                                                <div className="flex justify-between text-xs mb-1">
                                                                    <span className="text-muted-foreground">OEE</span>
                                                                    <span className={getOEEColor(machine.oee.overall)}>{machine.oee.overall}%</span>
                                                                </div>
                                                                <div className="h-2 bg-carbon-dark rounded-full overflow-hidden">
                                                                    <motion.div
                                                                        className={`h-full ${getOEEBg(machine.oee.overall)}`}
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${machine.oee.overall}%` }}
                                                                        transition={{ duration: 0.8 }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Current Job */}
                                                        {machine.currentJob && (
                                                            <div className="text-xs text-muted-foreground">
                                                                <span className="text-neural-gold">{machine.currentJob.batchId}</span>
                                                                <span className="mx-1">•</span>
                                                                <span>{machine.currentJob.producedQty}/{machine.currentJob.targetQty}</span>
                                                            </div>
                                                        )}

                                                        {/* Maintenance */}
                                                        {machine.status === "maintenance" && (
                                                            <div className="text-xs text-yellow-400">
                                                                {machine.maintenance?.issue}
                                                            </div>
                                                        )}
                                                    </div>
                                                </GlassCard>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Machine Detail */}
                                <div className="lg:col-span-2">
                                    {selectedMachineData ? (
                                        <motion.div
                                            key={selectedMachineData.machineId}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            <GlassCard variant="gold" className="p-6">
                                                {/* Header */}
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="text-3xl">{machineTypes.find(t => t.key === selectedMachineData.type)?.icon}</span>
                                                            <div>
                                                                <h2 className="text-xl font-bold text-foreground">{selectedMachineData.machineName}</h2>
                                                                <p className="text-sm text-muted-foreground">{selectedMachineData.model} • {selectedMachineData.manufacturer}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-xs px-3 py-1 rounded-full ${machineStatusConfig[selectedMachineData.status].bg} ${machineStatusConfig[selectedMachineData.status].text} border ${machineStatusConfig[selectedMachineData.status].border}`}>
                                                            {machineStatusConfig[selectedMachineData.status].label}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* OEE Breakdown */}
                                                {selectedMachineData.status === "running" && (
                                                    <div className="mb-6">
                                                        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                                                            <Gauge className="w-4 h-4 text-neural-gold" />
                                                            OEE Breakdown
                                                        </h3>
                                                        <div className="grid grid-cols-4 gap-4">
                                                            {[
                                                                { label: "Availability", value: selectedMachineData.oee.availability, target: 95, color: "blue" },
                                                                { label: "Performance", value: selectedMachineData.oee.performance, target: 90, color: "purple" },
                                                                { label: "Quality", value: selectedMachineData.oee.quality, target: 99, color: "green" },
                                                                { label: "Overall OEE", value: selectedMachineData.oee.overall, target: 85, color: "gold" },
                                                            ].map((metric, i) => (
                                                                <div key={i} className={`p-4 rounded-xl ${metric.color === "gold" ? "bg-neural-gold/10 border border-neural-gold/30" :
                                                                    "bg-arc-black/50 border border-border/30"
                                                                    }`}>
                                                                    <div className="text-xs text-muted-foreground mb-2">{metric.label}</div>
                                                                    <div className={`text-2xl font-bold ${metric.color === "gold" ? "text-neural-gold" :
                                                                        metric.color === "blue" ? "text-blue-400" :
                                                                            metric.color === "purple" ? "text-purple-400" :
                                                                                "text-green-400"
                                                                        }`}>
                                                                        {metric.value}%
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">Target: {metric.target}%</div>
                                                                    <div className="h-1.5 bg-carbon-dark rounded-full mt-2 overflow-hidden">
                                                                        <motion.div
                                                                            className={`h-full ${metric.color === "gold" ? "bg-neural-gold" :
                                                                                metric.color === "blue" ? "bg-blue-500" :
                                                                                    metric.color === "purple" ? "bg-purple-500" :
                                                                                        "bg-green-500"
                                                                                }`}
                                                                            initial={{ width: 0 }}
                                                                            animate={{ width: `${metric.value}%` }}
                                                                            transition={{ duration: 0.8, delay: i * 0.1 }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Current Job */}
                                                {selectedMachineData.currentJob && (
                                                    <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 mb-6">
                                                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                            <Target className="w-4 h-4 text-neural-gold" />
                                                            Current Job
                                                        </h3>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            <div>
                                                                <div className="text-xs text-muted-foreground">Batch ID</div>
                                                                <div className="font-bold text-neural-gold">{selectedMachineData.currentJob.batchId}</div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-muted-foreground">Started</div>
                                                                <div className="font-semibold text-foreground">{selectedMachineData.currentJob.startTime}</div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-muted-foreground">Progress</div>
                                                                <div className="font-semibold text-foreground">
                                                                    {selectedMachineData.currentJob.producedQty}/{selectedMachineData.currentJob.targetQty}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-muted-foreground">Speed</div>
                                                                <div className="font-semibold text-green-400">
                                                                    {selectedMachineData.speed?.current} {selectedMachineData.speed?.unit}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="mt-3">
                                                            <div className="text-sm text-foreground mb-2">{selectedMachineData.currentJob.partName}</div>
                                                            <div className="h-2 bg-carbon-dark rounded-full overflow-hidden">
                                                                <motion.div
                                                                    className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${(selectedMachineData.currentJob.producedQty / selectedMachineData.currentJob.targetQty) * 100}%` }}
                                                                    transition={{ duration: 0.8 }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Machine Metrics */}
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                            <Thermometer className="w-4 h-4" />
                                                            <span className="text-xs">Temperature</span>
                                                        </div>
                                                        <div className={`font-bold ${(selectedMachineData.metrics?.temperature ?? 0) > 65 ? "text-yellow-400" : "text-foreground"}`}>
                                                            {selectedMachineData.metrics?.temperature ?? 'N/A'}°C
                                                        </div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                            <Droplets className="w-4 h-4" />
                                                            <span className="text-xs">Humidity</span>
                                                        </div>
                                                        <div className="font-bold text-foreground">{selectedMachineData.metrics?.humidity ?? 'N/A'}%</div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                            <Zap className="w-4 h-4" />
                                                            <span className="text-xs">Power</span>
                                                        </div>
                                                        <div className="font-bold text-foreground">{selectedMachineData.metrics?.powerConsumption ?? 'N/A'} kW</div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                            <Timer className="w-4 h-4" />
                                                            <span className="text-xs">Operating Hours</span>
                                                        </div>
                                                        <div className="font-bold text-foreground">{selectedMachineData.metrics?.operatingHours?.toLocaleString() ?? 'N/A'} hrs</div>
                                                    </div>
                                                </div>

                                                {/* Maintenance Info */}
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                        <Wrench className="w-4 h-4 text-neural-gold" />
                                                        Maintenance
                                                    </h3>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <div className="text-xs text-muted-foreground">Last Maintenance</div>
                                                            <div className="font-semibold text-foreground">{selectedMachineData.maintenance?.lastDate ?? 'N/A'}</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground">Next Scheduled</div>
                                                            <div className={`font-semibold ${selectedMachineData.maintenance?.status === "in_progress" ? "text-yellow-400" : "text-foreground"
                                                                }`}>
                                                                {selectedMachineData.maintenance?.nextDate ?? 'N/A'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {selectedMachineData.maintenance?.issue && (
                                                        <div className="mt-3 p-2 rounded bg-yellow-500/10 border border-yellow-500/30">
                                                            <span className="text-sm text-yellow-400">{selectedMachineData.maintenance.issue}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Alerts */}
                                                {(selectedMachineData.alerts?.length ?? 0) > 0 && (
                                                    <div className="space-y-2 mb-6">
                                                        {selectedMachineData.alerts.map((alert, i) => (
                                                            <div key={i} className={`p-3 rounded-lg flex items-start gap-2 ${alert.type === "warning" ? "bg-yellow-500/10 border border-yellow-500/30" :
                                                                "bg-blue-500/10 border border-blue-500/30"
                                                                }`}>
                                                                <AlertTriangle className={`w-4 h-4 mt-0.5 ${alert.type === "warning" ? "text-yellow-400" : "text-blue-400"
                                                                    }`} />
                                                                <div className="flex-1">
                                                                    <div className={`text-sm ${alert.type === "warning" ? "text-yellow-400" : "text-blue-400"}`}>
                                                                        {alert.message}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">{alert.time}</div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Machine Info */}
                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                    <div>
                                                        <span className="text-muted-foreground">Operator:</span>
                                                        <span className="text-foreground ml-2">{selectedMachineData.operator}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted-foreground">Location:</span>
                                                        <span className="text-foreground ml-2">{selectedMachineData.location}</span>
                                                    </div>
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    ) : (
                                        <GlassCard variant="default" className="p-12 text-center">
                                            <Factory className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-semibold text-foreground mb-2">Select a Machine</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Click on any machine to view detailed OEE metrics
                                            </p>
                                        </GlassCard>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                {/* OEE Analytics Section - Shows when machine is selected */}
                {selectedMachine && (
                    <section className="py-8">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <OEEAnalyticsPanel machineId={selectedMachine} />
                        </div>
                    </section>
                )}

                <Footer />
            </div>
        </>
    );
};

export default MachineOEE;
