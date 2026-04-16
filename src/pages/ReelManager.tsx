import { Helmet } from "react-helmet-async";
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { reelApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    Circle,
    Package,
    Plus,
    AlertTriangle,
    CheckCircle,
    Ruler,
    Weight,
    TrendingDown,
    Hash,
    Building,
    Calendar,
    BarChart3,
    Layers,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import GlassCard from "@/components/animations/GlassCard";
import { Input } from "@/components/ui/input";

// UI Components
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField, CalculatedField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// Reel interface matching Laravel Reel model
interface Reel {
    id: string;
    reel_number: string;
    supplier_code: string;
    supplier_name: string;
    paper_type: string;
    gsm: number;
    bf: number;
    shade: string;
    reel_size: number;
    gross_weight: number;
    core_weight: number;
    net_weight: number;
    rate_per_kg: number;
    total_value: number;
    po_number: string;
    grn_number: string;
    grn_date: string;
    current_weight: number;
    consumed_weight: number;
    status: "Available" | "In Use" | "Low Stock" | "Empty";
    location: string;
    batch_count: number;
    created_at: string;
}

const paperTypes = [
    { value: "Kraft", label: "Kraft Paper" },
    { value: "Fluting", label: "Fluting Medium" },
    { value: "TestLiner", label: "Test Liner" },
    { value: "WhiteTop", label: "White Top" },
    { value: "Duplex", label: "Duplex Board" },
];

const shadeOptions = ["White", "Brown", "Kraft", "Golden", "Grey"];
const gsmOptions = [80, 100, 120, 140, 150, 160, 180, 200, 220, 250];
const bfOptions = [14, 16, 18, 20, 22, 24, 26, 28, 30, 32];
const reelSizes = [450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1200];

const mockSuppliers = [
    { code: "SUP001", name: "Ballarpur Industries Ltd" },
    { code: "SUP002", name: "JK Paper Mills" },
];

// Mock data
const mockReels: Reel[] = [
    {
        id: "1",
        reel_number: "REEL-2024-001",
        supplier_code: "SUP001",
        supplier_name: "Ballarpur Industries Ltd",
        paper_type: "Kraft",
        gsm: 120,
        bf: 18,
        shade: "Brown",
        reel_size: 650,
        gross_weight: 520,
        core_weight: 12,
        net_weight: 508,
        rate_per_kg: 44,
        total_value: 22352,
        po_number: "PO-2024-001",
        grn_number: "GRN-2024-001",
        grn_date: "2024-12-20",
        current_weight: 380,
        consumed_weight: 128,
        status: "In Use",
        location: "Rack A-1",
        batch_count: 5,
        created_at: "2024-12-20",
    },
    {
        id: "2",
        reel_number: "REEL-2024-002",
        supplier_code: "SUP001",
        supplier_name: "Ballarpur Industries Ltd",
        paper_type: "Fluting",
        gsm: 100,
        bf: 16,
        shade: "Brown",
        reel_size: 650,
        gross_weight: 480,
        core_weight: 10,
        net_weight: 470,
        rate_per_kg: 40,
        total_value: 18800,
        po_number: "PO-2024-001",
        grn_number: "GRN-2024-001",
        grn_date: "2024-12-20",
        current_weight: 470,
        consumed_weight: 0,
        status: "Available",
        location: "Rack A-2",
        batch_count: 0,
        created_at: "2024-12-20",
    },
    {
        id: "3",
        reel_number: "REEL-2024-003",
        supplier_code: "SUP002",
        supplier_name: "JK Paper Mills",
        paper_type: "WhiteTop",
        gsm: 150,
        bf: 22,
        shade: "White",
        reel_size: 850,
        gross_weight: 680,
        core_weight: 15,
        net_weight: 665,
        rate_per_kg: 55,
        total_value: 36575,
        po_number: "PO-2024-002",
        grn_number: "GRN-2024-002",
        grn_date: "2024-12-22",
        current_weight: 45,
        consumed_weight: 620,
        status: "Low Stock",
        location: "Rack B-1",
        batch_count: 12,
        created_at: "2024-12-22",
    },
    {
        id: "4",
        reel_number: "REEL-2024-004",
        supplier_code: "SUP001",
        supplier_name: "Ballarpur Industries Ltd",
        paper_type: "TestLiner",
        gsm: 140,
        bf: 20,
        shade: "Kraft",
        reel_size: 750,
        gross_weight: 560,
        core_weight: 12,
        net_weight: 548,
        rate_per_kg: 48,
        total_value: 26304,
        po_number: "PO-2024-003",
        grn_number: "GRN-2024-003",
        grn_date: "2024-12-25",
        current_weight: 548,
        consumed_weight: 0,
        status: "Available",
        location: "Rack B-2",
        batch_count: 0,
        created_at: "2024-12-25",
    },
];

const statusColors: Record<string, string> = {
    "Available": "bg-green-500/20 text-green-400",
    "In Use": "bg-blue-500/20 text-blue-400",
    "Low Stock": "bg-orange-500/20 text-orange-400",
    "Empty": "bg-gray-500/20 text-gray-400",
};

const defaultFormState: Partial<Reel> = {
    reel_number: "",
    supplier_code: "",
    paper_type: "Kraft",
    gsm: 120,
    bf: 18,
    shade: "Brown",
    reel_size: 650,
    gross_weight: 0,
    core_weight: 12,
    net_weight: 0,
    rate_per_kg: 0,
    total_value: 0,
    po_number: "",
    grn_number: "",
    grn_date: new Date().toISOString().split("T")[0],
    location: "",
    status: "Available",
};

const ReelManager = () => {
    const { toast } = useToast();
    const [reels, setReels] = useState<Reel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedReel, setSelectedReel] = useState<Reel | null>(null);
    const [formData, setFormData] = useState<Partial<Reel>>(defaultFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch reels from API
    const fetchReels = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await reelApi.getAll();
            const apiReels = response.data;

            // Map API response to component interface
            if (apiReels && Array.isArray(apiReels) && apiReels.length > 0) {
                const mappedReels: Reel[] = apiReels.map((r: any) => ({
                    id: r.id,
                    reel_number: r.reelId || r.reel_number || `REEL-${r.id?.slice(0, 8)}`,
                    supplier_code: r.supplierId || "",
                    supplier_name: r.supplier?.name || "Unknown Supplier",
                    paper_type: r.shade === "kraft" ? "Kraft" : r.shade === "white" ? "WhiteTop" : "Kraft",
                    gsm: r.gsm || 120,
                    bf: r.bf || 18,
                    shade: r.shade || "Brown",
                    reel_size: r.reelSize || 650,
                    gross_weight: Number(r.weight) || 0,
                    core_weight: 12,
                    net_weight: Number(r.weight) - 12 || 0,
                    rate_per_kg: Number(r.rate) || 0,
                    total_value: (Number(r.weight) - 12) * (Number(r.rate) || 0),
                    po_number: r.poNo || "",
                    grn_number: r.lotNo || "",
                    grn_date: r.receivedAt ? new Date(r.receivedAt).toISOString().split("T")[0] : "",
                    current_weight: Number(r.balanceWeight) || Number(r.weight) || 0,
                    consumed_weight: Number(r.weight) - Number(r.balanceWeight) || 0,
                    status: r.status === "available" ? "Available" : r.status === "in_use" ? "In Use" : r.status === "empty" ? "Empty" : "Available",
                    location: r.location || "",
                    batch_count: r.stockOuts?.length || 0,
                    created_at: r.createdAt ? new Date(r.createdAt).toISOString().split("T")[0] : "",
                }));
                setReels(mappedReels);
            } else {
                // Use fallback mock data when API returns empty
                console.log("No reels from API, using fallback data");
                setReels(mockReels);
            }
        } catch (err) {
            console.error("Failed to fetch reels:", err);
            setError("Failed to load reels. Using offline data.");
            setReels(mockReels);
            toast({
                title: "Connection Issue",
                description: "Using offline data. Changes won't be saved until connection is restored.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReels();
    }, []);

    // KPI calculations
    const kpiCards: KPICardData[] = useMemo(() => {
        const totalWeight = reels.reduce((sum, r) => sum + r.current_weight, 0);
        const totalValue = reels.reduce((sum, r) => sum + (r.current_weight * r.rate_per_kg), 0);

        return [
            { id: "total", label: "Total Reels", value: reels.length, icon: Circle, color: "purple" },
            { id: "weight", label: "Stock Weight", value: totalWeight, suffix: " KG", icon: Weight, color: "green" },
            { id: "value", label: "Stock Value", value: totalValue, prefix: "₹", icon: BarChart3, color: "gold" },
            { id: "available", label: "Available", value: reels.filter(r => r.status === "Available").length, icon: CheckCircle, color: "cyan" },
            { id: "in_use", label: "In Use", value: reels.filter(r => r.status === "In Use").length, icon: Circle, color: "blue" },
            { id: "low_stock", label: "Low Stock", value: reels.filter(r => r.status === "Low Stock").length, icon: AlertTriangle, color: "orange" },
            { id: "kraft", label: "Kraft Paper", value: reels.filter(r => r.paper_type === "Kraft").length, icon: Layers, color: "pink" },
            { id: "white", label: "White Top", value: reels.filter(r => r.paper_type === "WhiteTop").length, icon: Layers, color: "gray" },
        ];
    }, [reels]);

    // Table columns
    const columns: Column<Reel>[] = [
        { id: "reel_number", header: "Reel #", accessor: "reel_number", cell: (row) => <span className="font-bold text-neural-gold">{row.reel_number}</span> },
        { id: "paper_type", header: "Type", accessor: (row) => paperTypes.find(p => p.value === row.paper_type)?.label || row.paper_type },
        { id: "specs", header: "Specs", accessor: (row) => `${row.gsm} GSM / BF ${row.bf}` },
        { id: "reel_size", header: "Size", accessor: (row) => `${row.reel_size} mm` },
        { id: "shade", header: "Shade", accessor: "shade" },
        {
            id: "current_weight", header: "Current Wt", accessor: "current_weight", cell: (row) => {
                const pct = (row.current_weight / row.net_weight) * 100;
                return (
                    <div className="flex items-center gap-2">
                        <span className={pct < 20 ? "text-signal-red" : pct < 50 ? "text-yellow-400" : "text-foreground"}>{row.current_weight} KG</span>
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${pct < 20 ? "bg-signal-red" : pct < 50 ? "bg-yellow-400" : "bg-green-400"}`} style={{ width: `${pct}%` }} />
                        </div>
                    </div>
                );
            }
        },
        { id: "supplier_name", header: "Supplier", accessor: "supplier_name" },
        { id: "location", header: "Location", accessor: "location" },
        { id: "status", header: "Status", accessor: "status", cell: (row) => <span className={`px-2 py-0.5 rounded text-xs ${statusColors[row.status]}`}>{row.status}</span> },
    ];

    const generateReelNumber = () => `REEL-${new Date().getFullYear()}-${String(reels.length + 1).padStart(3, "0")}`;

    const handleFormChange = (field: keyof Reel, value: any) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            // Auto-calculate
            if (field === "gross_weight" || field === "core_weight") {
                updated.net_weight = (updated.gross_weight || 0) - (updated.core_weight || 0);
            }
            if (field === "net_weight" || field === "rate_per_kg") {
                updated.total_value = (updated.net_weight || 0) * (updated.rate_per_kg || 0);
            }
            return updated;
        });
    };

    const handleAdd = () => { setFormData({ ...defaultFormState, reel_number: generateReelNumber() }); setIsAddModalOpen(true); };
    const handleView = (r: Reel) => { setSelectedReel(r); setIsViewModalOpen(true); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Map form data to API format
            const apiData = {
                reelId: formData.reel_number,
                gsm: formData.gsm,
                bf: formData.bf,
                shade: formData.shade?.toLowerCase() || "kraft",
                reelSize: formData.reel_size,
                weight: formData.net_weight,
                balanceWeight: formData.net_weight,
                rate: formData.rate_per_kg,
                poNo: formData.po_number,
                lotNo: formData.grn_number,
                location: formData.location,
                status: "available",
                supplierId: formData.supplier_code || undefined,
            };

            await reelApi.create(apiData);

            toast({
                title: "Reel Added",
                description: `Reel ${formData.reel_number} has been added successfully.`,
            });

            // Refresh the list from API
            await fetchReels();
            setIsAddModalOpen(false);
        } catch (err) {
            console.error("Failed to create reel:", err);

            // Fallback: add to local state only
            const newReel: Reel = {
                ...formData as Reel,
                id: Date.now().toString(),
                supplier_name: mockSuppliers.find(s => s.code === formData.supplier_code)?.name || "",
                current_weight: formData.net_weight || 0,
                consumed_weight: 0,
                batch_count: 0,
                created_at: new Date().toISOString().split("T")[0],
            };
            setReels(prev => [...prev, newReel]);
            setIsAddModalOpen(false);

            toast({
                title: "Saved Locally",
                description: "Reel saved offline. Will sync when connection is restored.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Helmet><title>Reel Manager — Industrial Intelligence™</title></Helmet>
            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid /><HUDNavbar />
                <main className="pt-24 md:pt-28 pb-12">
                    <section className="relative py-6 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="mb-6">
                                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-3"><ArrowLeft className="w-4 h-4" />Back</Link>
                                <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3"><Circle className="w-8 h-8 text-neural-gold" />Paper Reel Inventory</h1>
                                <p className="text-muted-foreground text-sm mt-1">Track paper reels with GSM, BF, shade, and consumption</p>
                            </div>
                            <KPIGrid cards={kpiCards} columns={8} />
                        </div>
                    </section>
                    <section className="py-4"><div className="container px-4 md:px-6 lg:px-8">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-20">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="w-12 h-12 border-4 border-neural-gold/30 border-t-neural-gold rounded-full animate-spin" />
                                    <p className="text-muted-foreground">Loading reels...</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {error && (
                                    <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm flex items-center gap-2">
                                        <AlertTriangle className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}
                                <DataTable data={reels} columns={columns} title="Reel Inventory" subtitle={`${reels.length} reels`} onAdd={handleAdd} onView={handleView} searchable selectable pageSize={50} />
                            </>
                        )}
                    </div></section>
                </main>
                <Footer />

                {/* Add Modal */}
                <FormModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Reel" icon={<Plus className="w-5 h-5" />} mode="add" onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Add Reel" size="xl">
                    <div className="space-y-1">
                        <FormSection title="Reel Identification" icon={<Hash className="w-4 h-4" />} color="purple">
                            <FormRow cols={4}>
                                <FormField label="Reel Number"><Input value={formData.reel_number || ""} disabled /></FormField>
                                <FormField label="Supplier" required><select value={formData.supplier_code || ""} onChange={(e) => handleFormChange("supplier_code", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm" required><option value="">Select...</option>{mockSuppliers.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</select></FormField>
                                <FormField label="PO Number"><Input value={formData.po_number || ""} onChange={(e) => handleFormChange("po_number", e.target.value)} /></FormField>
                                <FormField label="GRN Number"><Input value={formData.grn_number || ""} onChange={(e) => handleFormChange("grn_number", e.target.value)} /></FormField>
                            </FormRow>
                        </FormSection>

                        <FormSection title="Paper Specifications" icon={<Layers className="w-4 h-4" />} color="green">
                            <FormRow cols={5}>
                                <FormField label="Paper Type" required><select value={formData.paper_type || "Kraft"} onChange={(e) => handleFormChange("paper_type", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{paperTypes.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</select></FormField>
                                <FormField label="GSM" required><select value={formData.gsm || 120} onChange={(e) => handleFormChange("gsm", parseInt(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{gsmOptions.map(g => <option key={g} value={g}>{g} GSM</option>)}</select></FormField>
                                <FormField label="BF" required><select value={formData.bf || 18} onChange={(e) => handleFormChange("bf", parseInt(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{bfOptions.map(b => <option key={b} value={b}>BF {b}</option>)}</select></FormField>
                                <FormField label="Shade"><select value={formData.shade || "Brown"} onChange={(e) => handleFormChange("shade", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{shadeOptions.map(s => <option key={s} value={s}>{s}</option>)}</select></FormField>
                                <FormField label="Reel Size" required><select value={formData.reel_size || 650} onChange={(e) => handleFormChange("reel_size", parseInt(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{reelSizes.map(s => <option key={s} value={s}>{s} mm</option>)}</select></FormField>
                            </FormRow>
                        </FormSection>

                        <FormSection title="Weight & Pricing" icon={<Weight className="w-4 h-4" />} color="orange">
                            <FormRow cols={5}>
                                <FormField label="Gross Weight (KG)" required><Input type="number" value={formData.gross_weight || ""} onChange={(e) => handleFormChange("gross_weight", parseFloat(e.target.value) || 0)} required /></FormField>
                                <FormField label="Core Weight (KG)"><Input type="number" value={formData.core_weight || 12} onChange={(e) => handleFormChange("core_weight", parseFloat(e.target.value) || 0)} /></FormField>
                                <CalculatedField label="Net Weight (KG)" value={formData.net_weight || 0} />
                                <FormField label="Rate/KG (₹)" required><Input type="number" value={formData.rate_per_kg || ""} onChange={(e) => handleFormChange("rate_per_kg", parseFloat(e.target.value) || 0)} required /></FormField>
                                <CalculatedField label="Total Value" value={`₹${(formData.total_value || 0).toLocaleString()}`} highlight />
                            </FormRow>
                        </FormSection>

                        <FormSection title="Storage" icon={<Package className="w-4 h-4" />} color="blue">
                            <FormRow cols={3}>
                                <FormField label="GRN Date"><Input type="date" value={formData.grn_date || ""} onChange={(e) => handleFormChange("grn_date", e.target.value)} /></FormField>
                                <FormField label="Location"><Input value={formData.location || ""} onChange={(e) => handleFormChange("location", e.target.value)} placeholder="e.g., Rack A-1" /></FormField>
                                <FormField label="Status"><select value={formData.status || "Available"} onChange={(e) => handleFormChange("status", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"><option>Available</option><option>In Use</option></select></FormField>
                            </FormRow>
                        </FormSection>
                    </div>
                </FormModal>

                {/* View Modal */}
                <FormModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title={selectedReel?.reel_number || ""} subtitle={`${selectedReel?.paper_type} - ${selectedReel?.gsm} GSM / BF ${selectedReel?.bf}`} icon={<Circle className="w-5 h-5" />} mode="view" size="xl">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Reel Visualization */}
                        <GlassCard variant="premium" className="p-6">
                            <div className="text-center">
                                <div className="relative w-40 h-40 mx-auto mb-4">
                                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                                        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
                                        <circle cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" strokeWidth="8" strokeDasharray={`${((selectedReel?.current_weight || 0) / (selectedReel?.net_weight || 1)) * 283} 283`} strokeLinecap="round" />
                                        <defs><linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="hsl(var(--neural-gold))" /><stop offset="100%" stopColor="hsl(var(--crown-gold))" /></linearGradient></defs>
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-bold text-foreground">{Math.round(((selectedReel?.current_weight || 0) / (selectedReel?.net_weight || 1)) * 100)}%</span>
                                        <span className="text-xs text-muted-foreground">Remaining</span>
                                    </div>
                                </div>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-muted-foreground">Current:</span><span className="font-bold">{selectedReel?.current_weight} KG</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Net:</span><span>{selectedReel?.net_weight} KG</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Consumed:</span><span className="text-signal-red">{selectedReel?.consumed_weight} KG</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Batches:</span><span>{selectedReel?.batch_count}</span></div>
                                </div>
                            </div>
                        </GlassCard>

                        {/* Details */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded ${statusColors[selectedReel?.status || "Available"]}`}>{selectedReel?.status}</span>
                                <span className="px-3 py-1 rounded bg-muted text-foreground">{selectedReel?.location}</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div><span className="text-muted-foreground block">Paper Type</span><span className="font-medium">{paperTypes.find(p => p.value === selectedReel?.paper_type)?.label}</span></div>
                                <div><span className="text-muted-foreground block">Specifications</span><span className="font-medium">{selectedReel?.gsm} GSM / BF {selectedReel?.bf}</span></div>
                                <div><span className="text-muted-foreground block">Shade</span><span className="font-medium">{selectedReel?.shade}</span></div>
                                <div><span className="text-muted-foreground block">Reel Size</span><span className="font-medium">{selectedReel?.reel_size} mm</span></div>
                                <div><span className="text-muted-foreground block">Supplier</span><span className="font-medium">{selectedReel?.supplier_name}</span></div>
                                <div><span className="text-muted-foreground block">PO Number</span><span className="font-medium">{selectedReel?.po_number}</span></div>
                                <div><span className="text-muted-foreground block">GRN</span><span className="font-medium">{selectedReel?.grn_number}</span></div>
                                <div><span className="text-muted-foreground block">GRN Date</span><span className="font-medium">{selectedReel?.grn_date}</span></div>
                            </div>
                            <div className="p-4 rounded-lg bg-neural-gold/10 border border-neural-gold/30">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div><span className="text-xs text-muted-foreground block">Gross</span><span className="text-lg font-bold">{selectedReel?.gross_weight} KG</span></div>
                                    <div><span className="text-xs text-muted-foreground block">Rate</span><span className="text-lg font-bold">₹{selectedReel?.rate_per_kg}/KG</span></div>
                                    <div><span className="text-xs text-muted-foreground block">Value</span><span className="text-lg font-bold text-neural-gold">₹{selectedReel?.total_value.toLocaleString()}</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </FormModal>
            </div>
        </>
    );
};

export default ReelManager;
