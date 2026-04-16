import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Users,
    UserPlus,
    UserCheck,
    User,
    Clock,
    Calendar,
    DollarSign,
    Shield,
    Eye,
    Pencil,
    Trash2,
    Plus,
    Download,
    Upload,
    Search,
    Filter,
    Camera,
    CheckCircle2,
    XCircle,
    Building,
    Phone,
    Mail,
    MapPin,
    Briefcase,
    CreditCard,
    TrendingUp,
    AlertTriangle,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import CinematicLight from "@/components/animations/CinematicLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, Column } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FormSection, FormRow, FormField } from "@/components/ui/form-section";
import { KPIGrid, KPICardData } from "@/components/ui/kpi-grid";
import { staffApi } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

// Staff status config
const statusConfig = {
    active: { label: "Active", color: "#10b981", bg: "rgba(16, 185, 129, 0.15)" },
    on_leave: { label: "On Leave", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)" },
    resigned: { label: "Resigned", color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)" },
    suspended: { label: "Suspended", color: "#8b5cf6", bg: "rgba(139, 92, 246, 0.15)" },
};

// Department colors
const departmentColors: Record<string, string> = {
    production: "#3b82f6",
    quality: "#10b981",
    maintenance: "#f59e0b",
    admin: "#8b5cf6",
    dispatch: "#ec4899",
    accounts: "#06b6d4",
};

// Staff interface
interface Staff {
    id: string;
    emp_id: string;
    name: string;
    email: string;
    phone: string;
    department: string;
    designation: string;
    branch: string;
    status: keyof typeof statusConfig;
    join_date: string;
    salary: number;
    advance_balance: number;
    present_days: number;
    absent_days: number;
    avatar: string | null;
    permissions: string[];
}

// Fallback staff data
const fallbackStaff: Staff[] = [
    {
        id: "1",
        emp_id: "EMP-001",
        name: "Rajesh Kumar",
        email: "rajesh@company.com",
        phone: "+91 98765 43210",
        department: "production",
        designation: "Production Manager",
        branch: "Main Plant",
        status: "active",
        join_date: "2022-03-15",
        salary: 45000,
        advance_balance: 5000,
        present_days: 24,
        absent_days: 2,
        avatar: null,
        permissions: ["production.view", "production.edit", "batch.manage"],
    },
    {
        id: "2",
        emp_id: "EMP-002",
        name: "Priya Sharma",
        email: "priya@company.com",
        phone: "+91 98765 43211",
        department: "quality",
        designation: "QC Inspector",
        branch: "Main Plant",
        status: "active",
        join_date: "2023-01-10",
        salary: 32000,
        advance_balance: 0,
        present_days: 26,
        absent_days: 0,
        avatar: null,
        permissions: ["qc.view", "qc.edit"],
    },
    {
        id: "3",
        emp_id: "EMP-003",
        name: "Mohammed Ali",
        email: "ali@company.com",
        phone: "+91 98765 43212",
        department: "maintenance",
        designation: "Maintenance Technician",
        branch: "Unit 2",
        status: "active",
        join_date: "2021-08-20",
        salary: 28000,
        advance_balance: 8000,
        present_days: 22,
        absent_days: 4,
        avatar: null,
        permissions: ["maintenance.view", "machine.edit"],
    },
    {
        id: "4",
        emp_id: "EMP-004",
        name: "Sunita Devi",
        email: "sunita@company.com",
        phone: "+91 98765 43213",
        department: "accounts",
        designation: "Accounts Executive",
        branch: "Head Office",
        status: "on_leave",
        join_date: "2022-06-01",
        salary: 35000,
        advance_balance: 2000,
        present_days: 20,
        absent_days: 6,
        avatar: null,
        permissions: ["accounts.view", "finance.view"],
    },
    {
        id: "5",
        emp_id: "EMP-005",
        name: "Vikram Singh",
        email: "vikram@company.com",
        phone: "+91 98765 43214",
        department: "dispatch",
        designation: "Dispatch Supervisor",
        branch: "Main Plant",
        status: "active",
        join_date: "2020-11-15",
        salary: 38000,
        advance_balance: 0,
        present_days: 25,
        absent_days: 1,
        avatar: null,
        permissions: ["dispatch.view", "dispatch.edit", "transport.manage"],
    },
];

