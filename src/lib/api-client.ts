import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// API Base URL - adjust for production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Token expired or invalid - redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Generic response type
interface ApiResponse<T> {
    success: boolean;
    data: T;
    meta?: {
        total: number;
        page: number;
        limit: number;
    };
    error?: {
        code: string;
        message: string;
        details?: any;
    };
}

// ============ AUTH API ============
export const authApi = {
    login: (email: string, password: string, companyCode: string) =>
        api.post<ApiResponse<{ accessToken: string; user: any }>>('/auth/login', {
            email,
            password,
            companyCode,
        }),

    register: (data: {
        email: string;
        password: string;
        name: string;
        industryCode: string;
        companyName: string;
        companyCode?: string;
        branchName?: string;
        role?: string;
    }) => api.post<ApiResponse<{ accessToken: string; user: any }>>('/auth/register', data),

    getProfile: () =>
        api.get<ApiResponse<any>>('/auth/me'),
};

// ============ STAFF API ============
export const staffApi = {
    getAll: () => api.get('/staff'),
    getById: (id: string) => api.get(`/staff/${id}`),
    getStats: () => api.get('/staff/stats'),
    create: (data: any) => api.post('/staff', data),
    update: (id: string, data: any) => api.put(`/staff/${id}`, data),
    delete: (id: string) => api.delete(`/staff/${id}`),
};

// ============ QC API ============
export const qcApi = {
    // Tests
    getTests: () => api.get('/qc/tests'),
    createTest: (data: any) => api.post('/qc/tests', data),
    updateTest: (id: string, data: any) => api.put(`/qc/tests/${id}`, data),

    // Results
    getResults: (params?: { batchId?: string; status?: string }) =>
        api.get('/qc/results', { params }),
    createResult: (data: any) => api.post('/qc/results', data),

    // Stats
    getStats: () => api.get('/qc/stats'),
};

// ============ CRM API ============
export const crmApi = {
    getLeads: (params?: { stage?: string; source?: string }) =>
        api.get('/crm/leads', { params }),
    getLeadById: (id: string) => api.get(`/crm/leads/${id}`),
    createLead: (data: any) => api.post('/crm/leads', data),
    updateLead: (id: string, data: any) => api.put(`/crm/leads/${id}`, data),
    deleteLead: (id: string) => api.delete(`/crm/leads/${id}`),
    getPipeline: () => api.get('/crm/pipeline'),
};

// ============ FINANCE API ============
export const financeApi = {
    // Customers
    getCustomers: () => api.get('/finance/customers'),
    createCustomer: (data: any) => api.post('/finance/customers', data),

    // Invoices
    getInvoices: (params?: { status?: string; customerId?: string }) =>
        api.get('/finance/invoices', { params }),
    getUnpaidInvoices: (customerId: string) =>
        api.get(`/finance/invoices/unpaid/${customerId}`),

    // Payments
    getPayments: () => api.get('/finance/payments'),
    recordPayment: (data: any) => api.post('/finance/payments', data),

    // Stats
    getStats: () => api.get('/finance/stats'),
};

// ============ PROFORMA API ============
export const proformaApi = {
    getAll: (params?: { status?: string; customerId?: string }) =>
        api.get('/proforma', { params }),
    getById: (id: string) => api.get(`/proforma/${id}`),
    create: (data: any) => api.post('/proforma', data),
    update: (id: string, data: any) => api.put(`/proforma/${id}`, data),
    delete: (id: string) => api.delete(`/proforma/${id}`),

    // Line items
    addItem: (proformaId: string, data: any) =>
        api.post(`/proforma/${proformaId}/items`, data),
    removeItem: (proformaId: string, itemId: string) =>
        api.delete(`/proforma/${proformaId}/items/${itemId}`),

    // Stats
    getStats: () => api.get('/proforma/stats'),
};

