import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Sun,
    Moon,
    Sunrise,
    Calendar,
    AlertTriangle,
    AlertCircle,
    CheckCircle2,
    Clock,
    Package,
    Factory,
    Wrench,
    TrendingUp,
    TrendingDown,
    Users,
    Zap,
    ChevronRight,
    Bell,
    Target,
    Activity,
    Thermometer,
    Droplets,
    Box,
    Truck,
    ClipboardCheck,
    ArrowRight,
    Play,
    Pause,
    RefreshCw,
    MoreVertical,
    Eye,
    Settings,
    Loader2,
    BarChart3,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { getIndustryDashboardConfig } from "@/lib/industry-dashboard-config";
import { dashboardApi, DashboardSummary, MachineStatus, DashboardAlert, DashboardOrder } from "@/lib/api-client";
import KpiTrendChart from "@/components/charts/KpiTrendChart";

// Get greeting based on time
const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", icon: <Sunrise className="w-6 h-6" /> };
    if (hour < 17) return { text: "Good Afternoon", icon: <Sun className="w-6 h-6" /> };
    return { text: "Good Evening", icon: <Moon className="w-6 h-6" /> };
};

// Fallback mock data - used when database is empty
const mockData = {
    user: {
        name: "Production Manager",
        plant: "Plant A - Hosur",
    },
    today: {
        date: new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        shift: "A-Shift (06:00 - 14:00)",
        shiftProgress: 65,
    },
    targets: {
        production: { target: 15420, achieved: 9823, unit: "boxes" },
        oee: { target: 85, current: 82.4, trend: "up" },
        quality: { target: 99, current: 98.7, trend: "down" },
        machines: { total: 8, running: 7, maintenance: 1 },
    },
    alerts: [
        {
            id: "1",
            type: "critical" as const,
            category: "machine",
            title: "Machine #4: Bearing temperature high",
            detail: "73°C (Threshold: 65°C)",
            timeAgo: "15 min ago",
            actionLabel: "View Machine",
            actionLink: "/dashboard/machines/4"
        },
        {
            id: "2",
            type: "warning" as const,
            category: "material",
            title: "Paper stock BF-180 running low",
            detail: "Only 2 days stock remaining",
            timeAgo: "1 hour ago",
            actionLabel: "Create PO",
            actionLink: "/dashboard/materials"
        },
        {
            id: "3",
            type: "success" as const,
            category: "order",
            title: "Order #2847 ready for dispatch",
            detail: "Awaiting QC approval",
            timeAgo: "30 min ago",
            actionLabel: "Approve QC",
            actionLink: "/dashboard/orders/2847"
        },
    ],
    liveProduction: [
        { id: "1", name: "Corrugator #1", status: "running" as const, currentProduct: "5-Ply Box 400x300", speed: "145 m/min", efficiency: 94, heartbeatStatus: "online" as const },
        { id: "2", name: "Flexo Printer #2", status: "running" as const, currentProduct: "ABC Pharma Carton", speed: "8500 sph", efficiency: 88, heartbeatStatus: "online" as const },
        { id: "3", name: "Die Cutter #1", status: "running" as const, currentProduct: "XYZ Food Box", speed: "4200 sph", efficiency: 91, heartbeatStatus: "stale" as const },
        { id: "4", name: "Folder Gluer #1", status: "maintenance" as const, currentProduct: "-", speed: "-", efficiency: 0, heartbeatStatus: "offline" as const },
        { id: "5", name: "Stitcher #1", status: "running" as const, currentProduct: "Heavy Duty Box", speed: "3800 sph", efficiency: 85, heartbeatStatus: "online" as const },
    ],
    urgentOrders: [
        { id: "ORD-2847", orderNo: "ORD-2847", customerName: "ABC Pharmaceuticals", quantity: 5000, dueDate: "Today 4:00 PM", status: "qc_pending", progress: 95 },
        { id: "ORD-2851", orderNo: "ORD-2851", customerName: "XYZ Foods Ltd", quantity: 12000, dueDate: "Tomorrow", status: "in_production", progress: 45 },
        { id: "ORD-2853", orderNo: "ORD-2853", customerName: "Premium Exports", quantity: 8500, dueDate: "Dec 29", status: "scheduled", progress: 0 },
    ],
    quickStats: {
        ordersToday: 12,
        completedToday: 8,
        dispatchReady: 3,
        pendingQC: 2,
    }
};

