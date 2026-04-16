import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    Box,
    Ruler,
    Layers,
    FileText,
    DollarSign,
    Settings,
    Fingerprint,
    Calculator,
    Printer,
    Scissors,
    Users,
    Hash,
    Plus,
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
import { FormSection, FormRow, FormField, InputWithUnit, CalculatedField, ReadOnlyField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";
import { FileManager, FileItem } from "@/components/ui/file-manager";
import { BoxVisualizer3D } from "@/components/ui/box-visualizer-3d";
import { partApi } from "@/lib/api-client";

// Part type definition matching Laravel Part model
interface Part {
    id: string;
    part_id: string;
    part_name: string;
    part_type: string;
    customer_code: string;
    customer_name: string;
    part_length: number;
    part_width: number;
    part_height: number;
    part_no_ply: number;
    part_no_ups: number;
    reel_size: number;
    cutting_size: number;
    effective_width: number;
    trim_loss: number;
    trim_loss_percent: number;
    width_efficiency: number;
    top_gsm: number;
    top_bf: number;
    top_shade: string;
    flute_gsm: number;
    flute_bf: number;
    flute_shade: string;
    liner_gsm: number;
    liner_bf: number;
    liner_shade: string;
    weight_per_box: number;
    joint_type: string;
    no_pins: number;
    pin_distance: number;
    die_no: string;
    printing_color: number;
    lamination_type: string;
    bundle_qty: number;
    paper_cost: number;
    printing_cost: number;
    lamination_cost: number;
    pasting_cost: number;
    stitching_cost: number;
    total_cost: number;
    margin_percent: number;
    selling_price: number;
    status: "active" | "inactive";
    created_at: string;
}

// Part types matching Laravel
const partTypes = [
    { value: "Primary_Box", label: "📦 Primary Box" },
    { value: "Primary_Box_Top", label: "📦 Primary Box Top" },
    { value: "Primary_Box_Bottom", label: "📦 Primary Box Bottom" },
    { value: "Primary_Partition", label: "⬛ Primary Partition" },
    { value: "Primary_Plate", label: "📋 Primary Plate" },
    { value: "Length_Sleeve", label: "📐 Length Sleeve" },
    { value: "Width_Sleeve", label: "📐 Width Sleeve" },
    { value: "Cap", label: "🎩 Cap" },
    { value: "Secondary_Length_Partition", label: "⬛ Sec. Length Partition" },
    { value: "Secondary_Width_Partition", label: "⬛ Sec. Width Partition" },
    { value: "Secondary_Plate", label: "📋 Secondary Plate" },
    { value: "Angle_Board", label: "📐 Angle Board" },
    { value: "Plywood_Pallet", label: "🪵 Plywood Pallet" },
];

const plyOptions = [2, 3, 5, 7, 9, 11, 13, 15];
const shadeOptions = ["White", "Brown", "Kraft", "Golden", "Grey"];
const jointTypes = ["No Joint", "Glue", "Stitch", "Tape"];
const laminationTypes = ["None", "Matte", "Glossy", "Soft Touch", "UV"];

// Fallback data
const fallbackParts: Part[] = [
    {
        id: "1",
        part_id: "PHM-BOX-001",
        part_name: "Pharmaceutical Carton 150x100x50",
        part_type: "Primary_Box",
        customer_code: "CUST001",
        customer_name: "ABC Pharmaceuticals",
        part_length: 150,
        part_width: 100,
        part_height: 50,
        part_no_ply: 3,
        part_no_ups: 4,
        reel_size: 650,
        cutting_size: 420,
        effective_width: 630,
        trim_loss: 20,
        trim_loss_percent: 3.1,
        width_efficiency: 96.9,
        top_gsm: 150,
        top_bf: 22,
        top_shade: "White",
        flute_gsm: 120,
        flute_bf: 18,
        flute_shade: "Brown",
        liner_gsm: 140,
        liner_bf: 20,
        liner_shade: "Kraft",
        weight_per_box: 0.245,
        joint_type: "Stitch",
        no_pins: 8,
        pin_distance: 25,
        die_no: "DIE-PHM-001",
        printing_color: 4,
        lamination_type: "Matte",
        bundle_qty: 25,
        paper_cost: 8.50,
        printing_cost: 2.00,
        lamination_cost: 1.50,
        pasting_cost: 0.50,
        stitching_cost: 0.75,
        total_cost: 13.25,
        margin_percent: 25,
        selling_price: 16.50,
        status: "active",
        created_at: "2024-12-20",
    },
    {
        id: "2",
        part_id: "FD-BOX-002",
        part_name: "Food Grade Box 300x200x150",
        part_type: "Primary_Box",
        customer_code: "CUST002",
        customer_name: "XYZ Foods Limited",
        part_length: 300,
        part_width: 200,
        part_height: 150,
        part_no_ply: 5,
        part_no_ups: 2,
        reel_size: 850,
        cutting_size: 680,
        effective_width: 820,
        trim_loss: 30,
        trim_loss_percent: 3.5,
        width_efficiency: 96.5,
        top_gsm: 180,
        top_bf: 24,
        top_shade: "White",
        flute_gsm: 150,
        flute_bf: 20,
        flute_shade: "Brown",
        liner_gsm: 180,
        liner_bf: 24,
        liner_shade: "Kraft",
        weight_per_box: 0.580,
        joint_type: "Glue",
        no_pins: 0,
        pin_distance: 0,
        die_no: "DIE-FD-002",
        printing_color: 2,
        lamination_type: "None",
        bundle_qty: 15,
        paper_cost: 18.50,
        printing_cost: 3.50,
        lamination_cost: 0,
        pasting_cost: 1.20,
        stitching_cost: 0,
        total_cost: 23.20,
        margin_percent: 26,
        selling_price: 29.16,
        status: "active",
        created_at: "2024-12-22",
    },
    {
        id: "3",
        part_id: "EXP-BOX-003",
        part_name: "Heavy Duty Export Box 500x400x300",
        part_type: "Primary_Box",
        customer_code: "CUST003",
        customer_name: "Premium Exports",
        part_length: 500,
        part_width: 400,
        part_height: 300,
        part_no_ply: 7,
        part_no_ups: 1,
        reel_size: 1200,
        cutting_size: 1050,
        effective_width: 1150,
        trim_loss: 50,
        trim_loss_percent: 4.2,
        width_efficiency: 95.8,
        top_gsm: 200,
        top_bf: 28,
        top_shade: "Brown",
        flute_gsm: 180,
        flute_bf: 24,
        flute_shade: "Brown",
        liner_gsm: 200,
        liner_bf: 28,
        liner_shade: "Kraft",
        weight_per_box: 2.150,
        joint_type: "Stitch",
        no_pins: 12,
        pin_distance: 40,
        die_no: "DIE-EXP-003",
        printing_color: 1,
        lamination_type: "None",
        bundle_qty: 10,
        paper_cost: 52.00,
        printing_cost: 5.00,
        lamination_cost: 0,
        pasting_cost: 3.50,
        stitching_cost: 2.50,
        total_cost: 63.00,
        margin_percent: 32,
        selling_price: 82.95,
        status: "active",
        created_at: "2024-12-25",
    },
];

const mockCustomers = [
    { code: "CUST001", name: "ABC Pharmaceuticals Pvt Ltd" },
    { code: "CUST002", name: "XYZ Foods Limited" },
    { code: "CUST003", name: "Premium Exports International" },
    { code: "CUST004", name: "Global Packaging Solutions" },
];

// Default form state
const defaultFormState: Partial<Part> = {
    part_id: "",
    part_name: "",
    part_type: "Primary_Box",
    customer_code: "",
    part_length: 0,
    part_width: 0,
    part_height: 0,
    part_no_ply: 3,
    part_no_ups: 1,
    top_gsm: 150,
    top_bf: 20,
    top_shade: "White",
    flute_gsm: 120,
    flute_bf: 18,
    flute_shade: "Brown",
    liner_gsm: 140,
    liner_bf: 20,
    liner_shade: "Kraft",
    joint_type: "No Joint",
    no_pins: 0,
    pin_distance: 0,
    die_no: "",
    printing_color: 0,
    lamination_type: "None",
    bundle_qty: 25,
    margin_percent: 25,
};

const PartManager = () => {
    // State
    const [parts, setParts] = useState<Part[]>(fallbackParts);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isFileModalOpen, setIsFileModalOpen] = useState(false);
    const [selectedPart, setSelectedPart] = useState<Part | null>(null);
    const [formData, setFormData] = useState<Partial<Part>>(defaultFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [partFiles, setPartFiles] = useState<FileItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch parts from API
    useEffect(() => {
        const fetchParts = async () => {
            setLoading(true);
            try {
                const response = await partApi.getAll();

                if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                    setParts(response.data.map((p: any) => ({
                        id: p.id,
                        part_id: p.partNo || p.part_id || p.id,
                        part_name: p.partName || p.part_name || '',
                        part_type: p.partType || p.part_type || 'Primary_Box',
                        customer_code: p.customer?.code || p.customerCode || '',
                        customer_name: p.customer?.name || p.customerName || '',
                        part_length: p.length || p.part_length || 0,
                        part_width: p.width || p.part_width || 0,
                        part_height: p.height || p.part_height || 0,
                        part_no_ply: p.plyCount || p.part_no_ply || 3,
                        part_no_ups: p.noUps || p.part_no_ups || 1,
                        reel_size: p.reelSize || p.reel_size || 0,
                        cutting_size: p.cuttingSize || p.cutting_size || 0,
                        effective_width: p.effectiveWidth || p.effective_width || 0,
                        trim_loss: p.trimLoss || p.trim_loss || 0,
                        trim_loss_percent: p.trimLossPercent || p.trim_loss_percent || 0,
                        width_efficiency: p.widthEfficiency || p.width_efficiency || 0,
                        top_gsm: p.topGsm || p.top_gsm || 150,
                        top_bf: p.topBf || p.top_bf || 20,
                        top_shade: p.topShade || p.top_shade || 'White',
                        flute_gsm: p.fluteGsm || p.flute_gsm || 120,
                        flute_bf: p.fluteBf || p.flute_bf || 18,
                        flute_shade: p.fluteShade || p.flute_shade || 'Brown',
                        liner_gsm: p.linerGsm || p.liner_gsm || 140,
                        liner_bf: p.linerBf || p.liner_bf || 20,
                        liner_shade: p.linerShade || p.liner_shade || 'Kraft',
                        weight_per_box: p.weightPerBox || p.weight_per_box || 0,
                        joint_type: p.jointType || p.joint_type || 'No Joint',
                        no_pins: p.noPins || p.no_pins || 0,
                        pin_distance: p.pinDistance || p.pin_distance || 0,
                        die_no: p.dieNo || p.die_no || '',
                        printing_color: p.printingColor || p.printing_color || 0,
                        lamination_type: p.laminationType || p.lamination_type || 'None',
                        bundle_qty: p.bundleQty || p.bundle_qty || 25,
                        paper_cost: p.paperCost || p.paper_cost || 0,
                        printing_cost: p.printingCost || p.printing_cost || 0,
                        lamination_cost: p.laminationCost || p.lamination_cost || 0,
                        pasting_cost: p.pastingCost || p.pasting_cost || 0,
                        stitching_cost: p.stitchingCost || p.stitching_cost || 0,
                        total_cost: p.totalCost || p.total_cost || 0,
                        margin_percent: p.marginPercent || p.margin_percent || 25,
                        selling_price: p.sellingPrice || p.selling_price || 0,
                        status: p.status || 'active',
                        created_at: p.createdAt || p.created_at || '',
                    })));
                } else {
                    setParts(fallbackParts);
                }
            } catch (error) {
                console.log('Using fallback parts data');
                setParts(fallbackParts);
            } finally {
                setLoading(false);
            }
        };

        fetchParts();
    }, []);

    // KPI calculations
    const kpiCards: KPICardData[] = useMemo(() => [
        {
            id: "total",
            label: "Total Parts",
            value: parts.length,
            icon: Package,
            color: "purple",
            details: [
                { label: "Active", value: parts.filter(p => p.status === "active").length },
                { label: "Inactive", value: parts.filter(p => p.status === "inactive").length },
            ],
        },
        {
            id: "efficiency",
            label: "Avg Width Efficiency",
            value: (parts.reduce((sum, p) => sum + p.width_efficiency, 0) / parts.length).toFixed(1),
            suffix: "%",
            icon: Ruler,
            color: "green",
            progress: parts.reduce((sum, p) => sum + p.width_efficiency, 0) / parts.length,
        },
        {
            id: "trim_loss",
            label: "Avg Trim Loss",
            value: (parts.reduce((sum, p) => sum + p.trim_loss_percent, 0) / parts.length).toFixed(2),
            suffix: "%",
            icon: Scissors,
            color: "red",
        },
        {
            id: "ply3",
            label: "3 PLY Parts",
            value: parts.filter(p => p.part_no_ply === 3).length,
            icon: Layers,
            color: "blue",
        },
        {
            id: "ply5",
            label: "5 PLY Parts",
            value: parts.filter(p => p.part_no_ply === 5).length,
            icon: Layers,
            color: "cyan",
        },
        {
            id: "printed",
            label: "With Printing",
            value: parts.filter(p => p.printing_color > 0).length,
            icon: Printer,
            color: "pink",
        },
        {
            id: "lamination",
            label: "With Lamination",
            value: parts.filter(p => p.lamination_type !== "None").length,
            icon: Layers,
            color: "orange",
        },
        {
            id: "customers",
            label: "Unique Customers",
            value: new Set(parts.map(p => p.customer_code)).size,
            icon: Users,
            color: "gold",
        },
    ], [parts]);

    // Table columns
    const columns: Column<Part>[] = [
        {
            id: "part_id",
            header: "Part ID",
            accessor: "part_id",
            cell: (row) => <span className="font-bold text-neural-gold">{row.part_id}</span>,
        },
        {
            id: "part_name",
            header: "Part Name",
            accessor: "part_name",
        },
        {
            id: "part_type",
            header: "Type",
            accessor: (row) => partTypes.find(t => t.value === row.part_type)?.label || row.part_type,
        },
        {
            id: "customer_name",
            header: "Customer",
            accessor: "customer_name",
        },
        {
            id: "dimensions",
            header: "Dimensions",
            accessor: (row) => `${row.part_length}×${row.part_width}×${row.part_height}`,
        },
        {
            id: "part_no_ply",
            header: "PLY",
            accessor: "part_no_ply",
            cell: (row) => <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">{row.part_no_ply} PLY</span>,
        },
        {
            id: "width_efficiency",
            header: "Width Eff.",
            accessor: "width_efficiency",
            cell: (row) => (
                <span className={row.width_efficiency >= 95 ? "text-green-400" : row.width_efficiency >= 90 ? "text-yellow-400" : "text-signal-red"}>
                    {row.width_efficiency.toFixed(1)}%
                </span>
            ),
        },
        {
            id: "selling_price",
            header: "Price",
            accessor: "selling_price",
            cell: (row) => <span className="font-semibold">₹{row.selling_price.toFixed(2)}</span>,
        },
    ];

    // Calculate auto-calculated fields
    const calculateFields = (data: Partial<Part>) => {
        const length = data.part_length || 0;
        const width = data.part_width || 0;
        const height = data.part_height || 0;
        const ply = data.part_no_ply || 3;
        const ups = data.part_no_ups || 1;

        // Cutting size calculation (simplified)
        const cutting_size = (length + width + height) * 2;

        // Reel size (round up to nearest 50)
        const raw_reel = cutting_size + 30;
        const reel_size = Math.ceil(raw_reel / 50) * 50;

        // Effective width
        const effective_width = cutting_size * ups;

        // Trim loss
        const trim_loss = reel_size - effective_width;
        const trim_loss_percent = reel_size > 0 ? (trim_loss / reel_size) * 100 : 0;
        const width_efficiency = 100 - trim_loss_percent;

        // Weight calculation (simplified)
        const topGsm = data.top_gsm || 150;
        const fluteGsm = data.flute_gsm || 120;
        const linerGsm = data.liner_gsm || 140;
        const area = (cutting_size * reel_size) / 1000000; // in m²
        const weight_per_box = area * ((topGsm + fluteGsm + linerGsm) / 1000);

        // Cost calculation
        const paper_cost = weight_per_box * 35; // ₹35/kg
        const printing_cost = (data.printing_color || 0) * 0.50;
        const lamination_cost = data.lamination_type !== "None" ? 1.50 : 0;
        const pasting_cost = 0.50;
        const stitching_cost = data.joint_type === "Stitch" ? 0.75 : 0;
        const total_cost = paper_cost + printing_cost + lamination_cost + pasting_cost + stitching_cost;
        const selling_price = total_cost * (1 + (data.margin_percent || 25) / 100);

        return {
            reel_size,
            cutting_size,
            effective_width,
            trim_loss,
            trim_loss_percent: parseFloat(trim_loss_percent.toFixed(2)),
            width_efficiency: parseFloat(width_efficiency.toFixed(2)),
            weight_per_box: parseFloat(weight_per_box.toFixed(3)),
            paper_cost: parseFloat(paper_cost.toFixed(2)),
            printing_cost: parseFloat(printing_cost.toFixed(2)),
            lamination_cost: parseFloat(lamination_cost.toFixed(2)),
            pasting_cost: parseFloat(pasting_cost.toFixed(2)),
            stitching_cost: parseFloat(stitching_cost.toFixed(2)),
            total_cost: parseFloat(total_cost.toFixed(2)),
            selling_price: parseFloat(selling_price.toFixed(2)),
        };
    };

    // Handle form change
    const handleFormChange = (field: keyof Part, value: any) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            const calculated = calculateFields(updated);
            return { ...updated, ...calculated };
        });
    };

    // Handle add
    const handleAdd = () => {
        setFormData(defaultFormState);
        setIsAddModalOpen(true);
    };

    // Handle edit
    const handleEdit = (part: Part) => {
        setSelectedPart(part);
        setFormData(part);
        setIsEditModalOpen(true);
    };

    // Handle view
    const handleView = (part: Part) => {
        setSelectedPart(part);
        setIsViewModalOpen(true);
    };

    // Handle delete
    const handleDelete = (part: Part) => {
        if (confirm(`Are you sure you want to delete part ${part.part_id}?`)) {
            setParts(prev => prev.filter(p => p.id !== part.id));
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (isAddModalOpen) {
            const newPart: Part = {
                ...formData as Part,
                id: Date.now().toString(),
                customer_name: mockCustomers.find(c => c.code === formData.customer_code)?.name || "",
                status: "active",
                created_at: new Date().toISOString().split("T")[0],
            };
            setParts(prev => [...prev, newPart]);
            setIsAddModalOpen(false);
        } else if (isEditModalOpen) {
            setParts(prev => prev.map(p => p.id === selectedPart?.id ? { ...p, ...formData } : p));
            setIsEditModalOpen(false);
        }

        setIsSubmitting(false);
    };

    // Form content
    const renderForm = (mode: "add" | "edit" | "view") => {
        const isReadOnly = mode === "view";
        const data = mode === "view" ? selectedPart : formData;

        return (
            <div className="space-y-1">
                {/* Section 1: Identification */}
                <FormSection
                    sectionNumber={1}
                    title="Identification & Classification"
                    subtitle="Part identification, type, and customer assignment"
                    icon={<Fingerprint className="w-4 h-4" />}
                    color="primary"
                >
                    <FormRow cols={4}>
                        <FormField label="Part ID" required icon={<Hash className="w-3 h-3" />}>
                            <Input
                                value={data?.part_id || ""}
                                onChange={(e) => handleFormChange("part_id", e.target.value)}
                                placeholder="e.g., PHM-BOX-001"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="Part Name" icon={<Package className="w-3 h-3" />}>
                            <Input
                                value={data?.part_name || ""}
                                onChange={(e) => handleFormChange("part_name", e.target.value)}
                                placeholder="e.g., Pharmaceutical Carton"
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Part Type" required>
                            <select
                                value={data?.part_type || "Primary_Box"}
                                onChange={(e) => handleFormChange("part_type", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                            >
                                {partTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Customer" required>
                            <select
                                value={data?.customer_code || ""}
                                onChange={(e) => handleFormChange("customer_code", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                required
                            >
                                <option value="">Select Customer...</option>
                                {mockCustomers.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                            </select>
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Section 2: Dimensions */}
                <FormSection
                    sectionNumber={2}
                    title="Dimensions & PLY Configuration"
                    subtitle="Box measurements and ply configuration"
                    icon={<Ruler className="w-4 h-4" />}
                    color="success"
                >
                    <FormRow cols={6}>
                        <FormField label="Length" required>
                            <InputWithUnit
                                type="number"
                                value={data?.part_length || ""}
                                onChange={(e) => handleFormChange("part_length", parseFloat(e.target.value) || 0)}
                                unit="mm"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="Width" required>
                            <InputWithUnit
                                type="number"
                                value={data?.part_width || ""}
                                onChange={(e) => handleFormChange("part_width", parseFloat(e.target.value) || 0)}
                                unit="mm"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="Height">
                            <InputWithUnit
                                type="number"
                                value={data?.part_height || ""}
                                onChange={(e) => handleFormChange("part_height", parseFloat(e.target.value) || 0)}
                                unit="mm"
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="PLY Count" required>
                            <select
                                value={data?.part_no_ply || 3}
                                onChange={(e) => handleFormChange("part_no_ply", parseInt(e.target.value))}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm font-bold"
                            >
                                {plyOptions.map(p => <option key={p} value={p}>{p} PLY</option>)}
                            </select>
                        </FormField>
                        <FormField label="No. Ups">
                            <Input
                                type="number"
                                value={data?.part_no_ups || 1}
                                onChange={(e) => handleFormChange("part_no_ups", parseInt(e.target.value) || 1)}
                                min={1}
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Bundle Qty">
                            <Input
                                type="number"
                                value={data?.bundle_qty || 25}
                                onChange={(e) => handleFormChange("bundle_qty", parseInt(e.target.value) || 25)}
                                min={1}
                                disabled={isReadOnly}
                            />
                        </FormField>
                    </FormRow>

                    {/* Auto-calculated fields */}
                    <div className="mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                        <p className="text-xs text-blue-400 font-semibold mb-3">✨ AUTO-CALCULATED VALUES</p>
                        <FormRow cols={6}>
                            <CalculatedField label="Reel Size (mm)" value={data?.reel_size || 0} />
                            <CalculatedField label="Cutting Size (mm)" value={data?.cutting_size || 0} />
                            <CalculatedField label="Effective Width (mm)" value={data?.effective_width || 0} />
                            <CalculatedField label="Trim Loss (mm)" value={data?.trim_loss || 0} />
                            <CalculatedField label="Trim Loss %" value={`${data?.trim_loss_percent || 0}%`} />
                            <CalculatedField label="Width Efficiency" value={`${data?.width_efficiency || 0}%`} highlight />
                        </FormRow>
                    </div>
                </FormSection>

                {/* Section 3: Paper Specifications */}
                <FormSection
                    sectionNumber={3}
                    title="Paper Specifications"
                    subtitle="GSM, BF, and shade for each layer"
                    icon={<FileText className="w-4 h-4" />}
                    color="warning"
                >
                    {/* Top Paper */}
                    <div className="mb-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-2">TOP PAPER</p>
                        <FormRow cols={3}>
                            <FormField label="GSM">
                                <Input type="number" value={data?.top_gsm || 150} onChange={(e) => handleFormChange("top_gsm", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="BF">
                                <Input type="number" value={data?.top_bf || 20} onChange={(e) => handleFormChange("top_bf", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="Shade">
                                <select value={data?.top_shade || "White"} onChange={(e) => handleFormChange("top_shade", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
                                    {shadeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </FormField>
                        </FormRow>
                    </div>

                    {/* Flute Paper */}
                    <div className="mb-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-2">FLUTE PAPER</p>
                        <FormRow cols={3}>
                            <FormField label="GSM">
                                <Input type="number" value={data?.flute_gsm || 120} onChange={(e) => handleFormChange("flute_gsm", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="BF">
                                <Input type="number" value={data?.flute_bf || 18} onChange={(e) => handleFormChange("flute_bf", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="Shade">
                                <select value={data?.flute_shade || "Brown"} onChange={(e) => handleFormChange("flute_shade", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
                                    {shadeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </FormField>
                        </FormRow>
                    </div>

                    {/* Liner Paper */}
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-2">LINER PAPER</p>
                        <FormRow cols={3}>
                            <FormField label="GSM">
                                <Input type="number" value={data?.liner_gsm || 140} onChange={(e) => handleFormChange("liner_gsm", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="BF">
                                <Input type="number" value={data?.liner_bf || 20} onChange={(e) => handleFormChange("liner_bf", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                            </FormField>
                            <FormField label="Shade">
                                <select value={data?.liner_shade || "Kraft"} onChange={(e) => handleFormChange("liner_shade", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
                                    {shadeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </FormField>
                        </FormRow>
                    </div>

                    <div className="mt-4 p-3 rounded-lg bg-neural-gold/10 border border-neural-gold/30">
                        <CalculatedField label="Weight per Box (kg)" value={data?.weight_per_box || 0} highlight icon={<Calculator className="w-3 h-3" />} />
                    </div>
                </FormSection>

                {/* Section 4: Jointing & Die */}
                <FormSection
                    sectionNumber={4}
                    title="Jointing & Die Details"
                    subtitle="Joint type and die configuration"
                    icon={<Settings className="w-4 h-4" />}
                    color="info"
                >
                    <FormRow cols={4}>
                        <FormField label="Joint Type">
                            <select value={data?.joint_type || "No Joint"} onChange={(e) => handleFormChange("joint_type", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
                                {jointTypes.map(j => <option key={j} value={j}>{j}</option>)}
                            </select>
                        </FormField>
                        <FormField label="No. Pins">
                            <Input type="number" value={data?.no_pins || 0} onChange={(e) => handleFormChange("no_pins", parseInt(e.target.value) || 0)} disabled={isReadOnly} />
                        </FormField>
                        <FormField label="Pin Distance">
                            <InputWithUnit type="number" value={data?.pin_distance || 0} onChange={(e) => handleFormChange("pin_distance", parseInt(e.target.value) || 0)} unit="mm" disabled={isReadOnly} />
                        </FormField>
                        <FormField label="Die No">
                            <Input value={data?.die_no || ""} onChange={(e) => handleFormChange("die_no", e.target.value)} placeholder="e.g., DIE-001" disabled={isReadOnly} />
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Section 5: Production Settings */}
                <FormSection
                    sectionNumber={5}
                    title="Production Settings"
                    subtitle="Printing and lamination configuration"
                    icon={<Printer className="w-4 h-4" />}
                    color="purple"
                >
                    <FormRow cols={3}>
                        <FormField label="Printing Colors">
                            <Input type="number" value={data?.printing_color || 0} onChange={(e) => handleFormChange("printing_color", parseInt(e.target.value) || 0)} min={0} max={8} disabled={isReadOnly} />
                        </FormField>
                        <FormField label="Lamination Type">
                            <select value={data?.lamination_type || "None"} onChange={(e) => handleFormChange("lamination_type", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">
                                {laminationTypes.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Margin %">
                            <InputWithUnit type="number" value={data?.margin_percent || 25} onChange={(e) => handleFormChange("margin_percent", parseFloat(e.target.value) || 0)} unit="%" disabled={isReadOnly} />
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Section 6: Pricing */}
                <FormSection
                    sectionNumber={6}
                    title="Pricing & Costing"
                    subtitle="Cost breakdown and selling price"
                    icon={<DollarSign className="w-4 h-4" />}
                    color="danger"
                >
                    <FormRow cols={6}>
                        <CalculatedField label="Paper Cost" value={`₹${data?.paper_cost || 0}`} />
                        <CalculatedField label="Printing" value={`₹${data?.printing_cost || 0}`} />
                        <CalculatedField label="Lamination" value={`₹${data?.lamination_cost || 0}`} />
                        <CalculatedField label="Pasting" value={`₹${data?.pasting_cost || 0}`} />
                        <CalculatedField label="Stitching" value={`₹${data?.stitching_cost || 0}`} />
                        <CalculatedField label="Total Cost" value={`₹${data?.total_cost || 0}`} />
                    </FormRow>
                    <div className="mt-4">
                        <CalculatedField label="Selling Price" value={`₹${data?.selling_price || 0}`} highlight />
                    </div>
                </FormSection>
            </div>
        );
    };

    return (
        <>
            <Helmet>
                <title>Part Manager — Industrial Intelligence™</title>
                <meta name="description" content="Complete part and box specification management for corrugation manufacturing." />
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
                                        <Box className="w-8 h-8 text-neural-gold" />
                                        Part & Box Specifications
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Complete CRUD for part specifications with auto-calculations
                                    </p>
                                </div>
                            </div>

                            {/* KPI Cards */}
                            <KPIGrid cards={kpiCards} columns={8} />
                        </div>
                    </section>

                    {/* Main Content */}
                    <section className="py-4">
                        <div className="container px-4 md:px-6 lg:px-8">
                            <DataTable
                                data={parts}
                                columns={columns}
                                title="Parts Inventory"
                                subtitle={`${parts.length} parts registered`}
                                onAdd={handleAdd}
                                onView={handleView}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onImport={() => alert("Import functionality ready for backend")}
                                onExport={() => alert("Export functionality ready for backend")}
                                searchable={true}
                                selectable={true}
                                pageSize={50}
                            />
                        </div>
                    </section>
                </main>

                <Footer />

                {/* Add Modal */}
                <FormModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Add New Part"
                    subtitle="Create a new part specification"
                    icon={<Plus className="w-5 h-5" />}
                    mode="add"
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    submitLabel="Add Part"
                    size="full"
                >
                    {renderForm("add")}
                </FormModal>

                {/* Edit Modal */}
                <FormModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    title={`Edit Part: ${selectedPart?.part_id}`}
                    subtitle="Update part specifications"
                    icon={<Box className="w-5 h-5" />}
                    mode="edit"
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    submitLabel="Update Part"
                    size="full"
                >
                    {renderForm("edit")}
                </FormModal>

                {/* View Modal with 3D Visualizer */}
                <FormModal
                    isOpen={isViewModalOpen}
                    onClose={() => setIsViewModalOpen(false)}
                    title={`View Part: ${selectedPart?.part_id}`}
                    subtitle={selectedPart?.part_name}
                    icon={<Box className="w-5 h-5" />}
                    mode="view"
                    size="full"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* 3D Box Visualizer Section */}
                        <div className="lg:col-span-1">
                            <GlassCard variant="premium" className="sticky top-4 p-6">
                                <h3 className="text-sm font-bold text-neural-gold mb-4 flex items-center gap-2">
                                    <Box className="w-4 h-4" />
                                    3D Box Preview
                                </h3>
                                <BoxVisualizer3D
                                    length={selectedPart?.part_length || 0}
                                    width={selectedPart?.part_width || 0}
                                    height={selectedPart?.part_height || 0}
                                    ply={selectedPart?.part_no_ply || 3}
                                    color={selectedPart?.top_shade?.toLowerCase() === "white" ? "white" : "kraft"}
                                    printingColors={selectedPart?.printing_color || 0}
                                    laminationType={selectedPart?.lamination_type || "None"}
                                    jointType={selectedPart?.joint_type || "No Joint"}
                                    showDimensions={true}
                                    showAnnotations={true}
                                    interactive={true}
                                    className="h-80"
                                />

                                {/* Quick Stats */}
                                <div className="mt-6 space-y-2">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Weight per Box</span>
                                        <span className="font-bold text-foreground">{selectedPart?.weight_per_box || 0} kg</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Width Efficiency</span>
                                        <span className={`font-bold ${(selectedPart?.width_efficiency || 0) >= 95 ? "text-green-400" : "text-yellow-400"}`}>
                                            {selectedPart?.width_efficiency || 0}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Bundle Qty</span>
                                        <span className="font-bold text-foreground">{selectedPart?.bundle_qty || 0} pcs</span>
                                    </div>
                                    <div className="h-px bg-border/30 my-3" />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Selling Price</span>
                                        <span className="font-bold text-neural-gold text-lg">₹{selectedPart?.selling_price || 0}</span>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>

                        {/* Form Sections */}
                        <div className="lg:col-span-2">
                            {renderForm("view")}
                        </div>
                    </div>
                </FormModal>
            </div>
        </>
    );
};

export default PartManager;
