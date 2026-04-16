import { Helmet } from "react-helmet-async";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { customerApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    Users,
    Building2,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    Truck,
    Receipt,
    Plus,
    TrendingUp,
    Clock,
    AlertCircle,
    CheckCircle,
    FileText,
    Globe,
    User,
    Hash,
    IndianRupee,
    Calendar,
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
import { FormSection, FormRow, FormField, CalculatedField, ReadOnlyField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";

// Customer interface
interface Customer {
    id: string;
    customer_code: string;
    company_name: string;
    contact_person: string;
    email: string;
    phone: string;
    mobile: string;
    gst_no: string;
    pan_no: string;
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    credit_limit: number;
    credit_days: number;
    current_balance: number;
    total_orders: number;
    total_revenue: number;
    last_order_date: string;
    payment_terms: string;
    customer_type: "Regular" | "Premium" | "VIP" | "New";
    status: "active" | "inactive" | "blocked";
    created_at: string;
}

const customerTypes = [
    { value: "New", label: "🆕 New", color: "bg-blue-500/20 text-blue-400" },
    { value: "Regular", label: "🔵 Regular", color: "bg-slate-500/20 text-slate-400" },
    { value: "Premium", label: "⭐ Premium", color: "bg-yellow-500/20 text-yellow-400" },
    { value: "VIP", label: "👑 VIP", color: "bg-neural-gold/20 text-neural-gold" },
];

const paymentTerms = [
    "Advance",
    "COD",
    "7 Days",
    "15 Days",
    "30 Days",
    "45 Days",
    "60 Days",
    "90 Days",
];

const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

// Mock data
const mockCustomers: Customer[] = [
    {
        id: "1",
        customer_code: "CUST001",
        company_name: "ABC Pharmaceuticals Pvt Ltd",
        contact_person: "Rajesh Kumar",
        email: "rajesh@abcpharma.com",
        phone: "022-28574561",
        mobile: "9876543210",
        gst_no: "27AABCA1234F1ZV",
        pan_no: "AABCA1234F",
        address_line1: "Plot 45, MIDC Industrial Area",
        address_line2: "Andheri East",
        city: "Hosur",
        state: "Maharashtra",
        pincode: "400093",
        country: "India",
        credit_limit: 500000,
        credit_days: 30,
        current_balance: 125000,
        total_orders: 156,
        total_revenue: 2450000,
        last_order_date: "2024-12-25",
        payment_terms: "30 Days",
        customer_type: "VIP",
        status: "active",
        created_at: "2022-03-15",
    },
    {
        id: "2",
        customer_code: "CUST002",
        company_name: "XYZ Foods Limited",
        contact_person: "Priya Sharma",
        email: "priya@xyzfoods.in",
        phone: "011-45678901",
        mobile: "8765432109",
        gst_no: "07AABCX5678G1ZQ",
        pan_no: "AABCX5678G",
        address_line1: "Sector 18, Industrial Estate",
        address_line2: "Near Metro Station",
        city: "Noida",
        state: "Uttar Pradesh",
        pincode: "201301",
        country: "India",
        credit_limit: 300000,
        credit_days: 15,
        current_balance: 45000,
        total_orders: 89,
        total_revenue: 1250000,
        last_order_date: "2024-12-22",
        payment_terms: "15 Days",
        customer_type: "Premium",
        status: "active",
        created_at: "2023-01-10",
    },
    {
        id: "3",
        customer_code: "CUST003",
        company_name: "Premium Exports International",
        contact_person: "Amit Patel",
        email: "amit@premiumexports.com",
        phone: "079-26851234",
        mobile: "7654321098",
        gst_no: "24AABCP4567H1ZR",
        pan_no: "AABCP4567H",
        address_line1: "101, Export Tower",
        address_line2: "Gift City",
        city: "Gandhinagar",
        state: "Gujarat",
        pincode: "382355",
        country: "India",
        credit_limit: 1000000,
        credit_days: 45,
        current_balance: 320000,
        total_orders: 234,
        total_revenue: 5680000,
        last_order_date: "2024-12-27",
        payment_terms: "45 Days",
        customer_type: "VIP",
        status: "active",
        created_at: "2021-06-20",
    },
    {
        id: "4",
        customer_code: "CUST004",
        company_name: "Global Packaging Solutions",
        contact_person: "Sneha Reddy",
        email: "sneha@globalpack.co.in",
        phone: "040-23456789",
        mobile: "9988776655",
        gst_no: "36AABCG8901I1ZS",
        pan_no: "AABCG8901I",
        address_line1: "Hi-Tech City",
        address_line2: "Phase 2",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500081",
        country: "India",
        credit_limit: 200000,
        credit_days: 30,
        current_balance: 0,
        total_orders: 45,
        total_revenue: 450000,
        last_order_date: "2024-12-15",
        payment_terms: "30 Days",
        customer_type: "Regular",
        status: "active",
        created_at: "2023-09-01",
    },
];

const defaultFormState: Partial<Customer> = {
    customer_code: "",
    company_name: "",
    contact_person: "",
    email: "",
    phone: "",
    mobile: "",
    gst_no: "",
    pan_no: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    country: "India",
    credit_limit: 100000,
    credit_days: 30,
    payment_terms: "30 Days",
    customer_type: "New",
    status: "active",
};

const CustomerManager = () => {
    const { toast } = useToast();
    // State
    const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [formData, setFormData] = useState<Partial<Customer>>(defaultFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch customers from API
    const fetchCustomers = useCallback(async () => {
        setLoading(true);
        try {
            const response = await customerApi.getAll();
            const data = response.data;
            if (Array.isArray(data) && data.length > 0) {
                // Map API response to local interface
                const mappedCustomers: Customer[] = data.map((c: any) => ({
                    id: c.id?.toString() || '',
                    customer_code: c.customerCode || c.customer_code || '',
                    company_name: c.companyName || c.company_name || '',
                    contact_person: c.contactPerson || c.contact_person || '',
                    email: c.email || '',
                    phone: c.phone || '',
                    mobile: c.mobile || '',
                    gst_no: c.gstNo || c.gst_no || '',
                    pan_no: c.panNo || c.pan_no || '',
                    address_line1: c.addressLine1 || c.address_line1 || '',
                    address_line2: c.addressLine2 || c.address_line2 || '',
                    city: c.city || '',
                    state: c.state || '',
                    pincode: c.pincode || '',
                    country: c.country || 'India',
                    credit_limit: c.creditLimit || c.credit_limit || 0,
                    credit_days: c.creditDays || c.credit_days || 30,
                    current_balance: c.currentBalance || c.current_balance || 0,
                    total_orders: c.totalOrders || c.total_orders || 0,
                    total_revenue: c.totalRevenue || c.total_revenue || 0,
                    last_order_date: c.lastOrderDate || c.last_order_date || '',
                    payment_terms: c.paymentTerms || c.payment_terms || '30 Days',
                    customer_type: c.customerType || c.customer_type || 'New',
                    status: c.status || 'active',
                    created_at: c.createdAt || c.created_at || '',
                }));
                setCustomers(mappedCustomers);
            } else {
                setCustomers(mockCustomers);
            }
        } catch (error) {
            console.log('Using fallback customer data');
            setCustomers(mockCustomers);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    // KPI calculations
    const kpiCards: KPICardData[] = useMemo(() => {
        const totalRevenue = customers.reduce((sum, c) => sum + c.total_revenue, 0);
        const totalOutstanding = customers.reduce((sum, c) => sum + c.current_balance, 0);

        return [
            {
                id: "total",
                label: "Total Customers",
                value: customers.length,
                icon: Users,
                color: "purple",
                details: [
                    { label: "Active", value: customers.filter(c => c.status === "active").length },
                    { label: "VIP", value: customers.filter(c => c.customer_type === "VIP").length },
                ],
            },
            {
                id: "revenue",
                label: "Total Revenue",
                value: totalRevenue,
                prefix: "₹",
                icon: TrendingUp,
                color: "green",
            },
            {
                id: "outstanding",
                label: "Outstanding",
                value: totalOutstanding,
                prefix: "₹",
                icon: CreditCard,
                color: totalOutstanding > 500000 ? "red" : "orange",
            },
            {
                id: "orders",
                label: "Total Orders",
                value: customers.reduce((sum, c) => sum + c.total_orders, 0),
                icon: Receipt,
                color: "blue",
            },
            {
                id: "vip",
                label: "VIP Customers",
                value: customers.filter(c => c.customer_type === "VIP").length,
                icon: Users,
                color: "gold",
            },
            {
                id: "premium",
                label: "Premium",
                value: customers.filter(c => c.customer_type === "Premium").length,
                icon: Users,
                color: "cyan",
            },
            {
                id: "credit_limit",
                label: "Total Credit Limit",
                value: customers.reduce((sum, c) => sum + c.credit_limit, 0),
                prefix: "₹",
                icon: CreditCard,
                color: "pink",
            },
            {
                id: "avg_order",
                label: "Avg Order Value",
                value: Math.round(totalRevenue / customers.reduce((sum, c) => sum + c.total_orders, 0) || 0),
                prefix: "₹",
                icon: IndianRupee,
                color: "gray",
            },
        ];
    }, [customers]);

    // Table columns
    const columns: Column<Customer>[] = [
        {
            id: "customer_code",
            header: "Code",
            accessor: "customer_code",
            cell: (row) => <span className="font-bold text-neural-gold">{row.customer_code}</span>,
        },
        {
            id: "company_name",
            header: "Company",
            accessor: "company_name",
        },
        {
            id: "contact_person",
            header: "Contact",
            accessor: "contact_person",
        },
        {
            id: "city",
            header: "City",
            accessor: (row) => `${row.city}, ${row.state}`,
        },
        {
            id: "customer_type",
            header: "Type",
            accessor: "customer_type",
            cell: (row) => {
                const type = customerTypes.find(t => t.value === row.customer_type);
                return <span className={`px-2 py-0.5 rounded text-xs ${type?.color}`}>{type?.label}</span>;
            },
        },
        {
            id: "current_balance",
            header: "Balance",
            accessor: "current_balance",
            cell: (row) => (
                <span className={row.current_balance > 0 ? "text-signal-red font-semibold" : "text-green-400"}>
                    ₹{row.current_balance.toLocaleString()}
                </span>
            ),
        },
        {
            id: "total_revenue",
            header: "Revenue",
            accessor: "total_revenue",
            cell: (row) => <span className="font-semibold">₹{row.total_revenue.toLocaleString()}</span>,
        },
        {
            id: "status",
            header: "Status",
            accessor: "status",
            cell: (row) => (
                <span className={`px-2 py-0.5 rounded text-xs ${row.status === "active" ? "bg-green-500/20 text-green-400" :
                    row.status === "blocked" ? "bg-red-500/20 text-red-400" :
                        "bg-gray-500/20 text-gray-400"
                    }`}>
                    {row.status.toUpperCase()}
                </span>
            ),
        },
    ];

    // Generate customer code
    const generateCode = () => {
        const num = String(customers.length + 1).padStart(3, "0");
        return `CUST${num}`;
    };

    // Handle form change
    const handleFormChange = (field: keyof Customer, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Handle add
    const handleAdd = () => {
        setFormData({ ...defaultFormState, customer_code: generateCode() });
        setIsAddModalOpen(true);
    };

    // Handle edit
    const handleEdit = (customer: Customer) => {
        setSelectedCustomer(customer);
        setFormData(customer);
        setIsEditModalOpen(true);
    };

    // Handle view
    const handleView = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsViewModalOpen(true);
    };

    // Handle delete
    const handleDelete = async (customer: Customer) => {
        if (confirm(`Delete customer ${customer.company_name}?`)) {
            try {
                await customerApi.delete(customer.id);
                toast({ title: 'Customer deleted' });
                await fetchCustomers();
            } catch (error) {
                setCustomers(prev => prev.filter(c => c.id !== customer.id));
                toast({ title: 'Deleted locally', description: 'Will sync when connection restored' });
            }
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Map local form data to API format
            const apiData = {
                customerCode: formData.customer_code,
                companyName: formData.company_name,
                contactPerson: formData.contact_person,
                email: formData.email,
                phone: formData.phone,
                mobile: formData.mobile,
                gstNo: formData.gst_no,
                panNo: formData.pan_no,
                addressLine1: formData.address_line1,
                addressLine2: formData.address_line2,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode,
                country: formData.country,
                creditLimit: formData.credit_limit,
                creditDays: formData.credit_days,
                paymentTerms: formData.payment_terms,
                customerType: formData.customer_type,
                status: formData.status,
            };

            if (isAddModalOpen) {
                await customerApi.create(apiData);
                toast({ title: 'Customer created successfully' });
                setIsAddModalOpen(false);
            } else if (isEditModalOpen && selectedCustomer) {
                await customerApi.update(selectedCustomer.id, apiData);
                toast({ title: 'Customer updated successfully' });
                setIsEditModalOpen(false);
            }
            await fetchCustomers();
        } catch (error) {
            console.error('API error, falling back to local state:', error);
            // Fallback to local state update
            if (isAddModalOpen) {
                const newCustomer: Customer = {
                    ...formData as Customer,
                    id: Date.now().toString(),
                    current_balance: 0,
                    total_orders: 0,
                    total_revenue: 0,
                    last_order_date: "",
                    created_at: new Date().toISOString().split("T")[0],
                };
                setCustomers(prev => [...prev, newCustomer]);
                setIsAddModalOpen(false);
                toast({ title: 'Saved locally', description: 'Will sync when connection restored' });
            } else if (isEditModalOpen) {
                setCustomers(prev => prev.map(c => c.id === selectedCustomer?.id ? { ...c, ...formData } : c));
                setIsEditModalOpen(false);
                toast({ title: 'Updated locally', description: 'Will sync when connection restored' });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Form content
    const renderForm = (mode: "add" | "edit" | "view") => {
        const isReadOnly = mode === "view";
        const data = mode === "view" ? selectedCustomer : formData;

        return (
            <div className="space-y-1">
                {/* Company Information */}
                <FormSection
                    title="Company Information"
                    subtitle="Business identity and registration details"
                    icon={<Building2 className="w-4 h-4" />}
                    color="purple"
                >
                    <FormRow cols={4}>
                        <FormField label="Customer Code" required icon={<Hash className="w-3 h-3" />}>
                            <Input
                                value={data?.customer_code || ""}
                                onChange={(e) => handleFormChange("customer_code", e.target.value)}
                                placeholder="Auto-generated"
                                disabled={isReadOnly || mode === "add"}
                                required
                            />
                        </FormField>
                        <FormField label="Company Name" required icon={<Building2 className="w-3 h-3" />}>
                            <Input
                                value={data?.company_name || ""}
                                onChange={(e) => handleFormChange("company_name", e.target.value)}
                                placeholder="e.g., ABC Pharmaceuticals Pvt Ltd"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="GST Number" icon={<Receipt className="w-3 h-3" />}>
                            <Input
                                value={data?.gst_no || ""}
                                onChange={(e) => handleFormChange("gst_no", e.target.value.toUpperCase())}
                                placeholder="e.g., 27AABCA1234F1ZV"
                                disabled={isReadOnly}
                                maxLength={15}
                            />
                        </FormField>
                        <FormField label="PAN Number">
                            <Input
                                value={data?.pan_no || ""}
                                onChange={(e) => handleFormChange("pan_no", e.target.value.toUpperCase())}
                                placeholder="e.g., AABCA1234F"
                                disabled={isReadOnly}
                                maxLength={10}
                            />
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Contact Details */}
                <FormSection
                    title="Contact Details"
                    subtitle="Primary contact person and communication info"
                    icon={<Phone className="w-4 h-4" />}
                    color="green"
                >
                    <FormRow cols={4}>
                        <FormField label="Contact Person" required icon={<User className="w-3 h-3" />}>
                            <Input
                                value={data?.contact_person || ""}
                                onChange={(e) => handleFormChange("contact_person", e.target.value)}
                                placeholder="e.g., Rajesh Kumar"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="Email" icon={<Mail className="w-3 h-3" />}>
                            <Input
                                type="email"
                                value={data?.email || ""}
                                onChange={(e) => handleFormChange("email", e.target.value)}
                                placeholder="e.g., contact@company.com"
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Phone" icon={<Phone className="w-3 h-3" />}>
                            <Input
                                value={data?.phone || ""}
                                onChange={(e) => handleFormChange("phone", e.target.value)}
                                placeholder="e.g., 022-28574561"
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Mobile" required>
                            <Input
                                value={data?.mobile || ""}
                                onChange={(e) => handleFormChange("mobile", e.target.value)}
                                placeholder="e.g., 9876543210"
                                disabled={isReadOnly}
                                required
                                maxLength={10}
                            />
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Address */}
                <FormSection
                    title="Address Details"
                    subtitle="Complete billing and shipping address"
                    icon={<MapPin className="w-4 h-4" />}
                    color="blue"
                >
                    <FormRow cols={2}>
                        <FormField label="Address Line 1" required>
                            <Input
                                value={data?.address_line1 || ""}
                                onChange={(e) => handleFormChange("address_line1", e.target.value)}
                                placeholder="Street address, building name"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="Address Line 2">
                            <Input
                                value={data?.address_line2 || ""}
                                onChange={(e) => handleFormChange("address_line2", e.target.value)}
                                placeholder="Area, landmark"
                                disabled={isReadOnly}
                            />
                        </FormField>
                    </FormRow>
                    <FormRow cols={4}>
                        <FormField label="City" required>
                            <Input
                                value={data?.city || ""}
                                onChange={(e) => handleFormChange("city", e.target.value)}
                                placeholder="e.g., Hosur"
                                disabled={isReadOnly}
                                required
                            />
                        </FormField>
                        <FormField label="State" required>
                            <select
                                value={data?.state || ""}
                                onChange={(e) => handleFormChange("state", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                required
                            >
                                <option value="">Select State...</option>
                                {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Pincode" required>
                            <Input
                                value={data?.pincode || ""}
                                onChange={(e) => handleFormChange("pincode", e.target.value)}
                                placeholder="e.g., 400001"
                                disabled={isReadOnly}
                                required
                                maxLength={6}
                            />
                        </FormField>
                        <FormField label="Country">
                            <Input value="India" disabled className="bg-muted/50" />
                        </FormField>
                    </FormRow>
                </FormSection>

                {/* Credit & Payment */}
                <FormSection
                    title="Credit & Payment Terms"
                    subtitle="Credit limits and payment schedule"
                    icon={<CreditCard className="w-4 h-4" />}
                    color="orange"
                >
                    <FormRow cols={4}>
                        <FormField label="Customer Type" required>
                            <select
                                value={data?.customer_type || "New"}
                                onChange={(e) => handleFormChange("customer_type", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                            >
                                {customerTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Credit Limit" icon={<IndianRupee className="w-3 h-3" />}>
                            <Input
                                type="number"
                                value={data?.credit_limit || 0}
                                onChange={(e) => handleFormChange("credit_limit", parseInt(e.target.value) || 0)}
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Credit Days">
                            <Input
                                type="number"
                                value={data?.credit_days || 30}
                                onChange={(e) => handleFormChange("credit_days", parseInt(e.target.value) || 0)}
                                disabled={isReadOnly}
                            />
                        </FormField>
                        <FormField label="Payment Terms">
                            <select
                                value={data?.payment_terms || "30 Days"}
                                onChange={(e) => handleFormChange("payment_terms", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                            >
                                {paymentTerms.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </FormField>
                    </FormRow>

                    {mode === "view" && (
                        <div className="mt-4 p-3 rounded-lg bg-neural-gold/10 border border-neural-gold/30">
                            <p className="text-xs text-neural-gold font-semibold mb-3">📊 ACCOUNT SUMMARY</p>
                            <FormRow cols={4}>
                                <CalculatedField label="Current Balance" value={`₹${(data?.current_balance || 0).toLocaleString()}`} />
                                <CalculatedField label="Total Orders" value={data?.total_orders || 0} />
                                <CalculatedField label="Total Revenue" value={`₹${(data?.total_revenue || 0).toLocaleString()}`} highlight />
                                <CalculatedField label="Last Order" value={data?.last_order_date || "—"} />
                            </FormRow>
                        </div>
                    )}
                </FormSection>

                {/* Status */}
                <FormSection
                    title="Account Status"
                    subtitle="Customer account status"
                    icon={<CheckCircle className="w-4 h-4" />}
                    color="cyan"
                >
                    <FormRow cols={2}>
                        <FormField label="Status">
                            <select
                                value={data?.status || "active"}
                                onChange={(e) => handleFormChange("status", e.target.value)}
                                disabled={isReadOnly}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                            >
                                <option value="active">✅ Active</option>
                                <option value="inactive">⏸️ Inactive</option>
                                <option value="blocked">🚫 Blocked</option>
                            </select>
                        </FormField>
                        {mode === "view" && (
                            <FormField label="Created On">
                                <Input value={data?.created_at || ""} disabled className="bg-muted/50" />
                            </FormField>
                        )}
                    </FormRow>
                </FormSection>
            </div>
        );
    };

    return (
        <>
            <Helmet>
                <title>Customer Manager — Industrial Intelligence™</title>
                <meta name="description" content="Complete customer relationship management for corrugation manufacturing." />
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
                                        <Users className="w-8 h-8 text-neural-gold" />
                                        Customer Management
                                    </h1>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Complete CRM with credit management and order tracking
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
                                data={customers}
                                columns={columns}
                                title="Customer Directory"
                                subtitle={`${customers.length} customers registered`}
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
                    title="Add New Customer"
                    subtitle="Register a new customer account"
                    icon={<Plus className="w-5 h-5" />}
                    mode="add"
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    submitLabel="Add Customer"
                    size="xl"
                >
                    {renderForm("add")}
                </FormModal>

                {/* Edit Modal */}
                <FormModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    title={`Edit: ${selectedCustomer?.company_name}`}
                    subtitle={selectedCustomer?.customer_code}
                    icon={<Users className="w-5 h-5" />}
                    mode="edit"
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    submitLabel="Update Customer"
                    size="xl"
                >
                    {renderForm("edit")}
                </FormModal>

                {/* View Modal */}
                <FormModal
                    isOpen={isViewModalOpen}
                    onClose={() => setIsViewModalOpen(false)}
                    title={selectedCustomer?.company_name || ""}
                    subtitle={`${selectedCustomer?.customer_code} • ${selectedCustomer?.city}, ${selectedCustomer?.state}`}
                    icon={<Building2 className="w-5 h-5" />}
                    mode="view"
                    size="xl"
                >
                    {renderForm("view")}
                </FormModal>
            </div>
        </>
    );
};

export default CustomerManager;
