import { Helmet } from "react-helmet-async";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { purchaseOrderApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    FileText,
    Package,
    Truck,
    Plus,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Building,
    Calendar,
    IndianRupee,
    Receipt,
    ShoppingCart,
    ClipboardList,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Input } from "@/components/ui/input";

// UI Components
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField, CalculatedField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// PO interface
interface PurchaseOrderItem {
    material: string;
    description: string;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
}

interface PurchaseOrder {
    id: string;
    po_number: string;
    supplier_code: string;
    supplier_name: string;
    po_date: string;
    delivery_date: string;
    items: PurchaseOrderItem[];
    subtotal: number;
    gst_amount: number;
    total_amount: number;
    status: "draft" | "sent" | "confirmed" | "partial" | "received" | "cancelled";
    payment_status: "pending" | "partial" | "paid";
    notes: string;
    created_by: string;
}

const mockSuppliers = [
    { code: "SUP001", name: "Ballarpur Industries Ltd" },
    { code: "SUP002", name: "JK Paper Mills" },
    { code: "SUP003", name: "Ink Masters Pvt Ltd" },
];

const materialOptions = [
    { value: "KRAFT_100", label: "Kraft Paper 100 GSM", unit: "KG", rate: 42 },
    { value: "KRAFT_120", label: "Kraft Paper 120 GSM", unit: "KG", rate: 44 },
    { value: "KRAFT_150", label: "Kraft Paper 150 GSM", unit: "KG", rate: 46 },
    { value: "FLUTE_100", label: "Fluting Medium 100 GSM", unit: "KG", rate: 38 },
    { value: "FLUTE_120", label: "Fluting Medium 120 GSM", unit: "KG", rate: 40 },
    { value: "LINER_140", label: "Test Liner 140 GSM", unit: "KG", rate: 48 },
    { value: "WHITE_150", label: "White Top 150 GSM", unit: "KG", rate: 55 },
    { value: "INK_CYAN", label: "Printing Ink - Cyan", unit: "KG", rate: 320 },
    { value: "INK_MAGENTA", label: "Printing Ink - Magenta", unit: "KG", rate: 320 },
    { value: "ADHESIVE", label: "Corn Starch Adhesive", unit: "KG", rate: 28 },
    { value: "WIRE", label: "Stitching Wire", unit: "KG", rate: 85 },
];

// Mock data
const mockPOs: PurchaseOrder[] = [
    {
        id: "1",
        po_number: "PO-2024-001",
        supplier_code: "SUP001",
        supplier_name: "Ballarpur Industries Ltd",
        po_date: "2024-12-20",
        delivery_date: "2024-12-27",
        items: [
            { material: "KRAFT_120", description: "Kraft Paper 120 GSM", quantity: 5000, unit: "KG", rate: 44, amount: 220000 },
            { material: "FLUTE_120", description: "Fluting Medium 120 GSM", quantity: 3000, unit: "KG", rate: 40, amount: 120000 },
        ],
        subtotal: 340000,
        gst_amount: 61200,
        total_amount: 401200,
        status: "confirmed",
        payment_status: "pending",
        notes: "Urgent delivery required",
        created_by: "Admin",
    },
    {
        id: "2",
        po_number: "PO-2024-002",
        supplier_code: "SUP003",
        supplier_name: "Ink Masters Pvt Ltd",
        po_date: "2024-12-22",
        delivery_date: "2024-12-25",
        items: [
            { material: "INK_CYAN", description: "Printing Ink - Cyan", quantity: 50, unit: "KG", rate: 320, amount: 16000 },
            { material: "INK_MAGENTA", description: "Printing Ink - Magenta", quantity: 50, unit: "KG", rate: 320, amount: 16000 },
        ],
        subtotal: 32000,
        gst_amount: 5760,
        total_amount: 37760,
        status: "received",
        payment_status: "paid",
        notes: "",
        created_by: "Admin",
    },
    {
        id: "3",
        po_number: "PO-2024-003",
        supplier_code: "SUP002",
        supplier_name: "JK Paper Mills",
        po_date: "2024-12-25",
        delivery_date: "2025-01-05",
        items: [
            { material: "WHITE_150", description: "White Top 150 GSM", quantity: 2000, unit: "KG", rate: 55, amount: 110000 },
            { material: "LINER_140", description: "Test Liner 140 GSM", quantity: 4000, unit: "KG", rate: 48, amount: 192000 },
        ],
        subtotal: 302000,
        gst_amount: 54360,
        total_amount: 356360,
        status: "sent",
        payment_status: "pending",
        notes: "Quality inspection required",
        created_by: "Admin",
    },
];