// Alert severity styling
const alertStyles = {
    critical: {
        bg: "bg-signal-red/10",
        border: "border-signal-red/30",
        icon: "text-signal-red",
        dot: "bg-signal-red animate-pulse",
    },
    warning: {
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/30",
        icon: "text-yellow-500",
        dot: "bg-yellow-500",
    },
    success: {
        bg: "bg-green-500/10",
        border: "border-green-500/30",
        icon: "text-green-500",
        dot: "bg-green-500",
    },
    info: {
        bg: "bg-blue-500/10",
        border: "border-blue-500/30",
        icon: "text-blue-500",
        dot: "bg-blue-500",
    },
};

// Machine status styling
const machineStatusStyles = {
    running: { bg: "bg-green-500/20", text: "text-green-400", label: "Running" },
    maintenance: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Maintenance" },
    stopped: { bg: "bg-signal-red/20", text: "text-signal-red", label: "Stopped" },
    idle: { bg: "bg-muted/20", text: "text-muted-foreground", label: "Idle" },
};

// Heartbeat status styling (connectivity indicator)
const heartbeatStyles: Record<string, { dot: string; label: string; tooltip: string }> = {
    online: { dot: "bg-green-400 animate-pulse", label: "Online", tooltip: "Data is live" },
    stale: { dot: "bg-yellow-400", label: "Stale", tooltip: "Data may be outdated (5-30 min)" },
    offline: { dot: "bg-signal-red", label: "Offline", tooltip: "No data for > 30 min" },
    unknown: { dot: "bg-gray-500", label: "Unknown", tooltip: "Never connected" },
};

// Get alert icon based on category
const getAlertIcon = (category: string) => {
    switch (category) {
        case 'machine': return <Thermometer className="w-4 h-4" />;
        case 'material': return <Box className="w-4 h-4" />;
        case 'order': return <ClipboardCheck className="w-4 h-4" />;
        case 'quality': return <CheckCircle2 className="w-4 h-4" />;
        default: return <AlertCircle className="w-4 h-4" />;
    }
};

