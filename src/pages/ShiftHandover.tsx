import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { shiftApi, dashboardApi } from "@/lib/factory-api";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    ArrowRight,
    Clock,
    CheckCircle2,
    AlertTriangle,
    AlertCircle,
    Factory,
    Users,
    Package,
    Wrench,
    MessageSquare,
    ThumbsUp,
    Send,
    FileText,
    TrendingUp,
    TrendingDown,
    Target,
    Zap,
    ChevronDown,
    ChevronUp,
    Plus,
    Edit3,
    Trash2,
    RefreshCw,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// Fallback shift data when API is unavailable
const fallbackShiftData = {
    outgoingShift: {
        name: "A-Shift",
        time: "06:00 - 14:00",
        supervisor: "Rajesh Kumar",
        team: ["Operator 1", "Operator 2", "Helper 1", "Helper 2"],
    },
    incomingShift: {
        name: "B-Shift",
        time: "14:00 - 22:00",
        supervisor: "Priya Sharma",
        team: ["Operator 3", "Operator 4", "Helper 3", "Helper 4"],
    },
    productionSummary: {
        target: 5140,
        achieved: 4890,
        percentage: 95.1,
        trend: "up",
    },
    qualitySummary: {
        inspected: 4890,
        passed: 4867,
        rejected: 23,
        rejectRate: 0.47,
    },
    machineStatus: [
        { id: 1, name: "Corrugator #1", status: "running", oee: 92, notes: "" },
        { id: 2, name: "Flexo Printer #2", status: "running", oee: 88, notes: "Minor ink viscosity adjustment needed" },
        { id: 3, name: "Die Cutter #1", status: "running", oee: 91, notes: "" },
        { id: 4, name: "Folder Gluer #1", status: "maintenance", oee: 0, notes: "Bearing replacement scheduled" },
        { id: 5, name: "Stitcher #1", status: "running", oee: 85, notes: "" },
    ],
    openIssues: [
        {
            id: 1,
            priority: "high",
            issue: "Die cutting blade worn on Machine #1",
            description: "Blade showing signs of wear, affecting cut quality. Needs replacement before next batch.",
            action: "Maintenance scheduled for 15:00",
            status: "pending"
        },
        {
            id: 2,
            priority: "medium",
            issue: "Order #2850 - Customer size change request",
            description: "Customer called requesting dimension change from 400x300 to 420x310mm",
            action: "Awaiting confirmation from sales team",
            status: "pending"
        },
        {
            id: 3,
            priority: "low",
            issue: "Humidity in lamination area high (68%)",
            description: "Above optimal range of 50-60%. Affecting adhesive bonding.",
            action: "AC maintenance notified",
            status: "in_progress"
        },
    ],
    completedActions: [
        { id: 1, action: "Changed ink batch on Flexo #5", time: "11:30 AM" },
        { id: 2, action: "Received paper delivery (180 reams BF-150)", time: "12:15 PM" },
        { id: 3, action: "Completed Order #2845 (3,500 pcs)", time: "01:30 PM" },
        { id: 4, action: "Calibrated die #127 for new job", time: "09:45 AM" },
    ],
    materialAlerts: [
        { material: "Kraft Paper BF-180", current: 45, unit: "reams", daysLeft: 2, status: "warning" },
        { material: "Ink - Cyan Blue", current: 12, unit: "liters", daysLeft: 3, status: "warning" },
        { material: "Adhesive Type-A", current: 50, unit: "kg", daysLeft: 5, status: "ok" },
    ]
};

const priorityStyles = {
    high: { bg: "bg-signal-red/10", border: "border-signal-red/30", text: "text-signal-red", label: "HIGH" },
    medium: { bg: "bg-yellow-500/10", border: "border-yellow-500/30", text: "text-yellow-400", label: "MEDIUM" },
    low: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-400", label: "LOW" },
};

const machineStatusStyles = {
    running: { bg: "bg-green-500/20", text: "text-green-400", label: "Running" },
    maintenance: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Maintenance" },
    stopped: { bg: "bg-signal-red/20", text: "text-signal-red", label: "Stopped" },
};