// ============ DISPATCH API ============
export const dispatchApi = {
    getAll: (status?: string) => api.get('/dispatch', { params: { status } }),
    getById: (id: string) => api.get(`/dispatch/${id}`),
    getStats: () => api.get('/dispatch/stats'),
    create: (data: any) => api.post('/dispatch', data),
    update: (id: string, data: any) => api.patch(`/dispatch/${id}`, data),
    markDispatched: (id: string) => api.post(`/dispatch/${id}/dispatch`),
    markDelivered: (id: string, data: any) => api.post(`/dispatch/${id}/delivered`, data),
    delete: (id: string) => api.delete(`/dispatch/${id}`),
};

// ============ MATERIAL API ============
export const materialApi = {
    getAll: (category?: string) => api.get('/materials', { params: { category } }),
    getById: (id: string) => api.get(`/materials/${id}`),
    getLowStock: () => api.get('/materials/low-stock'),
    create: (data: any) => api.post('/materials', data),
    update: (id: string, data: any) => api.patch(`/materials/${id}`, data),
    adjustStock: (id: string, data: any) => api.post(`/materials/${id}/adjust`, data),
    delete: (id: string) => api.delete(`/materials/${id}`),
};

// ============ REEL API ============
export const reelApi = {
    getAll: (query?: { gsm?: number; bf?: number; shade?: string; status?: string }) =>
        api.get('/reels', { params: query }),
    getById: (id: string) => api.get(`/reels/${id}`),
    getAvailable: (params?: { gsm?: number; bf?: number; shade?: string; reelSize?: number }) =>
        api.get('/reels/available', { params }),
    getInventorySummary: () => api.get('/reels/inventory'),
    getByBarcode: (reelId: string) => api.get(`/reels/barcode/${reelId}`),
    getStockHistory: (id: string) => api.get(`/reels/${id}/history`),
    create: (data: any) => api.post('/reels', data),
    update: (id: string, data: any) => api.patch(`/reels/${id}`, data),
    stockOut: (id: string, data: any) => api.post(`/reels/${id}/stock-out`, data),
    delete: (id: string) => api.delete(`/reels/${id}`),
};

// ============ PART API ============
export const partApi = {
    getAll: (params?: { category?: string; partType?: string; search?: string }) =>
        api.get('/parts', { params }),
    getById: (id: string) => api.get(`/parts/${id}`),
    getByPartNo: (partNo: string) => api.get(`/parts/by-partno/${partNo}`),
    getCategories: () => api.get('/parts/categories'),
    create: (data: any) => api.post('/parts', data),
    update: (id: string, data: any) => api.patch(`/parts/${id}`, data),
    duplicate: (id: string, newPartNo: string) => api.post(`/parts/${id}/duplicate`, { newPartNo }),
    delete: (id: string) => api.delete(`/parts/${id}`),
};

// ============ DASHBOARD API ============
export interface DashboardStats {
    targetQty: number;
    achievedQty: number;
    unit: string;
    progress: number;
    oee: number;
    qualityRate: number;
    runningMachines: number;
    totalMachines: number;
    ordersToday: number;
    completedToday: number;
}

export interface MachineStatus {
    id: string;
    name: string;
    status: 'running' | 'idle' | 'maintenance' | 'stopped';
    currentProduct?: string;
    speed?: string;
    efficiency: number;
}

export interface DashboardAlert {
    id: string;
    type: 'critical' | 'warning' | 'info' | 'success';
    category: string;
    title: string;
    detail?: string;
    timeAgo: string;
    actionLabel?: string;
    actionLink?: string;
}

export interface DashboardOrder {
    id: string;
    orderNo: string;
    customerName: string;
    quantity: number;
    dueDate: string;
    status: string;
    progress: number;
}

export interface DashboardSummary {
    stats: DashboardStats;
    machines: MachineStatus[];
    alerts: DashboardAlert[];
    urgentOrders: DashboardOrder[];
}