const DailyDashboard = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const greeting = getGreeting();
    const { user } = useAuth();

    // Dashboard data state - starts with mock data
    const [stats, setStats] = useState(mockData.targets);
    const [machines, setMachines] = useState<(MachineStatus & { heartbeatStatus?: string })[]>(mockData.liveProduction);
    const [alerts, setAlerts] = useState<DashboardAlert[]>(mockData.alerts);
    const [orders, setOrders] = useState<DashboardOrder[]>(mockData.urgentOrders);

    // Get industry-specific configuration
    const industryCode = user?.company?.industry?.code || 'CORRUGATION';
    const industryConfig = getIndustryDashboardConfig(industryCode);

    // User display info
    const userName = user?.name || mockData.user.name;
    const userLocation = user?.branch?.name
        ? `${user.company?.name} • ${user.branch.name}`
        : mockData.user.plant;

    // Fetch dashboard data from API
    const fetchDashboard = async (showRefresh = false) => {
        if (showRefresh) setIsRefreshing(true);
        try {
            const response = await dashboardApi.getSummary();
            const data = response.data;

            // Update stats from API
            if (data.stats) {
                setStats({
                    production: {
                        target: data.stats.targetQty || mockData.targets.production.target,
                        achieved: data.stats.achievedQty || mockData.targets.production.achieved,
                        unit: industryConfig.productionUnit || data.stats.unit,
                    },
                    oee: {
                        target: 85,
                        current: data.stats.oee || mockData.targets.oee.current,
                        trend: (data.stats.oee || 0) >= 80 ? "up" : "down",
                    },
                    quality: {
                        target: 99,
                        current: data.stats.qualityRate || mockData.targets.quality.current,
                        trend: (data.stats.qualityRate || 0) >= 98 ? "up" : "down",
                    },
                    machines: {
                        total: data.stats.totalMachines || mockData.targets.machines.total,
                        running: data.stats.runningMachines || mockData.targets.machines.running,
                        maintenance: (data.stats.totalMachines || 0) - (data.stats.runningMachines || 0),
                    },
                });
            }

            // Update machines if we have data, otherwise keep mock
            if (data.machines && data.machines.length > 0) {
                setMachines(data.machines);
            }

            // Update alerts if we have data, otherwise keep mock
            if (data.alerts && data.alerts.length > 0) {
                setAlerts(data.alerts);
            }

            // Update orders if we have data, otherwise keep mock
            if (data.urgentOrders && data.urgentOrders.length > 0) {
                setOrders(data.urgentOrders);
            }
        } catch (error) {
            console.log('Using mock data - API not available or no data');
            // Keep using mock data on error
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch dashboard data on mount and when user changes
    useEffect(() => {
        if (user) {
            fetchDashboard();
        }
    }, [user]);

    const productionProgress = stats.production.target > 0
        ? (stats.production.achieved / stats.production.target) * 100
        : 0;

    return (
        <>
            <Helmet>
                <title>{industryConfig.name} Command Center — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content={`Your personalized ${industryConfig.name} command center. Real-time production status, alerts, and actionable insights.`}
                />
            </Helmet>

            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid />
                <HUDNavbar />

                <main className="pt-24 md:pt-28 pb-12">
                    {/* Hero Greeting Section */}
                    <section className="relative py-8 md:py-12 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                {/* Greeting */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center gap-4"
                                >
                                    <motion.div
                                        className="w-14 h-14 rounded-2xl flex items-center justify-center border"
                                        style={{
                                            background: `linear-gradient(135deg, ${industryConfig.color}20, ${industryConfig.color}10)`,
                                            borderColor: `${industryConfig.color}50`,
                                            color: industryConfig.color,
                                        }}
                                        animate={{
                                            boxShadow: [
                                                `0 0 20px ${industryConfig.color}33`,
                                                `0 0 40px ${industryConfig.color}4D`,
                                                `0 0 20px ${industryConfig.color}33`,
                                            ]
                                        }}
                                        transition={{ duration: 3, repeat: Infinity }}
                                    >
                                        {greeting.icon}
                                    </motion.div>
                                    <div>
                                        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                                            {greeting.text}, <span style={{ color: industryConfig.color }}>{userName}</span>
                                        </h1>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                                            <Factory className="w-4 h-4" />
                                            {userLocation}
                                            <span className="text-xs px-2 py-0.5 rounded-full ml-2" style={{
                                                backgroundColor: `${industryConfig.color}20`,
                                                color: industryConfig.color,
                                            }}>
                                                {industryConfig.name}
                                            </span>
                                        </p>
                                    </div>
                                </motion.div>

                                {/* Date & Time */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center gap-6"
                                >
                                    <div className="text-right">
                                        <div className="text-2xl md:text-3xl font-mono font-bold text-neural-gold">
                                            {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        <div className="text-xs text-muted-foreground">{mockData.today.date}</div>
                                    </div>
                                    <div className="hidden md:block h-12 w-px bg-gradient-to-b from-transparent via-neural-gold/30 to-transparent" />
                                    <div className="hidden md:block text-right">
                                        <div className="text-sm font-semibold text-foreground">{mockData.today.shift}</div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className="w-20 h-1.5 bg-carbon-dark rounded-full overflow-hidden">
                                                <motion.div
                                                    className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${mockData.today.shiftProgress}%` }}
                                                    transition={{ duration: 1, delay: 0.5 }}
                                                />
                                            </div>
                                            <span className="text-xs text-neural-gold">{mockData.today.shiftProgress}%</span>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </section>

                    {/* Main Content Grid */}
                    <section className="py-6">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Left Column - Production Targets */}
                                <div className="lg:col-span-2 space-y-6">

                                    {/* Today's Production Target Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                    >
                                        <GlassCard variant="gold" className="p-6">
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex items-center gap-2">
                                                    <Target className="w-5 h-5 text-neural-gold" />
                                                    <h2 className="text-lg font-semibold text-foreground">Today's Production Target</h2>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-muted-foreground"
                                                    onClick={() => fetchDashboard(true)}
                                                    disabled={isRefreshing}
                                                >
                                                    <RefreshCw className={`w-4 h-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
                                                    {isRefreshing ? 'Refreshing...' : 'Refresh'}
                                                </Button>
                                            </div>

                                            {/* Main Target Progress */}
                                            <div className="mb-6">
                                                <div className="flex items-end justify-between mb-3">
                                                    <div>
                                                        <span className="text-4xl font-bold text-neural-gold">
                                                            {stats.production.achieved.toLocaleString()}
                                                        </span>
                                                        <span className="text-lg text-muted-foreground ml-2">
                                                            / {stats.production.target.toLocaleString()} {stats.production.unit}
                                                        </span>
                                                    </div>
                                                    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${productionProgress >= 90 ? 'bg-green-500/20 text-green-400' :
                                                        productionProgress >= 70 ? 'bg-yellow-500/20 text-yellow-400' :
                                                            'bg-signal-red/20 text-signal-red'
                                                        }`}>
                                                        {productionProgress.toFixed(1)}%
                                                    </span>
                                                </div>
                                                <div className="h-3 bg-carbon-dark rounded-full overflow-hidden">
                                                    <motion.div
                                                        className="h-full bg-gradient-to-r from-crown-gold via-neural-gold to-warm-gold relative"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${productionProgress}%` }}
                                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                                    >
                                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                                                    </motion.div>
                                                </div>
                                            </div>

                                            {/* Quick Stats Grid */}
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {[
                                                    {
                                                        label: "OEE",
                                                        value: `${stats.oee.current}%`,
                                                        target: stats.oee.target,
                                                        trend: stats.oee.trend,
                                                        icon: <Activity className="w-4 h-4" />
                                                    },
                                                    {
                                                        label: "Quality Rate",
                                                        value: `${stats.quality.current}%`,
                                                        target: stats.quality.target,
                                                        trend: stats.quality.trend,
                                                        icon: <CheckCircle2 className="w-4 h-4" />
                                                    },
                                                    {
                                                        label: "Machines Running",
                                                        value: `${stats.machines.running}/${stats.machines.total}`,
                                                        status: stats.machines.maintenance > 0 ? "warning" : "good",
                                                        icon: <Factory className="w-4 h-4" />
                                                    },
                                                    {
                                                        label: "Orders Today",
                                                        value: mockData.quickStats.ordersToday,
                                                        completed: mockData.quickStats.completedToday,
                                                        icon: <Package className="w-4 h-4" />
                                                    },
                                                ].map((stat, i) => (
                                                    <motion.div
                                                        key={i}
                                                        className="p-4 rounded-xl bg-arc-black/50 border border-border/50"
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: 0.2 + i * 0.1 }}
                                                    >
                                                        <div className="flex items-center gap-2 text-muted-foreground mb-2">
                                                            {stat.icon}
                                                            <span className="text-xs uppercase tracking-wider">{stat.label}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xl font-bold text-foreground">{stat.value}</span>
                                                            {stat.trend && (
                                                                stat.trend === "up" ?
                                                                    <TrendingUp className="w-4 h-4 text-green-400" /> :
                                                                    <TrendingDown className="w-4 h-4 text-signal-red" />
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Live Production Status */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                                    <h2 className="text-lg font-semibold text-foreground">Live Production Status</h2>
                                                </div>
                                                <Link to="/dashboard/production" className="text-sm text-neural-gold hover:text-neural-gold/80 flex items-center gap-1">
                                                    View All <ChevronRight className="w-4 h-4" />
                                                </Link>
                                            </div>

                                            <div className="space-y-3">
                                                {machines.map((machine, i) => {
                                                    const heartbeat = heartbeatStyles[machine.heartbeatStatus || 'unknown'] || heartbeatStyles.unknown;
                                                    return (
                                                        <motion.div
                                                            key={machine.id}
                                                            className="flex items-center justify-between p-3 rounded-lg bg-arc-black/50 border border-border/30 hover:border-neural-gold/30 transition-colors"
                                                            initial={{ opacity: 0, x: -20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: 0.3 + i * 0.05 }}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <span className={`px-2 py-1 rounded text-xs font-medium ${machineStatusStyles[machine.status]?.bg || 'bg-muted/20'} ${machineStatusStyles[machine.status]?.text || 'text-muted-foreground'}`}>
                                                                    {machineStatusStyles[machine.status]?.label || machine.status}
                                                                </span>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="font-medium text-foreground">{machine.name}</span>
                                                                        {/* Heartbeat indicator */}
                                                                        <div
                                                                            className={`w-2 h-2 rounded-full ${heartbeat.dot}`}
                                                                            title={`${heartbeat.label}: ${heartbeat.tooltip}`}
                                                                        />
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">{machine.currentProduct || '-'}</div>
                                                                </div>
                                                            </div>
                                                            {machine.status === "running" && (
                                                                <div className="flex items-center gap-6">
                                                                    <div className="text-right">
                                                                        <div className="text-sm font-semibold text-foreground">{machine.speed || '-'}</div>
                                                                        <div className="text-xs text-muted-foreground">Speed</div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <div className={`text-sm font-semibold ${machine.efficiency >= 90 ? 'text-green-400' : machine.efficiency >= 80 ? 'text-yellow-400' : 'text-signal-red'}`}>
                                                                            {machine.efficiency}%
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground">Efficiency</div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </motion.div>
                                                    )
                                                })}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Urgent Orders */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-5 h-5 text-neural-gold" />
                                                    <h2 className="text-lg font-semibold text-foreground">Urgent Orders</h2>
                                                </div>
                                                <Link to="/dashboard/orders" className="text-sm text-neural-gold hover:text-neural-gold/80 flex items-center gap-1">
                                                    View All <ChevronRight className="w-4 h-4" />
                                                </Link>
                                            </div>

                                            <div className="space-y-3">
                                                {orders.map((order, i) => (
                                                    <motion.div
                                                        key={order.id}
                                                        className="p-4 rounded-lg bg-arc-black/50 border border-border/30 hover:border-neural-gold/30 transition-colors"
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.4 + i * 0.05 }}
                                                    >
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-semibold text-foreground">{order.orderNo}</span>
                                                                    <span className={`text-xs px-2 py-0.5 rounded-full ${order.status === 'qc_pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                                                        order.status === 'in_production' ? 'bg-blue-500/20 text-blue-400' :
                                                                            'bg-muted/20 text-muted-foreground'
                                                                        }`}>
                                                                        {order.status.replace('_', ' ').toUpperCase()}
                                                                    </span>
                                                                </div>
                                                                <div className="text-sm text-muted-foreground">{order.customerName}</div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-sm font-medium text-foreground">{order.quantity.toLocaleString()} pcs</div>
                                                                <div className={`text-xs ${order.dueDate.includes('Today') ? 'text-signal-red font-semibold' : 'text-muted-foreground'}`}>
                                                                    Due: {order.dueDate}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex-1 h-2 bg-carbon-dark rounded-full overflow-hidden">
                                                                <motion.div
                                                                    className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${order.progress}%` }}
                                                                    transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                                                                />
                                                            </div>
                                                            <span className="text-sm font-medium text-neural-gold">{order.progress}%</span>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>
                                </div>

                                {/* Right Column - Alerts & Quick Actions */}
                                <div className="space-y-6">

                                    {/* Alerts that need attention */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 }}
                                    >
                                        <GlassCard variant="red" className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <Bell className="w-5 h-5 text-neural-gold" />
                                                    <h2 className="text-lg font-semibold text-foreground">Needs Your Attention</h2>
                                                </div>
                                                <span className="text-xs px-2 py-1 rounded-full bg-signal-red/20 text-signal-red">
                                                    {alerts.length} alerts
                                                </span>
                                            </div>

                                            <div className="space-y-3">
                                                {alerts.map((alert, i) => (
                                                    <motion.div
                                                        key={alert.id}
                                                        className={`p-4 rounded-lg border ${alertStyles[alert.type]?.bg || 'bg-muted/10'} ${alertStyles[alert.type]?.border || 'border-border/30'}`}
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.25 + i * 0.1 }}
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className={`mt-0.5 ${alertStyles[alert.type]?.icon || 'text-muted-foreground'}`}>
                                                                {getAlertIcon(alert.category)}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <div className={`w-2 h-2 rounded-full ${alertStyles[alert.type]?.dot || 'bg-muted'}`} />
                                                                    <span className="text-xs text-muted-foreground">{alert.timeAgo}</span>
                                                                </div>
                                                                <h3 className="font-medium text-foreground text-sm mb-1">{alert.title}</h3>
                                                                <p className="text-xs text-muted-foreground mb-3">{alert.detail}</p>
                                                                {alert.actionLabel && (
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="text-xs h-7 border-neural-gold/30 text-neural-gold hover:bg-neural-gold/10"
                                                                    >
                                                                        {alert.actionLabel}
                                                                        <ArrowRight className="w-3 h-3 ml-1" />
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Quick Actions */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.25 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <Zap className="w-5 h-5 text-neural-gold" />
                                                Quick Actions
                                            </h2>

                                            <div className="grid grid-cols-2 gap-3">
                                                {[
                                                    { icon: <Play className="w-5 h-5" />, label: "Start Shift", color: "green" },
                                                    { icon: <AlertTriangle className="w-5 h-5" />, label: "Report Issue", color: "red" },
                                                    { icon: <ClipboardCheck className="w-5 h-5" />, label: "QC Approval", color: "gold" },
                                                    { icon: <Truck className="w-5 h-5" />, label: "Dispatch", color: "blue" },
                                                    { icon: <Wrench className="w-5 h-5" />, label: "Maintenance", color: "yellow" },
                                                    { icon: <Eye className="w-5 h-5" />, label: "View Reports", color: "default" },
                                                ].map((action, i) => (
                                                    <motion.button
                                                        key={i}
                                                        className={`p-4 rounded-xl border transition-all text-left hover:-translate-y-1 ${action.color === 'green' ? 'border-green-500/30 hover:bg-green-500/10 text-green-400' :
                                                            action.color === 'red' ? 'border-signal-red/30 hover:bg-signal-red/10 text-signal-red' :
                                                                action.color === 'gold' ? 'border-neural-gold/30 hover:bg-neural-gold/10 text-neural-gold' :
                                                                    action.color === 'blue' ? 'border-blue-500/30 hover:bg-blue-500/10 text-blue-400' :
                                                                        action.color === 'yellow' ? 'border-yellow-500/30 hover:bg-yellow-500/10 text-yellow-400' :
                                                                            'border-border/50 hover:bg-muted/10 text-muted-foreground hover:text-foreground'
                                                            }`}
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: 0.35 + i * 0.05 }}
                                                        whileHover={{ scale: 1.02 }}
                                                        whileTap={{ scale: 0.98 }}
                                                    >
                                                        {action.icon}
                                                        <div className="text-xs mt-2 font-medium">{action.label}</div>
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>

                                    {/* Today's Quick Stats */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.35 }}
                                    >
                                        <GlassCard variant="default" className="p-6">
                                            <h2 className="text-lg font-semibold text-foreground mb-4">Today's Summary</h2>
                                            <div className="space-y-4">
                                                {[
                                                    { label: "Completed Orders", value: mockData.quickStats.completedToday, total: mockData.quickStats.ordersToday, color: "green" },
                                                    { label: "Ready for Dispatch", value: mockData.quickStats.dispatchReady, color: "blue" },
                                                    { label: "Pending QC", value: mockData.quickStats.pendingQC, color: "yellow" },
                                                ].map((stat, i) => (
                                                    <div key={i} className="flex items-center justify-between">
                                                        <span className="text-sm text-muted-foreground">{stat.label}</span>
                                                        <span className={`font-semibold ${stat.color === 'green' ? 'text-green-400' :
                                                            stat.color === 'blue' ? 'text-blue-400' :
                                                                'text-yellow-400'
                                                            }`}>
                                                            {stat.value}{stat.total ? `/${stat.total}` : ''}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </GlassCard>
                                    </motion.div>
                                </div>
                            </div>

                            {/* KPI Trend Charts Section */}
                            <div className="mt-8">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                >
                                    <GlassCard variant="default" className="p-6">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-2">
                                                <BarChart3 className="w-5 h-5 text-neural-gold" />
                                                <h2 className="text-lg font-semibold text-foreground">
                                                    KPI Trends (30 Days)
                                                </h2>
                                            </div>
                                            <Link
                                                to="/dashboard/audit-logs"
                                                className="text-sm text-neural-gold hover:text-neural-gold/80 flex items-center gap-1"
                                            >
                                                View Audit Logs <ChevronRight className="w-4 h-4" />
                                            </Link>
                                        </div>
                                        <KpiTrendChart days={30} height={250} />
                                    </GlassCard>
                                </motion.div>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default DailyDashboard;