export default function StaffManagement() {
    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [activeTab, setActiveTab] = useState<"staff" | "attendance" | "payroll">("staff");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const [staff, setStaff] = useState<Staff[]>(fallbackStaff);
    const [loading, setLoading] = useState(true);

    // Fetch staff from API
    useEffect(() => {
        const fetchStaff = async () => {
            setLoading(true);
            try {
                const response = await staffApi.getAll();

                if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                    setStaff(response.data.map((s: any) => ({
                        id: s.id,
                        emp_id: s.empId || s.emp_id || s.id,
                        name: s.name || '',
                        email: s.email || '',
                        phone: s.phone || '',
                        department: s.department || '',
                        designation: s.designation || '',
                        branch: s.branch?.name || s.branchName || 'Main Plant',
                        status: s.status || 'active',
                        join_date: s.joinDate || s.join_date || '',
                        salary: s.salary || 0,
                        advance_balance: s.advanceBalance || s.advance_balance || 0,
                        present_days: s.presentDays || s.present_days || 0,
                        absent_days: s.absentDays || s.absent_days || 0,
                        avatar: s.avatar || null,
                        permissions: s.permissions || [],
                    })));
                } else {
                    setStaff(fallbackStaff);
                }
            } catch (error) {
                console.log('Using fallback staff data');
                setStaff(fallbackStaff);
            } finally {
                setLoading(false);
            }
        };

        fetchStaff();
    }, []);

    // Form state
    interface StaffFormData {
        emp_id?: string;
        name?: string;
        email?: string;
        phone?: string;
        department?: string;
        designation?: string;
        branch?: string;
        status?: string;
        join_date?: string;
        salary?: number;
        advance_balance?: number;
    }

    interface FormErrors {
        [key: string]: string | undefined;
    }

    const defaultStaffFormState: StaffFormData = {
        emp_id: `EMP-${String(staff.length + 1).padStart(3, "0")}`,
        name: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        branch: "Main Plant",
        status: "active",
        join_date: new Date().toISOString().slice(0, 10),
        salary: 0,
        advance_balance: 0,
    };

    const [formData, setFormData] = useState<StaffFormData>(defaultStaffFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    // Form change handler
    const handleFormChange = (field: keyof StaffFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    // Validation
    const validateForm = (): boolean => {
        const errors: FormErrors = {};

        if (!formData.name?.trim()) {
            errors.name = "Name is required";
        }
        if (!formData.phone?.trim()) {
            errors.phone = "Phone is required";
        }
        if (!formData.department) {
            errors.department = "Department is required";
        }
        if (!formData.designation?.trim()) {
            errors.designation = "Designation is required";
        }
        if (!formData.salary || formData.salary <= 0) {
            errors.salary = "Valid salary is required";
        }
        if (formData.email && !formData.email.includes("@")) {
            errors.email = "Invalid email format";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Submit handler
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log("Submitting Staff:", formData);

        setIsSubmitting(false);
        setIsModalOpen(false);
        setFormData(defaultStaffFormState);
        setFormErrors({});
    };

    // Calculate KPIs from actual staff state
    const kpis = useMemo(() => {
        const total = staff.length;
        const active = staff.filter(s => s.status === "active").length;
        const onLeave = staff.filter(s => s.status === "on_leave").length;
        const totalSalary = staff.reduce((acc, s) => acc + s.salary, 0);
        const totalAdvance = staff.reduce((acc, s) => acc + s.advance_balance, 0);
        const avgAttendance = total > 0
            ? staff.reduce((acc, s) => acc + (s.present_days / (s.present_days + s.absent_days || 1) * 100), 0) / total
            : 0;

        return {
            total,
            active,
            onLeave,
            totalSalary,
            totalAdvance,
            avgAttendance: avgAttendance.toFixed(1),
        };
    }, [staff]);

    // KPI Cards
    const kpiCards: KPICardData[] = [
        {
            id: "total-staff",
            label: "Total Staff",
            value: kpis.total,
            icon: Users,
            color: "blue",
            progress: 100,
            details: [
                { label: "All employees", value: kpis.total },
            ],
        },
        {
            id: "active-today",
            label: "Active Today",
            value: kpis.active,
            icon: UserCheck,
            color: "green",
            progress: (kpis.active / kpis.total) * 100,
            details: [
                { label: "Currently active", value: kpis.active },
            ],
        },
        {
            id: "on-leave",
            label: "On Leave",
            value: kpis.onLeave,
            icon: Calendar,
            color: "orange",
            details: [
                { label: "Approved leaves", value: kpis.onLeave },
            ],
        },
        {
            id: "avg-attendance",
            label: "Avg Attendance",
            value: `${kpis.avgAttendance}%`,
            icon: Clock,
            color: "purple",
            progress: parseFloat(kpis.avgAttendance),
            details: [
                { label: "This month", value: `${kpis.avgAttendance}%` },
            ],
        },
    ];

    // Filter staff using actual staff state
    const filteredStaff = useMemo(() => {
        return staff.filter(s => {
            const matchesSearch =
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.emp_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.email.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesDepartment = departmentFilter === "all" || s.department === departmentFilter;
            const matchesStatus = statusFilter === "all" || s.status === statusFilter;
            return matchesSearch && matchesDepartment && matchesStatus;
        });
    }, [staff, searchQuery, departmentFilter, statusFilter]);

    // Table columns
    const columns: Column<Staff>[] = [
        {
            key: "emp_id",
            header: "Employee",
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {row.name.charAt(0)}
                    </div>
                    <div>
                        <div className="font-medium text-white">{row.name}</div>
                        <div className="text-xs text-white/50">{row.emp_id}</div>
                    </div>
                </div>
            ),
        },
        {
            key: "department",
            header: "Department",
            sortable: true,
            render: (row) => (
                <div
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium capitalize"
                    style={{
                        background: `${departmentColors[row.department] || "#666"}20`,
                        color: departmentColors[row.department] || "#fff",
                    }}
                >
                    {row.department}
                </div>
            ),
        },
        {
            key: "designation",
            header: "Designation",
            render: (row) => <span className="text-white/70">{row.designation}</span>,
        },
        {
            key: "phone",
            header: "Contact",
            render: (row) => (
                <div className="text-xs">
                    <div className="text-white/70">{row.phone}</div>
                    <div className="text-white/40">{row.email}</div>
                </div>
            ),
        },
        {
            key: "attendance",
            header: "Attendance",
            render: (row) => {
                const rate = (row.present_days / (row.present_days + row.absent_days) * 100).toFixed(0);
                return (
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full"
                                    style={{
                                        width: `${rate}%`,
                                        background: Number(rate) >= 90 ? "#10b981" : Number(rate) >= 75 ? "#f59e0b" : "#ef4444",
                                    }}
                                />
                            </div>
                            <span className="text-xs text-white/70">{rate}%</span>
                        </div>
                        <div className="text-xs text-white/40">
                            {row.present_days}P / {row.absent_days}A
                        </div>
                    </div>
                );
            },
        },
        {
            key: "salary",
            header: "Salary",
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-medium text-emerald-400">₹{row.salary.toLocaleString()}</div>
                    {row.advance_balance > 0 && (
                        <div className="text-xs text-amber-400">Advance: ₹{row.advance_balance.toLocaleString()}</div>
                    )}
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            sortable: true,
            render: (row) => {
                const config = statusConfig[row.status];
                return (
                    <span
                        className="inline-flex px-2 py-1 rounded-full text-xs font-medium"
                        style={{ background: config.bg, color: config.color }}
                    >
                        {config.label}
                    </span>
                );
            },
        },
        {
            key: "actions",
            header: "Actions",
            render: (row) => (
                <div className="flex gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => {
                            setSelectedStaff(row);
                            setIsModalOpen(true);
                        }}
                    >
                        <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-400">
                        <Pencil className="w-3.5 h-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    // Departments for filter
    const departments = ["production", "quality", "maintenance", "admin", "dispatch", "accounts"];

    return (
        <>
            <Helmet>
                <title>Staff Management | Industrial Intelligence</title>
            </Helmet>

            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none">
                <IntelligenceGrid />
                <CinematicLight />
            </div>

            <HUDNavbar />

            <main className="relative z-10 pt-24 pb-16 min-h-screen">
                <div className="container px-4 md:px-6 lg:px-8 mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <Link to="/">
                                <Button variant="ghost" size="sm" className="gap-2 text-white/60 hover:text-white">
                                    <ArrowLeft className="w-4 h-4" />
                                    Dashboard
                                </Button>
                            </Link>
                        </div>

                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold">
                                    <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                                        Staff Management
                                    </span>
                                </h1>
                                <p className="text-white/60 mt-1">
                                    Employee records, attendance & payroll
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <Button variant="outline" className="gap-2 border-white/20 hover:bg-white/10">
                                    <Download className="w-4 h-4" />
                                    Export
                                </Button>
                                <Button
                                    className="gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                                    onClick={() => {
                                        setSelectedStaff(null);
                                        setIsModalOpen(true);
                                    }}
                                >
                                    <UserPlus className="w-4 h-4" />
                                    Add Staff
                                </Button>
                            </div>
                        </div>
                    </motion.div>

                    {/* KPIs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <KPIGrid cards={kpiCards} columns={4} />
                    </motion.div>

                    {/* Financial Summary Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                    >
                        <GlassCard className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                    <DollarSign className="w-6 h-6 text-emerald-400" />
                                </div>
                                <div>
                                    <div className="text-sm text-white/50">Monthly Payroll</div>
                                    <div className="text-2xl font-bold text-emerald-400">
                                        ₹{kpis.totalSalary.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                    <CreditCard className="w-6 h-6 text-amber-400" />
                                </div>
                                <div>
                                    <div className="text-sm text-white/50">Outstanding Advances</div>
                                    <div className="text-2xl font-bold text-amber-400">
                                        ₹{kpis.totalAdvance.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                    <Building className="w-6 h-6 text-blue-400" />
                                </div>
                                <div>
                                    <div className="text-sm text-white/50">Departments</div>
                                    <div className="text-2xl font-bold text-blue-400">
                                        {departments.length}
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Tabs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex gap-2 mb-6"
                    >
                        {[
                            { key: "staff", label: "Staff Directory", icon: Users },
                            { key: "attendance", label: "Attendance", icon: Clock },
                            { key: "payroll", label: "Payroll", icon: DollarSign },
                        ].map((tab) => (
                            <Button
                                key={tab.key}
                                variant={activeTab === tab.key ? "default" : "ghost"}
                                className={`gap-2 ${activeTab === tab.key
                                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                    : "text-white/60 hover:text-white"
                                    }`}
                                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </Button>
                        ))}
                    </motion.div>

                    {/* Filters */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="flex flex-wrap gap-4 mb-6"
                    >
                        <div className="relative flex-1 min-w-[250px] max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                            <Input
                                placeholder="Search staff..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                            />
                        </div>

                        <div className="flex gap-2">
                            {departments.map((dept) => (
                                <Button
                                    key={dept}
                                    variant="ghost"
                                    size="sm"
                                    className={`capitalize ${departmentFilter === dept
                                        ? "bg-white/10 text-white"
                                        : "text-white/50 hover:text-white"
                                        }`}
                                    onClick={() => setDepartmentFilter(departmentFilter === dept ? "all" : dept)}
                                >
                                    {dept}
                                </Button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Data Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="p-6">
                            <DataTable
                                data={filteredStaff}
                                columns={columns}
                                searchable={false}
                                pageSize={10}
                                emptyMessage="No staff members found"
                            />
                        </GlassCard>
                    </motion.div>
                </div>
            </main>

            <Footer />

            {/* Staff Entry Modal */}
            <FormModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedStaff(null);
                    setFormData(defaultStaffFormState);
                    setFormErrors({});
                }}
                title={selectedStaff ? `Edit: ${selectedStaff.name}` : "Add New Staff"}
                subtitle={selectedStaff ? selectedStaff.emp_id : "Create employee record"}
                icon={<UserPlus className="w-5 h-5" />}
                mode={selectedStaff ? "edit" : "add"}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                submitLabel={selectedStaff ? "Update Staff" : "Add Staff"}
                size="xl"
            >
                <div className="space-y-1">
                    <FormSection title="Personal Information" icon={<User className="w-4 h-4" />} color="purple">
                        <FormRow cols={4}>
                            <FormField label="Employee ID" required>
                                <Input
                                    value={formData.emp_id || ""}
                                    onChange={(e) => handleFormChange("emp_id", e.target.value.toUpperCase())}
                                    placeholder="EMP-XXX"
                                    disabled={!!selectedStaff}
                                    required
                                />
                            </FormField>
                            <FormField label="Full Name" required error={formErrors.name}>
                                <Input
                                    value={formData.name || ""}
                                    onChange={(e) => handleFormChange("name", e.target.value)}
                                    placeholder="Full name"
                                    required
                                />
                            </FormField>
                            <FormField label="Email" error={formErrors.email}>
                                <Input
                                    type="email"
                                    value={formData.email || ""}
                                    onChange={(e) => handleFormChange("email", e.target.value)}
                                    placeholder="email@company.com"
                                />
                            </FormField>
                            <FormField label="Phone" required error={formErrors.phone}>
                                <Input
                                    value={formData.phone || ""}
                                    onChange={(e) => handleFormChange("phone", e.target.value)}
                                    placeholder="+91 XXXXX XXXXX"
                                    required
                                />
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Employment Details" icon={<Briefcase className="w-4 h-4" />} color="blue">
                        <FormRow cols={4}>
                            <FormField label="Department" required error={formErrors.department}>
                                <select
                                    value={formData.department || ""}
                                    onChange={(e) => handleFormChange("department", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                    required
                                >
                                    <option value="">Select Department...</option>
                                    {departments.map(dept => (
                                        <option key={dept} value={dept} className="capitalize">{dept}</option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Designation" required error={formErrors.designation}>
                                <Input
                                    value={formData.designation || ""}
                                    onChange={(e) => handleFormChange("designation", e.target.value)}
                                    placeholder="Job title"
                                    required
                                />
                            </FormField>
                            <FormField label="Branch">
                                <select
                                    value={formData.branch || ""}
                                    onChange={(e) => handleFormChange("branch", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                >
                                    <option value="Main Plant">Main Plant</option>
                                    <option value="Unit 2">Unit 2</option>
                                    <option value="Head Office">Head Office</option>
                                    <option value="Warehouse">Warehouse</option>
                                </select>
                            </FormField>
                            <FormField label="Join Date">
                                <Input
                                    type="date"
                                    value={formData.join_date || new Date().toISOString().slice(0, 10)}
                                    onChange={(e) => handleFormChange("join_date", e.target.value)}
                                />
                            </FormField>
                        </FormRow>
                        <FormRow cols={4}>
                            <FormField label="Status">
                                <select
                                    value={formData.status || "active"}
                                    onChange={(e) => handleFormChange("status", e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                                >
                                    <option value="active">Active</option>
                                    <option value="on_leave">On Leave</option>
                                    <option value="resigned">Resigned</option>
                                    <option value="suspended">Suspended</option>
                                </select>
                            </FormField>
                        </FormRow>
                    </FormSection>

                    <FormSection title="Compensation" icon={<DollarSign className="w-4 h-4" />} color="green">
                        <FormRow cols={3}>
                            <FormField label="Monthly Salary" required error={formErrors.salary}>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={formData.salary || ""}
                                        onChange={(e) => handleFormChange("salary", parseInt(e.target.value) || 0)}
                                        placeholder="0"
                                        className="pl-7"
                                        required
                                    />
                                </div>
                            </FormField>
                            <FormField label="Advance Balance">
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={formData.advance_balance || ""}
                                        onChange={(e) => handleFormChange("advance_balance", parseInt(e.target.value) || 0)}
                                        placeholder="0"
                                        className="pl-7"
                                    />
                                </div>
                            </FormField>
                        </FormRow>
                    </FormSection>
                </div>
            </FormModal>
        </>
    );
}