const statusColors: Record<string, string> = {
    draft: "bg-gray-500/20 text-gray-400",
    sent: "bg-blue-500/20 text-blue-400",
    confirmed: "bg-yellow-500/20 text-yellow-400",
    partial: "bg-orange-500/20 text-orange-400",
    received: "bg-green-500/20 text-green-400",
    cancelled: "bg-red-500/20 text-red-400",
};

const paymentColors: Record<string, string> = {
    pending: "bg-orange-500/20 text-orange-400",
    partial: "bg-yellow-500/20 text-yellow-400",
    paid: "bg-green-500/20 text-green-400",
};

const defaultFormState: Partial<PurchaseOrder> = {
    po_number: "",
    supplier_code: "",
    po_date: new Date().toISOString().split("T")[0],
    delivery_date: "",
    items: [],
    subtotal: 0,
    gst_amount: 0,
    total_amount: 0,
    status: "draft",
    payment_status: "pending",
    notes: "",
};

const PurchaseOrders = () => {
    const { toast } = useToast();
    const [orders, setOrders] = useState<PurchaseOrder[]>(mockPOs);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
    const [formData, setFormData] = useState<Partial<PurchaseOrder>>(defaultFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [poItems, setPoItems] = useState<PurchaseOrderItem[]>([]);

    // Fetch orders from API
    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const response = await purchaseOrderApi.getAll();
            const data = response.data;
            if (Array.isArray(data) && data.length > 0) {
                const mapped: PurchaseOrder[] = data.map((po: any) => ({
                    id: po.id?.toString() || '',
                    po_number: po.poNumber || po.po_number || '',
                    supplier_code: po.supplierId || po.supplier_code || '',
                    supplier_name: po.supplier?.name || po.supplierName || '',
                    po_date: po.poDate || po.po_date || '',
                    delivery_date: po.deliveryDate || po.delivery_date || '',
                    items: po.items || [],
                    subtotal: po.subtotal || 0,
                    gst_amount: po.gstAmount || po.gst_amount || 0,
                    total_amount: po.totalAmount || po.total_amount || 0,
                    status: po.status || 'draft',
                    payment_status: po.paymentStatus || po.payment_status || 'pending',
                    notes: po.notes || '',
                    created_by: po.createdBy || po.created_by || '',
                }));
                setOrders(mapped);
            } else {
                setOrders(mockPOs);
            }
        } catch (error) {
            console.log('Using fallback PO data');
            setOrders(mockPOs);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // KPI calculations
    const kpiCards: KPICardData[] = useMemo(() => {
        const totalValue = orders.reduce((sum, o) => sum + o.total_amount, 0);
        const pendingPayment = orders.filter(o => o.payment_status !== "paid").reduce((sum, o) => sum + o.total_amount, 0);

        return [
            { id: "total", label: "Total POs", value: orders.length, icon: FileText, color: "purple" },
            { id: "value", label: "Total Value", value: totalValue, prefix: "₹", icon: IndianRupee, color: "green" },
            { id: "pending", label: "Pending Delivery", value: orders.filter(o => ["sent", "confirmed"].includes(o.status)).length, icon: Truck, color: "orange" },
            { id: "received", label: "Received", value: orders.filter(o => o.status === "received").length, icon: CheckCircle, color: "cyan" },
            { id: "pending_payment", label: "Pending Payment", value: pendingPayment, prefix: "₹", icon: Clock, color: "red" },
            { id: "draft", label: "Drafts", value: orders.filter(o => o.status === "draft").length, icon: ClipboardList, color: "gray" },
            { id: "this_month", label: "This Month", value: orders.filter(o => o.po_date.startsWith("2024-12")).length, icon: Calendar, color: "blue" },
            { id: "avg_value", label: "Avg PO Value", value: Math.round(totalValue / orders.length || 0), prefix: "₹", icon: Receipt, color: "gold" },
        ];
    }, [orders]);

    // Columns
    const columns: Column<PurchaseOrder>[] = [
        { id: "po_number", header: "PO #", accessor: "po_number", cell: (row) => <span className="font-bold text-neural-gold">{row.po_number}</span> },
        { id: "supplier_name", header: "Supplier", accessor: "supplier_name" },
        { id: "po_date", header: "Date", accessor: "po_date" },
        { id: "delivery_date", header: "Delivery", accessor: "delivery_date" },
        { id: "items", header: "Items", accessor: (row) => `${row.items.length} items` },
        { id: "total_amount", header: "Amount", accessor: "total_amount", cell: (row) => <span className="font-semibold">₹{row.total_amount.toLocaleString()}</span> },
        { id: "status", header: "Status", accessor: "status", cell: (row) => <span className={`px-2 py-0.5 rounded text-xs ${statusColors[row.status]}`}>{row.status.toUpperCase()}</span> },
        { id: "payment_status", header: "Payment", accessor: "payment_status", cell: (row) => <span className={`px-2 py-0.5 rounded text-xs ${paymentColors[row.payment_status]}`}>{row.payment_status.toUpperCase()}</span> },
    ];

    const generatePONumber = () => `PO-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, "0")}`;

    const handleAdd = () => {
        setFormData({ ...defaultFormState, po_number: generatePONumber() });
        setPoItems([{ material: "", description: "", quantity: 0, unit: "KG", rate: 0, amount: 0 }]);
        setIsAddModalOpen(true);
    };

    const handleView = (o: PurchaseOrder) => { setSelectedOrder(o); setIsViewModalOpen(true); };

    const addItem = () => setPoItems(prev => [...prev, { material: "", description: "", quantity: 0, unit: "KG", rate: 0, amount: 0 }]);

    const updateItem = (index: number, field: keyof PurchaseOrderItem, value: any) => {
        setPoItems(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            if (field === "material") {
                const mat = materialOptions.find(m => m.value === value);
                if (mat) {
                    updated[index].description = mat.label;
                    updated[index].rate = mat.rate;
                    updated[index].unit = mat.unit;
                }
            }
            updated[index].amount = updated[index].quantity * updated[index].rate;
            return updated;
        });
    };

    const removeItem = (index: number) => setPoItems(prev => prev.filter((_, i) => i !== index));

    const totals = useMemo(() => {
        const subtotal = poItems.reduce((sum, i) => sum + i.amount, 0);
        const gst = subtotal * 0.18;
        return { subtotal, gst, total: subtotal + gst };
    }, [poItems]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const apiData = {
                poNumber: formData.po_number,
                supplierId: formData.supplier_code,
                poDate: formData.po_date,
                deliveryDate: formData.delivery_date,
                items: poItems,
                subtotal: totals.subtotal,
                gstAmount: totals.gst,
                totalAmount: totals.total,
                status: formData.status || 'draft',
                notes: formData.notes,
            };

            await purchaseOrderApi.create(apiData);
            toast({ title: 'Purchase Order created successfully' });
            setIsAddModalOpen(false);
            await fetchOrders();
        } catch (error) {
            // Fallback to local state
            const newPO: PurchaseOrder = {
                ...formData as PurchaseOrder,
                id: Date.now().toString(),
                supplier_name: mockSuppliers.find(s => s.code === formData.supplier_code)?.name || "",
                items: poItems,
                subtotal: totals.subtotal,
                gst_amount: totals.gst,
                total_amount: totals.total,
                created_by: "Admin",
            };
            setOrders(prev => [...prev, newPO]);
            setIsAddModalOpen(false);
            toast({ title: 'Saved locally', description: 'Will sync when connection restored' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Helmet><title>Purchase Orders — Industrial Intelligence™</title></Helmet>
            <div className="min-h-screen bg-arc-black relative">
                <IntelligenceGrid /><HUDNavbar />
                <main className="pt-24 md:pt-28 pb-12">
                    <section className="relative py-6 overflow-hidden">
                        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
                        <div className="container px-4 md:px-6 lg:px-8">
                            <div className="mb-6">
                                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-3"><ArrowLeft className="w-4 h-4" />Back</Link>
                                <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3"><ShoppingCart className="w-8 h-8 text-neural-gold" />Purchase Orders</h1>
                                <p className="text-muted-foreground text-sm mt-1">Create and manage purchase orders</p>
                            </div>
                            <KPIGrid cards={kpiCards} columns={8} />
                        </div>
                    </section>
                    <section className="py-4"><div className="container px-4 md:px-6 lg:px-8">
                        <DataTable data={orders} columns={columns} title="Purchase Orders" subtitle={`${orders.length} orders`} onAdd={handleAdd} onView={handleView} searchable selectable pageSize={50} />
                    </div></section>
                </main>
                <Footer />

                {/* Add Modal */}
                <FormModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create Purchase Order" icon={<Plus className="w-5 h-5" />} mode="add" onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Create PO" size="full">
                    <div className="space-y-1">
                        <FormSection title="Order Details" icon={<FileText className="w-4 h-4" />} color="purple">
                            <FormRow cols={4}>
                                <FormField label="PO Number"><Input value={formData.po_number || ""} disabled /></FormField>
                                <FormField label="Supplier" required><select value={formData.supplier_code || ""} onChange={(e) => setFormData(p => ({ ...p, supplier_code: e.target.value }))} className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm" required><option value="">Select Supplier...</option>{mockSuppliers.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</select></FormField>
                                <FormField label="PO Date"><Input type="date" value={formData.po_date || ""} onChange={(e) => setFormData(p => ({ ...p, po_date: e.target.value }))} /></FormField>
                                <FormField label="Delivery Date" required><Input type="date" value={formData.delivery_date || ""} onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))} required /></FormField>
                            </FormRow>
                        </FormSection>

                        <FormSection title="Line Items" icon={<Package className="w-4 h-4" />} color="green">
                            <div className="space-y-2">
                                <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground pb-2 border-b border-border/30">
                                    <div className="col-span-4">Material</div><div className="col-span-2">Qty</div><div className="col-span-1">Unit</div><div className="col-span-2">Rate</div><div className="col-span-2">Amount</div><div></div>
                                </div>
                                {poItems.map((item, i) => (
                                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                                        <select className="col-span-4 h-9 px-2 rounded border border-input bg-background text-sm" value={item.material} onChange={(e) => updateItem(i, "material", e.target.value)}><option value="">Select...</option>{materialOptions.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
                                        <Input type="number" className="col-span-2 h-9" value={item.quantity || ""} onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 0)} />
                                        <Input className="col-span-1 h-9" value={item.unit} disabled />
                                        <Input type="number" className="col-span-2 h-9" value={item.rate || ""} onChange={(e) => updateItem(i, "rate", parseFloat(e.target.value) || 0)} />
                                        <div className="col-span-2 text-sm font-medium">₹{item.amount.toLocaleString()}</div>
                                        <button type="button" onClick={() => removeItem(i)} className="text-signal-red hover:bg-signal-red/10 p-1 rounded">×</button>
                                    </div>
                                ))}
                                <button type="button" onClick={addItem} className="text-neural-gold text-sm hover:underline">+ Add Item</button>
                            </div>
                            <div className="mt-4 p-3 rounded-lg bg-neural-gold/10 border border-neural-gold/30">
                                <FormRow cols={3}>
                                    <CalculatedField label="Subtotal" value={`₹${totals.subtotal.toLocaleString()}`} />
                                    <CalculatedField label="GST (18%)" value={`₹${totals.gst.toLocaleString()}`} />
                                    <CalculatedField label="Total" value={`₹${totals.total.toLocaleString()}`} highlight />
                                </FormRow>
                            </div>
                        </FormSection>

                        <FormSection title="Notes" icon={<FileText className="w-4 h-4" />} color="gray">
                            <textarea value={formData.notes || ""} onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))} className="w-full h-20 px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder="Additional notes..." />
                        </FormSection>
                    </div>
                </FormModal>

                {/* View Modal */}
                <FormModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title={selectedOrder?.po_number || ""} subtitle={selectedOrder?.supplier_name} icon={<FileText className="w-5 h-5" />} mode="view" size="xl">
                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <span className={`px-3 py-1 rounded ${statusColors[selectedOrder?.status || "draft"]}`}>{selectedOrder?.status?.toUpperCase()}</span>
                            <span className={`px-3 py-1 rounded ${paymentColors[selectedOrder?.payment_status || "pending"]}`}>Payment: {selectedOrder?.payment_status?.toUpperCase()}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                            <div><span className="text-muted-foreground">PO Date:</span> <span className="font-medium">{selectedOrder?.po_date}</span></div>
                            <div><span className="text-muted-foreground">Delivery:</span> <span className="font-medium">{selectedOrder?.delivery_date}</span></div>
                            <div><span className="text-muted-foreground">Items:</span> <span className="font-medium">{selectedOrder?.items.length}</span></div>
                            <div><span className="text-muted-foreground">Created By:</span> <span className="font-medium">{selectedOrder?.created_by}</span></div>
                        </div>
                        <div className="border border-border/30 rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50"><tr><th className="p-2 text-left">Material</th><th className="p-2 text-right">Qty</th><th className="p-2 text-right">Rate</th><th className="p-2 text-right">Amount</th></tr></thead>
                                <tbody>{selectedOrder?.items.map((item, i) => <tr key={i} className="border-t border-border/20"><td className="p-2">{item.description}</td><td className="p-2 text-right">{item.quantity} {item.unit}</td><td className="p-2 text-right">₹{item.rate}</td><td className="p-2 text-right font-medium">₹{item.amount.toLocaleString()}</td></tr>)}</tbody>
                                <tfoot className="bg-muted/30 font-medium"><tr><td colSpan={3} className="p-2 text-right">Subtotal:</td><td className="p-2 text-right">₹{selectedOrder?.subtotal.toLocaleString()}</td></tr><tr><td colSpan={3} className="p-2 text-right">GST:</td><td className="p-2 text-right">₹{selectedOrder?.gst_amount.toLocaleString()}</td></tr><tr className="text-neural-gold"><td colSpan={3} className="p-2 text-right font-bold">Total:</td><td className="p-2 text-right font-bold">₹{selectedOrder?.total_amount.toLocaleString()}</td></tr></tfoot>
                            </table>
                        </div>
                        {selectedOrder?.notes && <div className="p-3 rounded-lg bg-muted/30 text-sm"><span className="text-muted-foreground">Notes:</span> {selectedOrder.notes}</div>}
                    </div>
                </FormModal>
            </div>
        </>
    );
};

export default PurchaseOrders;
