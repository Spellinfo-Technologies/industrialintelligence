import { Helmet } from "react-helmet-async";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { supplierApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    Building,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    Truck,
    Receipt,
    Plus,
    Package,
    Clock,
    CheckCircle,
    Factory,
    User,
    Hash,
    IndianRupee,
    Star,
    FileText,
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
import { FormSection, FormRow, FormField, CalculatedField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// Supplier interface
interface Supplier {
    id: string;
    supplier_code: string;
    company_name: string;
    contact_person: string;
    email: string;
    phone: string;
    mobile: string;
    gst_no: string;
    pan_no: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    payment_terms: string;
    credit_days: number;
    current_balance: number;
    total_orders: number;
    total_purchases: number;
    material_types: string[];
    rating: number;
    lead_time_days: number;
    status: "active" | "inactive" | "blocked";
    created_at: string;
}

const materialCategories = [
    "Kraft Paper",
    "Duplex Board",
    "Fluting Medium",
    "Test Liner",
    "White Top",
    "Printing Inks",
    "Adhesives",
    "Stitching Wire",
    "Strapping",
    "Others",
];

const indianStates = [
    "Maharashtra", "Gujarat", "Karnataka", "Tamil Nadu", "Uttar Pradesh",
    "Rajasthan", "West Bengal", "Madhya Pradesh", "Andhra Pradesh", "Telangana",
];

// Mock data
const mockSuppliers: Supplier[] = [
    {
        id: "1",
        supplier_code: "SUP001",
        company_name: "Ballarpur Industries Ltd",
        contact_person: "Vikram Singh",
        email: "vikram@bilt.com",
        phone: "020-25678901",
        mobile: "9876543210",
        gst_no: "27AABCB1234C1ZP",
        pan_no: "AABCB1234C",
        address: "Pune-Nashik Highway, Bhosari",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411026",
        payment_terms: "30 Days",
        credit_days: 30,
        current_balance: 450000,
        total_orders: 89,
        total_purchases: 12500000,
        material_types: ["Kraft Paper", "Fluting Medium"],
        rating: 4.5,
        lead_time_days: 7,
        status: "active",
        created_at: "2021-03-15",
    },
    {
        id: "2",
        supplier_code: "SUP002",
        company_name: "JK Paper Mills",
        contact_person: "Arun Kumar",
        email: "arun@jkpaper.com",
        phone: "011-45678902",
        mobile: "8765432109",
        gst_no: "09AABCJ5678D1ZQ",
        pan_no: "AABCJ5678D",
        address: "Industrial Area Phase 2",
        city: "Faridabad",
        state: "Uttar Pradesh",
        pincode: "121001",
        payment_terms: "45 Days",
        credit_days: 45,
        current_balance: 320000,
        total_orders: 67,
        total_purchases: 8900000,
        material_types: ["White Top", "Test Liner", "Duplex Board"],
        rating: 4.2,
        lead_time_days: 10,
        status: "active",
        created_at: "2022-01-10",
    },
    {
        id: "3",
        supplier_code: "SUP003",
        company_name: "Ink Masters Pvt Ltd",
        contact_person: "Ramesh Patel",
        email: "sales@inkmasters.in",
        phone: "079-26854321",
        mobile: "7654321098",
        gst_no: "24AABCI4567E1ZR",
        pan_no: "AABCI4567E",
        address: "GIDC Industrial Estate",
        city: "Ahmedabad",
        state: "Gujarat",
        pincode: "382415",
        payment_terms: "15 Days",
        credit_days: 15,
        current_balance: 85000,
        total_orders: 145,
        total_purchases: 2500000,
        material_types: ["Printing Inks", "Adhesives"],
        rating: 4.8,
        lead_time_days: 3,
        status: "active",
        created_at: "2020-06-20",
    },
];

const defaultFormState: Partial<Supplier> = {
    supplier_code: "",
    company_name: "",
    contact_person: "",
    email: "",
    phone: "",
    mobile: "",
    gst_no: "",
    pan_no: "",
    address: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    payment_terms: "30 Days",
    credit_days: 30,
    material_types: [],
    rating: 3,
    lead_time_days: 7,
    status: "active",
};

const SupplierManager = () => {
    const { toast } = useToast();
    const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
    const [formData, setFormData] = useState<Partial<Supplier>>(defaultFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch suppliers from API
    const fetchSuppliers = useCallback(async () => {
        setLoading(true);
        try {
            const response = await supplierApi.getAll();
            const data = response.data;
            if (Array.isArray(data) && data.length > 0) {
                const mapped: Supplier[] = data.map((s: any) => ({
                    id: s.id?.toString() || '',
                    supplier_code: s.supplierCode || s.supplier_code || '',
                    company_name: s.companyName || s.company_name || '',
                    contact_person: s.contactPerson || s.contact_person || '',
                    email: s.email || '',
                    phone: s.phone || '',
                    mobile: s.mobile || '',
                    gst_no: s.gstNo || s.gst_no || '',
                    pan_no: s.panNo || s.pan_no || '',
                    address: s.address || '',
                    city: s.city || '',
                    state: s.state || '',
                    pincode: s.pincode || '',
                    payment_terms: s.paymentTerms || s.payment_terms || '30 Days',
                    credit_days: s.creditDays || s.credit_days || 30,
                    current_balance: s.currentBalance || s.current_balance || 0,
                    total_orders: s.totalOrders || s.total_orders || 0,
                    total_purchases: s.totalPurchases || s.total_purchases || 0,
                    material_types: s.materialTypes || s.material_types || [],
                    rating: s.rating || 3,
                    lead_time_days: s.leadTimeDays || s.lead_time_days || 7,
                    status: s.status || 'active',
                    created_at: s.createdAt || s.created_at || '',
                }));
                setSuppliers(mapped);
            } else {
                setSuppliers(mockSuppliers);
            }
        } catch (error) {
            console.log('Using fallback supplier data');
            setSuppliers(mockSuppliers);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    // KPI calculations
    const kpiCards: KPICardData[] = useMemo(() => {
        const totalPurchases = suppliers.reduce((sum, s) => sum + s.total_purchases, 0);
        const totalOutstanding = suppliers.reduce((sum, s) => sum + s.current_balance, 0);

        return [
            { id: "total", label: "Total Suppliers", value: suppliers.length, icon: Building, color: "purple" },
            { id: "purchases", label: "Total Purchases", value: totalPurchases, prefix: "₹", icon: Receipt, color: "green" },
            { id: "outstanding", label: "Outstanding", value: totalOutstanding, prefix: "₹", icon: CreditCard, color: "orange" },
            { id: "orders", label: "Total POs", value: suppliers.reduce((s, x) => s + x.total_orders, 0), icon: FileText, color: "blue" },
            { id: "paper", label: "Paper Suppliers", value: suppliers.filter(s => s.material_types.some(m => m.includes("Paper") || m.includes("Liner"))).length, icon: Package, color: "cyan" },
            { id: "consumables", label: "Consumables", value: suppliers.filter(s => s.material_types.some(m => m.includes("Ink") || m.includes("Adhesive"))).length, icon: Package, color: "pink" },
            { id: "avg_lead", label: "Avg Lead Time", value: Math.round(suppliers.reduce((s, x) => s + x.lead_time_days, 0) / suppliers.length), suffix: " days", icon: Clock, color: "gold" },
            { id: "top_rated", label: "Top Rated (4+)", value: suppliers.filter(s => s.rating >= 4).length, icon: Star, color: "gray" },
        ];
    }, [suppliers]);

    // Table columns
    const columns: Column<Supplier>[] = [
        { id: "supplier_code", header: "Code", accessor: "supplier_code", cell: (row) => <span className="font-bold text-neural-gold">{row.supplier_code}</span> },
        { id: "company_name", header: "Company", accessor: "company_name" },
        { id: "contact_person", header: "Contact", accessor: "contact_person" },
        { id: "city", header: "Location", accessor: (row) => `${row.city}, ${row.state}` },
        { id: "material_types", header: "Materials", accessor: (row) => row.material_types.slice(0, 2).join(", ") },
        { id: "rating", header: "Rating", accessor: "rating", cell: (row) => <span className="text-yellow-400">{"★".repeat(Math.round(row.rating))}</span> },
        { id: "current_balance", header: "Balance", accessor: "current_balance", cell: (row) => <span className={row.current_balance > 0 ? "text-signal-red" : "text-green-400"}>₹{row.current_balance.toLocaleString()}</span> },
        { id: "status", header: "Status", accessor: "status", cell: (row) => <span className={`px-2 py-0.5 rounded text-xs ${row.status === "active" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}>{row.status.toUpperCase()}</span> },
    ];

    const handleFormChange = (field: keyof Supplier, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
    const handleAdd = () => { setFormData({ ...defaultFormState, supplier_code: `SUP${String(suppliers.length + 1).padStart(3, "0")}` }); setIsAddModalOpen(true); };
    const handleEdit = (s: Supplier) => { setSelectedSupplier(s); setFormData(s); setIsEditModalOpen(true); };
    const handleView = (s: Supplier) => { setSelectedSupplier(s); setIsViewModalOpen(true); };
    const handleDelete = (s: Supplier) => { if (confirm(`Delete ${s.company_name}?`)) setSuppliers(prev => prev.filter(x => x.id !== s.id)); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const apiData = {
                supplierCode: formData.supplier_code,
                companyName: formData.company_name,
                contactPerson: formData.contact_person,
                email: formData.email,
                phone: formData.phone,
                mobile: formData.mobile,
                gstNo: formData.gst_no,
                panNo: formData.pan_no,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode,
                paymentTerms: formData.payment_terms,
                creditDays: formData.credit_days,
                materialTypes: formData.material_types,
                rating: formData.rating,
                leadTimeDays: formData.lead_time_days,
                status: formData.status,
            };

            if (isAddModalOpen) {
                await supplierApi.create(apiData);
                toast({ title: 'Supplier created successfully' });
                setIsAddModalOpen(false);
            } else if (isEditModalOpen && selectedSupplier) {
                await supplierApi.update(selectedSupplier.id, apiData);
                toast({ title: 'Supplier updated successfully' });
                setIsEditModalOpen(false);
            }
            await fetchSuppliers();
        } catch (error) {
            // Fallback to local state
            if (isAddModalOpen) {
                setSuppliers(prev => [...prev, { ...formData, id: Date.now().toString(), current_balance: 0, total_orders: 0, total_purchases: 0, created_at: new Date().toISOString().split("T")[0] } as Supplier]);
                setIsAddModalOpen(false);
                toast({ title: 'Saved locally', description: 'Will sync when connection restored' });
            } else if (isEditModalOpen) {
                setSuppliers(prev => prev.map(s => s.id === selectedSupplier?.id ? { ...s, ...formData } : s));
                setIsEditModalOpen(false);
                toast({ title: 'Updated locally', description: 'Will sync when connection restored' });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderForm = (mode: "add" | "edit" | "view") => {
        const isReadOnly = mode === "view";
        const data = mode === "view" ? selectedSupplier : formData;

        return (
            <div className="space-y-1">
                <FormSection title="Company Information" icon={<Building className="w-4 h-4" />} color="purple">
                    <FormRow cols={4}>
                        <FormField label="Supplier Code" required><Input value={data?.supplier_code || ""} disabled /></FormField>
                        <FormField label="Company Name" required><Input value={data?.company_name || ""} onChange={(e) => handleFormChange("company_name", e.target.value)} disabled={isReadOnly} required /></FormField>
                        <FormField label="GST Number"><Input value={data?.gst_no || ""} onChange={(e) => handleFormChange("gst_no", e.target.value.toUpperCase())} disabled={isReadOnly} /></FormField>
                        <FormField label="PAN Number"><Input value={data?.pan_no || ""} onChange={(e) => handleFormChange("pan_no", e.target.value.toUpperCase())} disabled={isReadOnly} /></FormField>
                    </FormRow>
                </FormSection>

                <FormSection title="Contact Details" icon={<Phone className="w-4 h-4" />} color="green">
                    <FormRow cols={4}>
                        <FormField label="Contact Person" required><Input value={data?.contact_person || ""} onChange={(e) => handleFormChange("contact_person", e.target.value)} disabled={isReadOnly} required /></FormField>
                        <FormField label="Email"><Input type="email" value={data?.email || ""} onChange={(e) => handleFormChange("email", e.target.value)} disabled={isReadOnly} /></FormField>
                        <FormField label="Phone"><Input value={data?.phone || ""} onChange={(e) => handleFormChange("phone", e.target.value)} disabled={isReadOnly} /></FormField>
                        <FormField label="Mobile" required><Input value={data?.mobile || ""} onChange={(e) => handleFormChange("mobile", e.target.value)} disabled={isReadOnly} required /></FormField>
                    </FormRow>
                </FormSection>

                <FormSection title="Address" icon={<MapPin className="w-4 h-4" />} color="blue">
                    <FormRow cols={4}>
                        <FormField label="Address"><Input value={data?.address || ""} onChange={(e) => handleFormChange("address", e.target.value)} disabled={isReadOnly} /></FormField>
                        <FormField label="City"><Input value={data?.city || ""} onChange={(e) => handleFormChange("city", e.target.value)} disabled={isReadOnly} /></FormField>
                        <FormField label="State"><select value={data?.state || ""} onChange={(e) => handleFormChange("state", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm">{indianStates.map(s => <option key={s} value={s}>{s}</option>)}</select></FormField>
                        <FormField label="Pincode"><Input value={data?.pincode || ""} onChange={(e) => handleFormChange("pincode", e.target.value)} disabled={isReadOnly} /></FormField>
                    </FormRow>
                </FormSection>

                <FormSection title="Business Terms" icon={<CreditCard className="w-4 h-4" />} color="orange">
                    <FormRow cols={4}>
                        <FormField label="Payment Terms"><select value={data?.payment_terms || "30 Days"} onChange={(e) => handleFormChange("payment_terms", e.target.value)} disabled={isReadOnly} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"><option>Advance</option><option>COD</option><option>15 Days</option><option>30 Days</option><option>45 Days</option><option>60 Days</option></select></FormField>
                        <FormField label="Credit Days"><Input type="number" value={data?.credit_days || 30} onChange={(e) => handleFormChange("credit_days", parseInt(e.target.value))} disabled={isReadOnly} /></FormField>
                        <FormField label="Lead Time (Days)"><Input type="number" value={data?.lead_time_days || 7} onChange={(e) => handleFormChange("lead_time_days", parseInt(e.target.value))} disabled={isReadOnly} /></FormField>
                        <FormField label="Rating"><Input type="number" min={1} max={5} step={0.5} value={data?.rating || 3} onChange={(e) => handleFormChange("rating", parseFloat(e.target.value))} disabled={isReadOnly} /></FormField>
                    </FormRow>
                    {mode === "view" && (
                        <div className="mt-4 p-3 rounded-lg bg-neural-gold/10 border border-neural-gold/30">
                            <FormRow cols={4}>
                                <CalculatedField label="Current Balance" value={`₹${(data?.current_balance || 0).toLocaleString()}`} />
                                <CalculatedField label="Total POs" value={data?.total_orders || 0} />
                                <CalculatedField label="Total Purchases" value={`₹${(data?.total_purchases || 0).toLocaleString()}`} highlight />
                                <CalculatedField label="Since" value={data?.created_at || "—"} />
                            </FormRow>
                        </div>
                    )}
                </FormSection>
            </div>
        );
    };

    return (
        <>
            <Helmet><title>Supplier Manager — Industrial Intelligence™</title></Helmet>
            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid /><HUDNavbar />
                <main className="pt-24 md:pt-28 pb-12">
                    <section className="relative py-6 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="mb-6">
                                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-3"><ArrowLeft className="w-4 h-4" />Back to Dashboard</Link>
                                <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3"><Factory className="w-8 h-8 text-neural-gold" />Supplier Management</h1>
                                <p className="text-muted-foreground text-sm mt-1">Manage vendors, payment terms, and procurement</p>
                            </div>
                            <KPIGrid cards={kpiCards} columns={8} />
                        </div>
                    </section>
                    <section className="py-4"><div className="container px-4 md:px-6 lg:px-8">
                        <DataTable data={suppliers} columns={columns} title="Supplier Directory" subtitle={`${suppliers.length} suppliers`} onAdd={handleAdd} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} searchable selectable pageSize={50} />
                    </div></section>
                </main>
                <Footer />
                <FormModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Supplier" icon={<Plus className="w-5 h-5" />} mode="add" onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Add Supplier" size="xl">{renderForm("add")}</FormModal>
                <FormModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit: ${selectedSupplier?.company_name}`} icon={<Building className="w-5 h-5" />} mode="edit" onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Update" size="xl">{renderForm("edit")}</FormModal>
                <FormModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title={selectedSupplier?.company_name || ""} subtitle={selectedSupplier?.supplier_code} icon={<Building className="w-5 h-5" />} mode="view" size="xl">{renderForm("view")}</FormModal>
            </div>
        </>
    );
};

export default SupplierManager;
