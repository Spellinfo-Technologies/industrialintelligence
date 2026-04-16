import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    Filter,
    Truck,
    Plus,
    Edit,
    Eye,
    Download,
    CheckCircle2,
    Clock,
    AlertCircle,
    Package,
    MapPin,
    Calendar,
    User,
    FileText,
    Printer,
    QrCode,
    ChevronRight,
    ChevronDown,
    Building2,
    Phone,
    Mail,
    ClipboardCheck,
    Box,
    DollarSign,
    Hash,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dispatchApi } from "@/lib/api-client";

// Dispatch status configurations
const dispatchStatusConfig = {
    pending: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30", label: "Pending Approval" },
    approved: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30", label: "Approved" },
    in_transit: { bg: "bg-purple-500/20", text: "text-purple-400", border: "border-purple-500/30", label: "In Transit" },
    delivered: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30", label: "Delivered" },
    cancelled: { bg: "bg-signal-red/20", text: "text-signal-red", border: "border-signal-red/30", label: "Cancelled" },
};

// Fallback dispatch data - Based on Laravel Dispatch model
const fallbackDispatches = [
    {
        id: "DISP-2024-0847",
        invoiceNo: "INV-2024-DEC-0847",
        customer: {
            id: "CUST001",
            name: "ABC Pharmaceuticals Pvt Ltd",
            address: "Plot No. 45, MIDC Industrial Area, Andheri East, Hosur - 400093",
            gst: "27AABCA1234D1ZP",
            phone: "+91 9876543210",
            email: "purchase@abcpharma.com",
        },
        poNumber: "PO-2024-4521",
        vehicleNo: "MH-12-AB-1234",
        approvedBy: "Rajesh Kumar",
        createdBy: "Priya Sharma",
        dispatchDate: "Dec 27, 2024",
        dispatchTime: "10:30 AM",
        status: "in_transit",
        items: [
            {
                id: 1,
                partId: "PHM-BOX-001",
                partName: "Pharmaceutical Carton 150x100x50",
                partType: "Primary_Box",
                quantity: 2500,
                rate: 16.50,
                amount: 41250,
                bundleQty: 25,
                totalBundles: 100,
            },
            {
                id: 2,
                partId: "PHM-CAP-001",
                partName: "Pharmaceutical Cap 150x100",
                partType: "Cap",
                quantity: 2500,
                rate: 8.25,
                amount: 20625,
                bundleQty: 50,
                totalBundles: 50,
            },
        ],
        totalQuantity: 5000,
        totalAmount: 61875,
        gstAmount: 11137.50,
        grandTotal: 73012.50,
        ewaybillNo: "EWB-271227-001234",
        lrNo: "LR-2024-5678",
        remarks: "Handle with care - Pharmaceutical products",
    },
    {
        id: "DISP-2024-0846",
        invoiceNo: "INV-2024-DEC-0846",
        customer: {
            id: "CUST002",
            name: "XYZ Foods Limited",
            address: "Survey No. 123, Food Park, Bhosari, Pune - 411026",
            gst: "27AABCX5678E2ZQ",
            phone: "+91 9123456789",
            email: "orders@xyzfoods.com",
        },
        poNumber: "PO-2024-4522",
        vehicleNo: "MH-14-CD-5678",
        approvedBy: "Suresh Mehta",
        createdBy: "Amit Patel",
        dispatchDate: "Dec 27, 2024",
        dispatchTime: "08:45 AM",
        status: "delivered",
        items: [
            {
                id: 1,
                partId: "FD-BOX-002",
                partName: "Food Grade Box 300x200x150",
                partType: "Primary_Box",
                quantity: 5000,
                rate: 29.16,
                amount: 145800,
                bundleQty: 15,
                totalBundles: 334,
            },
        ],
        totalQuantity: 5000,
        totalAmount: 145800,
        gstAmount: 26244,
        grandTotal: 172044,
        ewaybillNo: "EWB-271227-001235",
        lrNo: "LR-2024-5679",
        remarks: "Food grade packaging - Temperature sensitive",
    },
    {
        id: "DISP-2024-0845",
        invoiceNo: "INV-2024-DEC-0845",
        customer: {
            id: "CUST003",
            name: "Premium Exports International",
            address: "Unit 7, Export Zone, JNPT Area, Nhava Sheva - 400707",
            gst: "27AABCP9012F3ZR",
            phone: "+91 9234567890",
            email: "exports@premiumexp.com",
        },
        poNumber: "PO-2024-4523",
        vehicleNo: "-",
        approvedBy: "-",
        createdBy: "Vikram Singh",
        dispatchDate: "Dec 28, 2024",
        dispatchTime: "-",
        status: "pending",
        items: [
            {
                id: 1,
                partId: "EXP-BOX-003",
                partName: "Export Heavy Duty Box 500x400x300",
                partType: "Primary_Box",
                quantity: 3000,
                rate: 82.95,
                amount: 248850,
                bundleQty: 10,
                totalBundles: 300,
            },
        ],
        totalQuantity: 3000,
        totalAmount: 248850,
        gstAmount: 44793,
        grandTotal: 293643,
        ewaybillNo: "-",
        lrNo: "-",
        remarks: "Export consignment - Requires fumigation certificate",
    },
];