export const dashboardApi = {
    getSummary: () => api.get<DashboardSummary>('/dashboard/summary'),
    getStats: () => api.get<DashboardStats>('/dashboard/stats'),
    getMachines: () => api.get<MachineStatus[]>('/dashboard/machines'),
    getAlerts: () => api.get<DashboardAlert[]>('/dashboard/alerts'),
    getOrders: () => api.get<DashboardOrder[]>('/dashboard/orders'),
};

// ============ BATCH API ============
export interface ProductionBatch {
    id: string;
    batchNo: string;
    customerId: string;
    customerName: string;
    partId: string;
    partName: string;
    partSpec: {
        dimensions: { length: number; width: number; height: number };
        ply: number;
        printing: boolean;
        printingColor?: string;
        lamination: boolean;
    };
    poNumber?: string;
    poDate?: string;
    priority: 'high' | 'medium' | 'normal';
    targetStartDate?: string;
    targetDispatchDate?: string;
    quantities: {
        approved: number;
        produced: number;
        pending: number;
        instock: number;
    };
    stages: Record<string, {
        status: 'completed' | 'in_progress' | 'pending' | 'skipped';
        qty: number;
        rejectQty: number;
        machine: string;
        time: string;
    }>;
    reelStockouts?: Array<{
        reelId: string;
        paper: string;
        weight: number;
        usedWeight: number;
    }>;
    qcChecker?: string;
    manager?: string;
    branch?: string;
    status: 'scheduled' | 'in_production' | 'qc_pending' | 'completed' | 'instock';
}

export const batchApi = {
    getAll: (params?: { status?: string; priority?: string }) =>
        api.get<ProductionBatch[]>('/batches', { params }),
    getById: (id: string) =>
        api.get<ProductionBatch>(`/batches/${id}`),
    create: (data: any) =>
        api.post('/batches', data),
    update: (id: string, data: any) =>
        api.patch(`/batches/${id}`, data),
    updateStatus: (id: string, status: string) =>
        api.patch(`/batches/${id}/status`, { status }),
    getProgress: (id: string) =>
        api.get(`/batches/${id}/progress`),
    recordStageProduction: (id: string, stageName: string, data: any) =>
        api.post(`/batches/${id}/stages/${stageName}`, data),
    getStats: () =>
        api.get('/batches/stats'),
};

// ============ MACHINE API (with heartbeat) ============
export interface MachineWithHeartbeat extends MachineStatus {
    heartbeatStatus: 'online' | 'stale' | 'offline' | 'unknown';
    lastHeartbeat?: string;
}

export interface MachineHealthSummary {
    total: number;
    running: number;
    idle: number;
    maintenance: number;
    stopped: number;
    online: number;
    stale: number;
    offline: number;
    unknown: number;
}

export const machineApi = {
    getAll: () => api.get<MachineWithHeartbeat[]>('/machines'),
    getHealth: () => api.get<MachineHealthSummary>('/machines/health'),
    getById: (id: string) => api.get<MachineWithHeartbeat>(`/machines/${id}`),
    updateHeartbeat: (id: string, data: { currentProduct?: string; currentSpeed?: string; efficiency?: number; status?: string }) =>
        api.patch(`/machines/${id}/heartbeat`, data),
    updateStatus: (id: string, status: string) =>
        api.patch(`/machines/${id}/status`, { status }),
};

// ============ OEE API ============
export interface OEEMetrics {
    availability: number;
    performance: number;
    quality: number;
    overall: number;
    timestamp?: string;
}

export interface MachineOEEData {
    machineId: string;
    machineName: string;
    machineCode: string;
    type: string;
    status: 'running' | 'idle' | 'maintenance' | 'breakdown' | 'scheduled';
    operator?: string;
    location?: string;
    model?: string;
    manufacturer?: string;
    oee: OEEMetrics;
    speed?: { current: number; max: number; unit: string };
    metrics?: {
        temperature?: number;
        humidity?: number;
        powerConsumption?: number;
        operatingHours?: number;
    };
    currentJob?: {
        batchId: string;
        partName: string;
        startTime: string;
        targetQty: number;
        producedQty: number;
    };
    maintenance?: {
        lastDate?: string;
        nextDate?: string;
        status: 'ok' | 'due' | 'overdue' | 'in_progress';
        issue?: string;
    };
    alerts?: Array<{ type: 'warning' | 'critical' | 'info'; message: string; time: string }>;
}