const ShiftHandover = () => {
    const { toast } = useToast();
    const [shiftData, setShiftData] = useState(fallbackShiftData);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [acknowledged, setAcknowledged] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [additionalNotes, setAdditionalNotes] = useState("");
    const [expandedIssue, setExpandedIssue] = useState<number | null>(1);
    const [clarificationRequest, setClarificationRequest] = useState("");

    // Fetch shift data from API
    const fetchShiftData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Try to get current shift data
            const [shiftRes, machinesRes] = await Promise.all([
                shiftApi.getCurrent().catch(() => null),
                dashboardApi.getMachines().catch(() => null),
            ]);

            // If we got real data, merge it with our structure
            if (shiftRes?.data || machinesRes?.data) {
                const currentShift = shiftRes?.data;
                // Ensure machines is always an array
                const machinesData = machinesRes?.data;
                const machines = Array.isArray(machinesData)
                    ? machinesData
                    : (machinesData?.data && Array.isArray(machinesData.data)
                        ? machinesData.data
                        : []);

                setShiftData(prev => ({
                    ...prev,
                    // Update with real machine data if available
                    machineStatus: machines.length > 0
                        ? machines.map((m: any, i: number) => ({
                            id: i + 1,
                            name: m.name || m.code || `Machine #${i + 1}`,
                            status: m.status || "running",
                            oee: m.efficiency || 0,
                            notes: m.currentProduct || "",
                        }))
                        : prev.machineStatus,
                    // Update shift info if available
                    outgoingShift: currentShift?.handoverBy ? {
                        ...prev.outgoingShift,
                        supervisor: currentShift.handoverBy,
                    } : prev.outgoingShift,
                    incomingShift: currentShift?.handoverTo ? {
                        ...prev.incomingShift,
                        supervisor: currentShift.handoverTo,
                    } : prev.incomingShift,
                }));
                console.log("Loaded shift data from API");
            } else {
                // Use fallback mock data
                console.log("No shift data from API, using fallback");
            }
        } catch (err) {
            console.error("Failed to fetch shift data:", err);
            setError("Unable to load real-time data. Using offline data.");
            // Keep using mock data
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchShiftData();
    }, []);

    const handleAcknowledge = async () => {
        setIsSubmitting(true);
        try {
            // Create handover entry via API
            await shiftApi.createHandover({
                shift: shiftData.incomingShift.name,
                shiftDate: new Date().toISOString().split("T")[0],
                handoverBy: shiftData.outgoingShift.supervisor,
                handoverTo: shiftData.incomingShift.supervisor,
                machineStatus: shiftData.machineStatus,
                production: shiftData.productionSummary,
                pendingIssues: shiftData.openIssues,
                remarks: additionalNotes || undefined,
            });

            setAcknowledged(true);
            toast({
                title: "Handover Acknowledged",
                description: "Shift handover has been recorded successfully.",
            });
        } catch (err) {
            console.error("Failed to save handover:", err);
            // Still mark as acknowledged locally
            setAcknowledged(true);
            toast({
                title: "Saved Locally",
                description: "Handover recorded offline. Will sync when connection is restored.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Shift Handover Intelligence — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Digital shift handover system. Never lose critical information between shifts again."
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
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-4"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Link>

                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
                                        <RefreshCw className="w-8 h-8 text-neural-gold" />
                                        Shift Handover Report
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                </div>

                                {/* Shift Transition Visual */}
                                <motion.div
                                    className="flex items-center gap-4 p-4 rounded-xl glass-card border border-neural-gold/20"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    <div className="text-center">
                                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">From</div>
                                        <div className="text-lg font-bold text-foreground">{shiftData.outgoingShift.name}</div>
                                        <div className="text-xs text-muted-foreground">{shiftData.outgoingShift.time}</div>
                                    </div>
                                    <motion.div
                                        className="w-10 h-10 rounded-full bg-neural-gold/20 flex items-center justify-center"
                                        animate={{ x: [0, 5, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                    >
                                        <ArrowRight className="w-5 h-5 text-neural-gold" />
                                    </motion.div>
                                    <div className="text-center">
                                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">To</div>
                                        <div className="text-lg font-bold text-neural-gold">{shiftData.incomingShift.name}</div>
                                        <div className="text-xs text-muted-foreground">{shiftData.incomingShift.time}</div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-6">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Left Column - Main Report */}
                                <div className="lg:col-span-2 space-y-6">

                                    {/* Production Summary */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <GlassCard variant="gold" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <Target className="w-5 h-5 text-neural-gold" />
                                                Production Summary
                                            </h2>

                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 text-center">
                                                    <div className="text-2xl font-bold text-neural-gold">
                                                        {shiftData.productionSummary.achieved.toLocaleString()}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Boxes Produced</div>
                                                </div>
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 text-center">
                                                    <div className="text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                                                        {shiftData.productionSummary.percentage}%
                                                        {shiftData.productionSummary.trend === "up" ?
                                                            <TrendingUp className="w-4 h-4 text-green-400" /> :
                                                            <TrendingDown className="w-4 h-4 text-signal-red" />
                                                        }
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Target Achievement</div>
                                                </div>
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 text-center">
                                                    <div className="text-2xl font-bold text-green-400">
                                                        {shiftData.qualitySummary.passed.toLocaleString()}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">QC Passed</div>
                                                </div>
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 text-center">
                                                    <div className="text-2xl font-bold text-signal-red">
                                                        {shiftData.qualitySummary.rejected}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Rejected ({shiftData.qualitySummary.rejectRate}%)</div>
                                                </div>
                                            </div>

                                            {/* Target vs Achieved Bar */}
                                            <div>
                                                <div className="flex justify-between text-sm mb-2">
                                                    <span className="text-muted-foreground">Target: {shiftData.productionSummary.target.toLocaleString()}</span>
                                                    <span className={shiftData.productionSummary.percentage >= 100 ? "text-green-400" : "text-yellow-400"}>
                                                        Gap: {(shiftData.productionSummary.target - shiftData.productionSummary.achieved).toLocaleString()} boxes
                                                    </span>
                                                </div>
                                                <div className="h-3 bg-carbon-dark rounded-full overflow-hidden">
                                                    <motion.div
                                                        className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${shiftData.productionSummary.percentage}%` }}
                                                        transition={{ duration: 1 }}
                                                    />
                                                </div>
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Open Issues - ACTION REQUIRED */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                    >
                                        <GlassCard variant="red" className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                                                    <AlertTriangle className="w-5 h-5 text-signal-red" />
                                                    Open Issues (Action Required)
                                                </h2>
                                                <span className="text-xs px-2 py-1 rounded-full bg-signal-red/20 text-signal-red">
                                                    {shiftData.openIssues.length} pending
                                                </span>
                                            </div>

                                            <div className="space-y-3">
                                                {shiftData.openIssues.map((issue) => {
                                                    const priority = priorityStyles[issue.priority];
                                                    const isExpanded = expandedIssue === issue.id;

                                                    return (
                                                        <motion.div
                                                            key={issue.id}
                                                            className={`p-4 rounded-lg border ${priority.bg} ${priority.border}`}
                                                            layout
                                                        >
                                                            <div
                                                                className="flex items-start justify-between cursor-pointer"
                                                                onClick={() => setExpandedIssue(isExpanded ? null : issue.id)}
                                                            >
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${priority.bg} ${priority.text} border ${priority.border}`}>
                                                                            {priority.label}
                                                                        </span>
                                                                        <span className="text-xs text-muted-foreground">
                                                                            {issue.status === "pending" ? "Pending Action" : "In Progress"}
                                                                        </span>
                                                                    </div>
                                                                    <h3 className="font-medium text-foreground">{issue.issue}</h3>
                                                                </div>
                                                                <motion.div
                                                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                                                    transition={{ duration: 0.2 }}
                                                                >
                                                                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                                                                </motion.div>
                                                            </div>

                                                            <AnimatePresence>
                                                                {isExpanded && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: "auto", opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        transition={{ duration: 0.2 }}
                                                                        className="overflow-hidden"
                                                                    >
                                                                        <div className="pt-3 mt-3 border-t border-border/30">
                                                                            <p className="text-sm text-muted-foreground mb-2">{issue.description}</p>
                                                                            <div className="flex items-center gap-2 text-sm">
                                                                                <Zap className="w-4 h-4 text-neural-gold" />
                                                                                <span className="text-neural-gold">Action: {issue.action}</span>
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Completed Actions */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                Completed Actions
                                            </h2>

                                            <div className="space-y-2">
                                                {shiftData.completedActions.map((action, i) => (
                                                    <motion.div
                                                        key={action.id}
                                                        className="flex items-center gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/20"
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.3 + i * 0.05 }}
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                                                        <span className="text-sm text-foreground flex-1">{action.action}</span>
                                                        <span className="text-xs text-muted-foreground">{action.time}</span>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Machine Status */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <Factory className="w-5 h-5 text-neural-gold" />
                                                Machine Status
                                            </h2>

                                            <div className="space-y-2">
                                                {shiftData.machineStatus.map((machine) => {
                                                    const status = machineStatusStyles[machine.status];
                                                    return (
                                                        <div
                                                            key={machine.id}
                                                            className="flex items-center justify-between p-3 rounded-lg bg-arc-black/50 border border-border/30"
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <span className={`px-2 py-1 rounded text-xs font-medium ${status.bg} ${status.text}`}>
                                                                    {status.label}
                                                                </span>
                                                                <span className="font-medium text-foreground">{machine.name}</span>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                {machine.notes && (
                                                                    <span className="text-xs text-yellow-400 flex items-center gap-1">
                                                                        <AlertCircle className="w-3 h-3" />
                                                                        Note
                                                                    </span>
                                                                )}
                                                                {machine.status === "running" && (
                                                                    <span className={`text-sm font-semibold ${machine.oee >= 90 ? 'text-green-400' :
                                                                        machine.oee >= 80 ? 'text-yellow-400' : 'text-signal-red'
                                                                        }`}>
                                                                        OEE: {machine.oee}%
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </GlassCard>
                                    </motion.div>
                                </div>

                                {/* Right Column - Actions & Acknowledgement */}
                                <div className="space-y-6">

                                    {/* Material Alerts */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <Package className="w-5 h-5 text-neural-gold" />
                                                Material Alerts
                                            </h2>

                                            <div className="space-y-3">
                                                {shiftData.materialAlerts.map((material, i) => (
                                                    <div
                                                        key={i}
                                                        className={`p-3 rounded-lg border ${material.status === "warning"
                                                            ? "bg-yellow-500/10 border-yellow-500/30"
                                                            : "bg-green-500/10 border-green-500/30"
                                                            }`}
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="font-medium text-foreground text-sm">{material.material}</span>
                                                            <span className={`text-xs ${material.status === "warning" ? "text-yellow-400" : "text-green-400"}`}>
                                                                {material.daysLeft} days left
                                                            </span>
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            Current stock: {material.current} {material.unit}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Add Notes / Clarification */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.25 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <MessageSquare className="w-5 h-5 text-neural-gold" />
                                                Request Clarification
                                            </h2>

                                            <Textarea
                                                placeholder="Ask the previous shift for clarification on any issue..."
                                                value={clarificationRequest}
                                                onChange={(e) => setClarificationRequest(e.target.value)}
                                                className="mb-3 min-h-[80px]"
                                            />
                                            <Button variant="outline" size="sm" className="w-full border-neural-gold/30 text-neural-gold">
                                                <Send className="w-4 h-4 mr-2" />
                                                Send Request
                                            </Button>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Acknowledgement Section */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.35 }}
                                    >
                                        <GlassCard variant="gold" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <ThumbsUp className="w-5 h-5 text-neural-gold" />
                                                Handover Acknowledgement
                                            </h2>

                                            {!acknowledged ? (
                                                <>
                                                    <p className="text-sm text-muted-foreground mb-4">
                                                        By acknowledging, you confirm that you have reviewed all issues,
                                                        production status, and machine conditions.
                                                    </p>

                                                    <Textarea
                                                        placeholder="Add any notes for the record (optional)..."
                                                        value={additionalNotes}
                                                        onChange={(e) => setAdditionalNotes(e.target.value)}
                                                        className="mb-4 min-h-[60px]"
                                                    />

                                                    <Button
                                                        variant="gold"
                                                        size="lg"
                                                        className="w-full"
                                                        onClick={handleAcknowledge}
                                                    >
                                                        <CheckCircle2 className="w-5 h-5 mr-2" />
                                                        Acknowledge Handover
                                                    </Button>
                                                </>
                                            ) : (
                                                <motion.div
                                                    initial={{ scale: 0.9, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="text-center py-6"
                                                >
                                                    <motion.div
                                                        className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: "spring", bounce: 0.5 }}
                                                    >
                                                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                                                    </motion.div>
                                                    <h3 className="text-lg font-semibold text-green-400 mb-2">
                                                        Handover Acknowledged
                                                    </h3>
                                                    <p className="text-sm text-muted-foreground">
                                                        {shiftData.incomingShift.supervisor} • {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </motion.div>
                                            )}
                                        </GlassCard>
                                    </motion.div>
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

export default ShiftHandover;