// Summary stats
const dispatchSummary = {
    today: 5,
    pending: 3,
    inTransit: 2,
    delivered: 12,
    totalValue: "₹8.5L",
};

const DispatchManager = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [dispatches, setDispatches] = useState(fallbackDispatches);
    const [selectedDispatch, setSelectedDispatch] = useState<string | null>(fallbackDispatches[0].id);
    const [expandedItems, setExpandedItems] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(dispatchSummary);

    // Fetch dispatches from API
    useEffect(() => {
        const fetchDispatches = async () => {
            setLoading(true);
            try {
                const [dispatchRes, statsRes] = await Promise.all([
                    dispatchApi.getAll(),
                    dispatchApi.getStats()
                ]);

                if (dispatchRes.data && Array.isArray(dispatchRes.data) && dispatchRes.data.length > 0) {
                    setDispatches(dispatchRes.data.map((d: any) => ({
                        id: d.id || d.dispatchNo,
                        invoiceNo: d.invoiceNo || d.invoiceNumber || d.id,
                        customer: {
                            id: d.customer?.id || '',
                            name: d.customer?.name || 'Unknown Customer',
                            address: d.customer?.address || '',
                            gst: d.customer?.gst || '',
                            phone: d.customer?.phone || '',
                            email: d.customer?.email || '',
                        },
                        poNumber: d.poNumber || '',
                        vehicleNo: d.vehicleNo || '-',
                        approvedBy: d.approvedBy || '-',
                        createdBy: d.createdBy || '-',
                        dispatchDate: d.dispatchedAt ? new Date(d.dispatchedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : '-',
                        dispatchTime: d.dispatchedAt ? new Date(d.dispatchedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '-',
                        status: d.status || 'pending',
                        items: d.items || [],
                        totalQuantity: d.totalQty || 0,
                        totalAmount: d.totalAmount || 0,
                        gstAmount: d.gstAmount || 0,
                        grandTotal: d.grandTotal || 0,
                        ewaybillNo: d.ewaybillNo || '-',
                        lrNo: d.lrNo || '-',
                        remarks: d.remarks || '',
                    })));
                    setSelectedDispatch(dispatchRes.data[0]?.id || dispatchRes.data[0]?.dispatchNo);
                } else {
                    setDispatches(fallbackDispatches);
                }

                if (statsRes.data) {
                    setSummary({
                        today: statsRes.data.today || summary.today,
                        pending: statsRes.data.pending || summary.pending,
                        inTransit: statsRes.data.inTransit || summary.inTransit,
                        delivered: statsRes.data.delivered || summary.delivered,
                        totalValue: statsRes.data.totalValue || summary.totalValue,
                    });
                }
            } catch (error) {
                console.log('Using fallback dispatch data');
                setDispatches(fallbackDispatches);
            } finally {
                setLoading(false);
            }
        };

        fetchDispatches();
    }, []);

    const filteredDispatches = dispatches.filter(dispatch => {
        const matchesSearch = dispatch.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dispatch.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dispatch.poNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === "all" || dispatch.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const selectedDispatchData = dispatches.find(d => d.id === selectedDispatch);

    return (
        <>
            <Helmet>
                <title>Dispatch Management — Industrial Intelligence™</title>
                <meta
                    name="description"
                    content="Manage dispatch orders with invoice generation, e-way bill tracking, and stock validation for corrugated box manufacturing."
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
                                        <Truck className="w-8 h-8 text-neural-gold" />
                                        Dispatch Management
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Create dispatches, generate invoices, and track deliveries
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-3">
                                    <Button variant="outline" className="border-neural-gold/30">
                                        <QrCode className="w-4 h-4 mr-2" />
                                        Scan
                                    </Button>
                                    <Button variant="gold">
                                        <Plus className="w-4 h-4 mr-2" />
                                        New Dispatch
                                    </Button>
                                </div>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                                {[
                                    { label: "Today", value: summary.today, icon: <Calendar className="w-4 h-4" />, color: "gold" },
                                    { label: "Pending", value: summary.pending, icon: <Clock className="w-4 h-4" />, color: "yellow" },
                                    { label: "In Transit", value: summary.inTransit, icon: <Truck className="w-4 h-4" />, color: "purple" },
                                    { label: "Delivered", value: summary.delivered, icon: <CheckCircle2 className="w-4 h-4" />, color: "green" },
                                    { label: "Today's Value", value: summary.totalValue, icon: <DollarSign className="w-4 h-4" />, color: "blue" },
                                ].map((stat, i) => (
                                    <motion.div
                                        key={i}
                                        className="p-4 rounded-xl glass-card border border-border/30"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <div className={`flex items-center gap-2 mb-2 ${stat.color === "gold" ? "text-neural-gold" :
                                            stat.color === "yellow" ? "text-yellow-400" :
                                                stat.color === "purple" ? "text-purple-400" :
                                                    stat.color === "green" ? "text-green-400" :
                                                        "text-blue-400"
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
                                        placeholder="Search invoice, customer, PO..."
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
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="in_transit">In Transit</option>
                                    <option value="delivered">Delivered</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-4">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Dispatch List */}
                                <div className="space-y-3">
                                    {filteredDispatches.map((dispatch, i) => {
                                        const statusStyle = dispatchStatusConfig[dispatch.status];

                                        return (
                                            <motion.div
                                                key={dispatch.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.03 }}
                                            >
                                                <GlassCard
                                                    variant={selectedDispatch === dispatch.id ? "gold" : "default"}
                                                    className={`p-4 cursor-pointer ${selectedDispatch === dispatch.id ? 'ring-1 ring-neural-gold/50' : ''}`}
                                                    hoverEffect={true}
                                                >
                                                    <div onClick={() => setSelectedDispatch(dispatch.id)}>
                                                        {/* Header */}
                                                        <div className="flex items-start justify-between mb-2">
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-bold text-neural-gold">{dispatch.invoiceNo}</span>
                                                                </div>
                                                                <div className="text-sm text-foreground">{dispatch.customer.name}</div>
                                                            </div>
                                                            <span className={`text-xs px-2 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                                                                {statusStyle.label}
                                                            </span>
                                                        </div>

                                                        {/* Details */}
                                                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Hash className="w-3 h-3" />
                                                                {dispatch.poNumber}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <Package className="w-3 h-3" />
                                                                {dispatch.totalQuantity.toLocaleString()} pcs
                                                            </span>
                                                        </div>

                                                        {/* Value & Date */}
                                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                                                            <span className="text-xs text-muted-foreground">{dispatch.dispatchDate}</span>
                                                            <span className="font-bold text-neural-gold">₹{(dispatch.grandTotal / 1000).toFixed(1)}K</span>
                                                        </div>
                                                    </div>
                                                </GlassCard>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Dispatch Detail */}
                                <div className="lg:col-span-2">
                                    {selectedDispatchData ? (
                                        <motion.div
                                            key={selectedDispatchData.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            <GlassCard variant="gold" className="p-6">
                                                {/* Header */}
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <h2 className="text-xl font-bold text-neural-gold">{selectedDispatchData.invoiceNo}</h2>
                                                            <span className={`text-xs px-3 py-1 rounded-full ${dispatchStatusConfig[selectedDispatchData.status].bg} ${dispatchStatusConfig[selectedDispatchData.status].text} border ${dispatchStatusConfig[selectedDispatchData.status].border}`}>
                                                                {dispatchStatusConfig[selectedDispatchData.status].label}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">PO: {selectedDispatchData.poNumber}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-neural-gold">
                                                            <Edit className="w-4 h-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-neural-gold">
                                                            <Printer className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                {/* Customer Info */}
                                                <div className="p-4 rounded-xl bg-arc-black/50 border border-border/30 mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                        <Building2 className="w-4 h-4 text-neural-gold" />
                                                        Customer Details
                                                    </h3>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <div className="font-semibold text-foreground">{selectedDispatchData.customer.name}</div>
                                                            <div className="text-sm text-muted-foreground mt-1">{selectedDispatchData.customer.address}</div>
                                                            <div className="text-xs text-muted-foreground mt-2">GST: {selectedDispatchData.customer.gst}</div>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Phone className="w-4 h-4 text-muted-foreground" />
                                                                <span>{selectedDispatchData.customer.phone}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Mail className="w-4 h-4 text-muted-foreground" />
                                                                <span>{selectedDispatchData.customer.email}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Dispatch Info */}
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="text-xs text-muted-foreground">Vehicle No</div>
                                                        <div className="font-bold text-foreground">{selectedDispatchData.vehicleNo || "-"}</div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="text-xs text-muted-foreground">Dispatch Date</div>
                                                        <div className="font-bold text-foreground">{selectedDispatchData.dispatchDate}</div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="text-xs text-muted-foreground">E-Way Bill</div>
                                                        <div className="font-bold text-blue-400">{selectedDispatchData.ewaybillNo || "-"}</div>
                                                    </div>
                                                    <div className="p-3 rounded-lg bg-arc-black/50 border border-border/30">
                                                        <div className="text-xs text-muted-foreground">LR No</div>
                                                        <div className="font-bold text-foreground">{selectedDispatchData.lrNo || "-"}</div>
                                                    </div>
                                                </div>

                                                {/* Items */}
                                                <div className="mb-6">
                                                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                                        <Package className="w-4 h-4 text-neural-gold" />
                                                        Dispatch Items
                                                    </h3>
                                                    <div className="space-y-2">
                                                        {selectedDispatchData.items.map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className="p-4 rounded-lg bg-arc-black/50 border border-border/30"
                                                            >
                                                                <div className="flex items-start justify-between mb-2">
                                                                    <div>
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-semibold text-neural-gold">{item.partId}</span>
                                                                            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">{item.partType}</span>
                                                                        </div>
                                                                        <div className="text-sm text-foreground mt-1">{item.partName}</div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <div className="font-bold text-neural-gold">₹{item.amount.toLocaleString()}</div>
                                                                    </div>
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-4 mt-3 text-xs">
                                                                    <div>
                                                                        <span className="text-muted-foreground">Qty</span>
                                                                        <div className="font-semibold text-foreground">{item.quantity.toLocaleString()}</div>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Rate</span>
                                                                        <div className="font-semibold text-foreground">₹{item.rate.toFixed(2)}</div>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Bundles</span>
                                                                        <div className="font-semibold text-foreground">{item.totalBundles}</div>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Bundle Qty</span>
                                                                        <div className="font-semibold text-foreground">{item.bundleQty} pcs</div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Totals */}
                                                <div className="p-4 rounded-xl bg-neural-gold/10 border border-neural-gold/30 mb-6">
                                                    <div className="space-y-2">
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Total Quantity</span>
                                                            <span className="font-semibold text-foreground">{selectedDispatchData.totalQuantity.toLocaleString()} pcs</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Sub Total</span>
                                                            <span className="font-semibold text-foreground">₹{selectedDispatchData.totalAmount.toLocaleString()}</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">GST (18%)</span>
                                                            <span className="font-semibold text-foreground">₹{selectedDispatchData.gstAmount.toLocaleString()}</span>
                                                        </div>
                                                        <div className="flex justify-between pt-2 border-t border-neural-gold/30">
                                                            <span className="font-semibold text-neural-gold">Grand Total</span>
                                                            <span className="text-xl font-bold text-neural-gold">₹{selectedDispatchData.grandTotal.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Remarks */}
                                                {selectedDispatchData.remarks && (
                                                    <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 mb-6">
                                                        <div className="flex items-start gap-2">
                                                            <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5" />
                                                            <div className="text-sm text-yellow-400">{selectedDispatchData.remarks}</div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                <div className="flex flex-wrap gap-3">
                                                    {selectedDispatchData.status === "pending" ? (
                                                        <>
                                                            <Button variant="gold" className="flex-1">
                                                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                                                Approve & Generate Invoice
                                                            </Button>
                                                            <Button variant="outline" className="border-signal-red/30 text-signal-red hover:bg-signal-red/10">
                                                                Cancel
                                                            </Button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Button variant="outline" className="flex-1 border-neural-gold/30">
                                                                <FileText className="w-4 h-4 mr-2" />
                                                                Download Invoice
                                                            </Button>
                                                            <Button variant="outline" className="border-neural-gold/30">
                                                                <Truck className="w-4 h-4 mr-2" />
                                                                E-Way Bill
                                                            </Button>
                                                            <Button variant="outline" className="border-neural-gold/30">
                                                                <Printer className="w-4 h-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    ) : (
                                        <GlassCard variant="default" className="p-12 text-center">
                                            <Truck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-semibold text-foreground mb-2">Select a Dispatch</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Click on any dispatch to view details and generate documents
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

export default DispatchManager;