export interface OEELiveDashboard {
    plantOEE: number;
    targetOEE: number;
    machines: MachineOEEData[];
    summary: {
        total: number;
        running: number;
        idle: number;
        maintenance: number;
        breakdown: number;
    };
    totalProduction: number;
    targetProduction: number;
}

export interface OEEHistoryPoint {
    date: string;
    availability: number;
    performance: number;
    quality: number;
    overall: number;
}

export interface DowntimeCategory {
    category: string;
    totalMinutes: number;
    percentage: number;
    occurrences: number;
}

export const oeeApi = {
    getLiveDashboard: () => api.get<OEELiveDashboard>('/oee/live'),
    getMachineOEE: (machineId: string) => api.get<MachineOEEData>(`/oee/machine/${machineId}`),
    getHistory: (params?: { machineId?: string; days?: number }) =>
        api.get<OEEHistoryPoint[]>('/oee/history', { params }),
    getDowntimeAnalysis: (params?: { machineId?: string; days?: number }) =>
        api.get<DowntimeCategory[]>('/oee/downtime/analysis', { params }),
    logProduction: (data: {
        machineId: string;
        eventType: 'PRODUCTION' | 'WASTE' | 'REWORK' | 'QUALITY_CHECK';
        quantity: number;
        unit?: string;
        speed?: number;
        shift?: string;
        operatorId?: string;
        batchId?: string;
    }) => api.post('/oee/events/production', data),
    startDowntime: (data: {
        machineId: string;
        category: 'PLANNED' | 'UNPLANNED' | 'BREAKDOWN' | 'CHANGEOVER' | 'MAINTENANCE' | 'SETUP';
        reason?: string;
        shift?: string;
        operatorId?: string;
        notes?: string;
    }) => api.post('/oee/events/downtime/start', data),
    endDowntime: (data: { downtimeId: string; notes?: string }) =>
        api.post('/oee/events/downtime/end', data),
};

// ============ ORDER API ============
export interface OrderCustomer {
    name: string;
    contact?: string;
    phone?: string;
    email?: string;
    address?: string;
}

export interface OrderStage {
    status: 'pending' | 'in_progress' | 'completed' | 'skipped';
    time?: string;
    machine?: string;
}

export interface OrderTimelineEvent {
    time: string;
    event: string;
    type: 'info' | 'progress' | 'success' | 'warning' | 'error';
}

export interface ProductionOrder {
    id: string;
    orderNo?: string;
    customer: OrderCustomer;
    product: string;
    partId?: string;
    ply?: string;
    quantity: number;
    completedQty: number;
    orderDate: string;
    dueDate: string;
    status: 'received' | 'scheduled' | 'in_production' | 'qc_pending' | 'qc_passed' | 'dispatch_ready' | 'dispatched' | 'delivered';
    priority: 'normal' | 'medium' | 'high' | 'urgent';
    stages?: Record<string, OrderStage>;
    timeline?: OrderTimelineEvent[];
    batches?: Array<{ id: string; status: string; progress: number }>;
}

export interface OrderStats {
    total: number;
    pending: number;
    inProduction: number;
    completed: number;
    dispatched: number;
    avgLeadTime?: string;
}

export const orderApi = {
    getAll: (params?: { status?: string; priority?: string; limit?: number }) =>
        api.get<ProductionOrder[]>('/orders', { params }),
    getById: (id: string) => api.get<ProductionOrder>(`/orders/${id}`),
    getStats: () => api.get<OrderStats>('/orders/stats'),
    getProgress: (id: string) => api.get<{ progress: number; currentStage: string }>(`/orders/${id}/progress`),
    create: (data: Partial<ProductionOrder>) => api.post('/orders', data),
    update: (id: string, data: Partial<ProductionOrder>) => api.patch(`/orders/${id}`, data),
    scheduleToBatches: (id: string, data: { batchSize?: number }) => api.post(`/orders/${id}/schedule`, data),
    delete: (id: string) => api.delete(`/orders/${id}`),
};

