import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    Filter,
    Package,
    Clock,
    CheckCircle2,
    AlertCircle,
    Truck,
    Factory,
    ClipboardCheck,
    FileText,
    ChevronRight,
    ChevronDown,
    Calendar,
    User,
    Phone,
    Mail,
    MapPin,
    ArrowLeft,
    Share2,
    Download,
    MoreVertical,
    Printer,
    Scissors,
    Layers,
    Box,
    Eye,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { orderApi, ProductionOrder } from "@/lib/api-client";

// Order status types and styling
const orderStatusConfig: Record<string, { label: string; color: string; icon: React.ReactNode; step: number }> = {
    received: {
        label: "Order Received",
        color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
        icon: <FileText className="w-4 h-4" />,
        step: 1
    },
    scheduled: {
        label: "Scheduled",
        color: "bg-purple-500/20 text-purple-400 border-purple-500/30",
        icon: <Calendar className="w-4 h-4" />,
        step: 2
    },
    in_production: {
        label: "In Production",
        color: "bg-orange-500/20 text-orange-400 border-orange-500/30",
        icon: <Factory className="w-4 h-4" />,
        step: 3
    },
    qc_pending: {
        label: "QC Pending",
        color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
        icon: <ClipboardCheck className="w-4 h-4" />,
        step: 4
    },
    qc_passed: {
        label: "QC Passed",
        color: "bg-green-500/20 text-green-400 border-green-500/30",
        icon: <CheckCircle2 className="w-4 h-4" />,
        step: 5
    },
    dispatch_ready: {
        label: "Ready for Dispatch",
        color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
        icon: <Package className="w-4 h-4" />,
        step: 6
    },
    dispatched: {
        label: "Dispatched",
        color: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
        icon: <Truck className="w-4 h-4" />,
        step: 7
    },
    delivered: {
        label: "Delivered",
        color: "bg-green-600/20 text-green-500 border-green-600/30",
        icon: <CheckCircle2 className="w-4 h-4" />,
        step: 8
    },
};

// Production stages for timeline
const productionStages = [
    { key: "printing", label: "Printing", icon: <Printer className="w-4 h-4" /> },
    { key: "lamination", label: "Lamination", icon: <Layers className="w-4 h-4" /> },
    { key: "die_cutting", label: "Die Cutting", icon: <Scissors className="w-4 h-4" /> },
    { key: "folding", label: "Folding & Gluing", icon: <Box className="w-4 h-4" /> },
    { key: "packing", label: "Packing", icon: <Package className="w-4 h-4" /> },
];

// Fallback orders when API has no data
const fallbackOrders: ProductionOrder[] = [
    {
        id: "ORD-2847",
        customer: {
            name: "ABC Pharmaceuticals Pvt Ltd",
            contact: "Rajesh Kumar",
            phone: "+91 98765 43210",
            email: "rajesh@abcpharma.com",
            address: "Industrial Area, Phase 2, Hosur - 400001"
        },
        product: "Pharmaceutical Carton 150x100x50mm",
        ply: "3-Ply (150/120/150 GSM)",
        quantity: 5000,
        completedQty: 4750,
        orderDate: "Dec 24, 2024 • 10:30 AM",
        dueDate: "Dec 27, 2024 • 4:00 PM",
        status: "qc_pending",
        priority: "high",
        stages: {
            printing: { status: "completed", time: "Dec 25, 2:30 PM", machine: "Flexo #2" },
            lamination: { status: "completed", time: "Dec 26, 9:15 AM", machine: "Laminator #1" },
            die_cutting: { status: "completed", time: "Dec 26, 3:45 PM", machine: "Die Cut #1" },
            folding: { status: "completed", time: "Dec 27, 10:00 AM", machine: "Folder Gluer #1" },
            packing: { status: "in_progress", time: "In Progress", machine: "Packing Line #2" },
        },
        timeline: [
            { time: "Dec 24, 10:30 AM", event: "Order received", type: "info" },
            { time: "Dec 25, 6:00 AM", event: "Production started - Printing", type: "progress" },
            { time: "Dec 27, 11:30 AM", event: "Packing in progress - 95%", type: "progress" },
        ]
    },
    {
        id: "ORD-2851",
        customer: {
            name: "XYZ Foods Ltd",
            contact: "Priya Sharma",
            phone: "+91 87654 32109",
            email: "priya@xyzfoods.com",
            address: "Food Park, Sector 5, Pune - 411001"
        },
        product: "Food Grade Box 300x200x150mm",
        ply: "5-Ply (180/120/150/120/180 GSM)",
        quantity: 12000,
        completedQty: 5400,
        orderDate: "Dec 25, 2024 • 2:00 PM",
        dueDate: "Dec 28, 2024 • 6:00 PM",
        status: "in_production",
        priority: "medium",
        stages: {
            printing: { status: "completed", time: "Dec 26, 4:00 PM", machine: "Flexo #1" },
            lamination: { status: "completed", time: "Dec 27, 8:00 AM", machine: "Laminator #2" },
            die_cutting: { status: "in_progress", time: "In Progress", machine: "Die Cut #2" },
            folding: { status: "pending", time: "-", machine: "-" },
            packing: { status: "pending", time: "-", machine: "-" },
        },
        timeline: [
            { time: "Dec 25, 2:00 PM", event: "Order received", type: "info" },
            { time: "Dec 27, 10:00 AM", event: "Die cutting started", type: "progress" },
        ]
    },
];