// ============ KPI API (Historical Snapshots) ============
export interface KpiSnapshot {
    id: string;
    snapshotDate: string;
    targetQty: number;
    producedQty: number;
    rejectedQty: number;
    totalMachines: number;
    runningMachines: number;
    downtimeMinutes: number;
    qualityRate: number;
    availability: number;
    performance: number;
    quality: number;
    oee: number;
    ordersReceived: number;
    ordersCompleted: number;
    ordersDispatched: number;
}

export interface KpiComparison {
    today: KpiSnapshot | null;
    yesterday: KpiSnapshot | null;
    lastWeek: KpiSnapshot | null;
    trends: {
        oee: number | null;
        quality: number | null;
        production: number | null;
    };
}

// ============ CUSTOMER API ============
export interface CustomerData {
    id: string;
    customerCode: string;
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    mobile: string;
    gstNo?: string;
    panNo?: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    creditLimit: number;
    creditDays: number;
    currentBalance: number;
    totalOrders: number;
    totalRevenue: number;
    lastOrderDate?: string;
    paymentTerms: string;
    customerType: 'Regular' | 'Premium' | 'VIP' | 'New';
    status: 'active' | 'inactive' | 'blocked';
    createdAt: string;
}

export const customerApi = {
    getAll: (params?: { status?: string; type?: string }) =>
        api.get<CustomerData[]>('/customers', { params }),
    getById: (id: string) =>
        api.get<CustomerData>(`/customers/${id}`),
    create: (data: Partial<CustomerData>) =>
        api.post<CustomerData>('/customers', data),
    update: (id: string, data: Partial<CustomerData>) =>
        api.patch<CustomerData>(`/customers/${id}`, data),
    delete: (id: string) =>
        api.delete(`/customers/${id}`),
    getStats: () =>
        api.get('/customers/stats'),
};

export const kpiApi = {
    getSnapshots: (days: number = 30) => api.get<KpiSnapshot[]>(`/kpi/snapshots?days=${days}`),
    getComparison: () => api.get<KpiComparison>('/kpi/comparison'),
    createSnapshot: () => api.post('/kpi/snapshot'),
};

// ============ SUPPLIER API ============
export const supplierApi = {
    getAll: (params?: { status?: string }) =>
        api.get('/suppliers', { params }),
    getById: (id: string) =>
        api.get(`/suppliers/${id}`),
    create: (data: any) =>
        api.post('/suppliers', data),
    update: (id: string, data: any) =>
        api.patch(`/suppliers/${id}`, data),
    delete: (id: string) =>
        api.delete(`/suppliers/${id}`),
};

// ============ PURCHASE ORDER API ============
export const purchaseOrderApi = {
    getAll: (params?: { status?: string; supplierId?: string }) =>
        api.get('/purchase-orders', { params }),
    getById: (id: string) =>
        api.get(`/purchase-orders/${id}`),
    create: (data: any) =>
        api.post('/purchase-orders', data),
    update: (id: string, data: any) =>
        api.patch(`/purchase-orders/${id}`, data),
    delete: (id: string) =>
        api.delete(`/purchase-orders/${id}`),
    updateStatus: (id: string, status: string) =>
        api.patch(`/purchase-orders/${id}/status`, { status }),
};

// ============ AUDIT API ============
export interface AuditLog {
    id: string;
    branchId: string;
    userId?: string;
    action: string;
    module: string;
    modelType?: string;
    modelId?: string;
    details?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    createdAt: string;
}

export const auditApi = {
    getLogs: (params?: { module?: string; action?: string; limit?: number }) =>
        api.get<AuditLog[]>('/audit/logs', { params }),
};

export default api;