const OrderTracker = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [orders, setOrders] = useState<ProductionOrder[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch orders from API
    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const response = await orderApi.getAll();
                const data = response.data;

                if (data && data.length > 0) {
                    setOrders(data);
                } else {
                    setOrders(fallbackOrders);
                }
            } catch (error) {
                console.log('Using fallback order data');
                setOrders(fallbackOrders);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === "all" || order.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const expandedOrder = orders.find(o => o.id === selectedOrder);

    return (
        <>
            <Helmet>
                <title>Real-Time Order Tracker — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Track any order from placement to delivery in real-time. Know exactly where your order is at any moment."
                />
            </Helmet>

            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid />
                <HUDNavbar />

                <main className="pt-24 md:pt-28 pb-12">
                    {/* Header */}
                    <section className="relative py-8 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                                <div>
                                    <Link
                                        to="/dashboard"
                                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-4"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to Dashboard
                                    </Link>
                                    <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
                                        <Package className="w-8 h-8 text-neural-gold" />
                                        Real-Time Order Tracker
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Track any order from placement to delivery
                                    </p>
                                </div>

                                {/* Search and Filter */}
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search order ID or customer..."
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
                                        <option value="in_production">In Production</option>
                                        <option value="qc_pending">QC Pending</option>
                                        <option value="dispatch_ready">Ready for Dispatch</option>
                                        <option value="dispatched">Dispatched</option>
                                    </select>
                                </div>
                            </div>

                            {/* Orders Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Orders List */}
                                <div className="space-y-4">
                                    {filteredOrders.map((order, i) => {
                                        const statusConfig = orderStatusConfig[order.status];
                                        const progress = (order.completedQty / order.quantity) * 100;

                                        return (
                                            <motion.div
                                                key={order.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                            >
                                                <GlassCard
                                                    variant={selectedOrder === order.id ? "gold" : "default"}
                                                    className={`p-5 cursor-pointer transition-all ${selectedOrder === order.id ? 'ring-1 ring-neural-gold/50' : ''
                                                        }`}
                                                    hoverEffect={true}
                                                >
                                                    <div onClick={() => setSelectedOrder(order.id)}>
                                                        {/* Header */}
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-bold text-foreground text-lg">{order.id}</span>
                                                                    {order.priority === "high" && (
                                                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-signal-red/20 text-signal-red border border-signal-red/30">
                                                                            URGENT
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-sm text-muted-foreground">{order.customer.name}</div>
                                                            </div>
                                                            <span className={`text-xs px-3 py-1 rounded-full border ${statusConfig.color} flex items-center gap-1.5`}>
                                                                {statusConfig.icon}
                                                                {statusConfig.label}
                                                            </span>
                                                        </div>

                                                        {/* Product Info */}
                                                        <div className="text-sm mb-3">
                                                            <div className="text-foreground font-medium">{order.product}</div>
                                                            <div className="text-muted-foreground text-xs">{order.ply}</div>
                                                        </div>

                                                        {/* Quantity Progress */}
                                                        <div className="mb-3">
                                                            <div className="flex justify-between text-xs mb-1">
                                                                <span className="text-muted-foreground">
                                                                    {order.completedQty.toLocaleString()} / {order.quantity.toLocaleString()} pcs
                                                                </span>
                                                                <span className="text-neural-gold font-semibold">{progress.toFixed(0)}%</span>
                                                            </div>
                                                            <div className="h-2 bg-carbon-dark rounded-full overflow-hidden">
                                                                <motion.div
                                                                    className="h-full bg-gradient-to-r from-crown-gold to-neural-gold"
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${progress}%` }}
                                                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* Footer */}
                                                        <div className="flex items-center justify-between text-xs">
                                                            <div className="flex items-center gap-4">
                                                                <span className="text-muted-foreground flex items-center gap-1">
                                                                    <Calendar className="w-3 h-3" />
                                                                    Due: <span className={order.priority === "high" ? "text-signal-red font-semibold" : "text-foreground"}>
                                                                        {order.dueDate.split('•')[0].trim()}
                                                                    </span>
                                                                </span>
                                                            </div>
                                                            <span className="text-neural-gold flex items-center gap-1">
                                                                View Details <ChevronRight className="w-3 h-3" />
                                                            </span>
                                                        </div>
                                                    </div>
                                                </GlassCard>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Order Detail Panel */}
                                <div className="lg:sticky lg:top-28">
                                    {expandedOrder ? (
                                        <motion.div
                                            key={expandedOrder.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                        >
                                            <GlassCard variant="gold" className="p-6">
                                                {/* Detail Header */}
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <h2 className="text-xl font-bold text-foreground">{expandedOrder.id}</h2>
                                                        <p className="text-sm text-muted-foreground">{expandedOrder.product}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button variant="outline" size="sm" className="border-neural-gold/30">
                                                            <Share2 className="w-4 h-4 mr-1" />
                                                            Share
                                                        </Button>
                                                        <Button variant="outline" size="sm" className="border-neural-gold/30">
                                                            <Download className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                {/* Customer Info */}
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                        <User className="w-4 h-4 text-neural-gold" />
                                                        Customer Details
                                                    </h3>
                                                    <div className="grid grid-cols-1 gap-2 text-sm">
                                                        <div className="font-medium text-foreground">{expandedOrder.customer.name}</div>
                                                        <div className="text-muted-foreground flex items-center gap-2">
                                                            <User className="w-3 h-3" /> {expandedOrder.customer.contact}
                                                        </div>
                                                        <div className="text-muted-foreground flex items-center gap-2">
                                                            <Phone className="w-3 h-3" /> {expandedOrder.customer.phone}
                                                        </div>
                                                        <div className="text-muted-foreground flex items-center gap-2">
                                                            <MapPin className="w-3 h-3" /> {expandedOrder.customer.address}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Production Stages */}
                                                <div className="mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-4">Production Progress</h3>
                                                    <div className="space-y-3">
                                                        {productionStages.map((stage, i) => {
                                                            const stageData = expandedOrder.stages[stage.key];
                                                            const isCompleted = stageData.status === "completed";
                                                            const isInProgress = stageData.status === "in_progress";

                                                            return (
                                                                <div
                                                                    key={stage.key}
                                                                    className={`flex items-center gap-4 p-3 rounded-lg border ${isCompleted ? 'bg-green-500/10 border-green-500/30' :
                                                                        isInProgress ? 'bg-orange-500/10 border-orange-500/30' :
                                                                            'bg-muted/10 border-border/30'
                                                                        }`}
                                                                >
                                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isCompleted ? 'bg-green-500/20 text-green-400' :
                                                                        isInProgress ? 'bg-orange-500/20 text-orange-400' :
                                                                            'bg-muted/20 text-muted-foreground'
                                                                        }`}>
                                                                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stage.icon}
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className={`font-medium ${isCompleted ? 'text-green-400' :
                                                                            isInProgress ? 'text-orange-400' :
                                                                                'text-muted-foreground'
                                                                            }`}>
                                                                            {stage.label}
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {stageData.machine !== "-" ? stageData.machine : "Not started"}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-xs text-right">
                                                                        <div className={isCompleted ? 'text-green-400' : isInProgress ? 'text-orange-400' : 'text-muted-foreground'}>
                                                                            {stageData.time}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Timeline */}
                                                <div>
                                                    <h3 className="text-sm font-semibold text-foreground mb-4">Activity Timeline</h3>
                                                    <div className="relative pl-6 space-y-4">
                                                        <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-neural-gold via-neural-gold/50 to-transparent" />
                                                        {expandedOrder.timeline.slice().reverse().map((event, i) => (
                                                            <div key={i} className="relative">
                                                                <div className={`absolute -left-[18px] w-3 h-3 rounded-full border-2 ${event.type === 'success' ? 'bg-green-500 border-green-500' :
                                                                    event.type === 'progress' ? 'bg-orange-500 border-orange-500 animate-pulse' :
                                                                        'bg-blue-500 border-blue-500'
                                                                    }`} />
                                                                <div className="text-xs text-muted-foreground mb-0.5">{event.time}</div>
                                                                <div className="text-sm text-foreground">{event.event}</div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    ) : (
                                        <GlassCard variant="default" className="p-12 text-center">
                                            <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-semibold text-foreground mb-2">Select an Order</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Click on any order to view detailed tracking information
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

export default OrderTracker;
