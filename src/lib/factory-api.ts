import axios, { AxiosInstance, AxiosError } from 'axios';

/**
 * Factory API Client
 * 
 * Authenticated client for factory/production endpoints:
 * - Dashboard, Batches, Machines, Inventory, Orders
 * - Auto-injects JWT token from auth context
 * - Handles token refresh on 401
 */

const FACTORY_API_BASE = '/api';

// Token storage keys (shared with main auth)
const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// Create axios instance
const factoryApi: AxiosInstance = axios.create({
    baseURL: FACTORY_API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - inject token
factoryApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle 401 and refresh
factoryApi.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // If 401 and we haven't tried refreshing yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
                if (refreshToken) {
                    const response = await axios.post(`${FACTORY_API_BASE}/auth/refresh`, {
                        refreshToken,
                    });

                    const { accessToken, refreshToken: newRefreshToken } = response.data;
                    localStorage.setItem(TOKEN_KEY, accessToken);
                    localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return factoryApi(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed - clear tokens and redirect to login
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_TOKEN_KEY);
                window.location.href = '/auth';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// ============ DASHBOARD ============

export const dashboardApi = {
    getSummary: () =>
        factoryApi.get('/dashboard/summary'),

    getProductionStats: () =>
        factoryApi.get('/dashboard/stats'),

    getMachines: () =>
        factoryApi.get('/dashboard/machines'),

    getAlerts: () =>
        factoryApi.get('/dashboard/alerts'),

    getUrgentOrders: () =>
        factoryApi.get('/dashboard/urgent-orders'),
};

// ============ KPI ============

export const kpiApi = {
    getSnapshots: (days?: number) =>
        factoryApi.get('/kpi/snapshots', { params: { days } }),

    getComparison: () =>
        factoryApi.get('/kpi/comparison'),

    createSnapshot: () =>
        factoryApi.post('/kpi/snapshot'),
};

// ============ BATCHES ============

export const batchApi = {
    getAll: (filters?: { status?: string; priority?: string }) =>
        factoryApi.get('/batches', { params: filters }),

    getOne: (id: string) =>
        factoryApi.get(`/batches/${id}`),

    create: (data: any) =>
        factoryApi.post('/batches', data),

    update: (id: string, data: any) =>
        factoryApi.patch(`/batches/${id}`, data),

    updateStatus: (id: string, status: string) =>
        factoryApi.patch(`/batches/${id}/status`, { status }),

    // Stage production entry
    getProgress: (id: string) =>
        factoryApi.get(`/batches/${id}/progress`),

    recordStage: (id: string, stageName: string, data: any) =>
        factoryApi.post(`/batches/${id}/stages/${stageName}`, data),

    getStageHistory: (id: string, stageName?: string) =>
        factoryApi.get(`/batches/${id}/stages`, { params: { stageName } }),
};

// ============ MACHINES ============

export const machineApi = {
    getAll: () =>
        factoryApi.get('/machines'),

    getOne: (id: string) =>
        factoryApi.get(`/machines/${id}`),

    getOEE: (id: string, period?: string) =>
        factoryApi.get(`/machines/${id}/oee`, { params: { period } }),

    getStatus: (id: string) =>
        factoryApi.get(`/machines/${id}/status`),

    updateStatus: (id: string, status: string) =>
        factoryApi.patch(`/machines/${id}/status`, { status }),

    logMaintenance: (id: string, data: any) =>
        factoryApi.post(`/machines/${id}/maintenance`, data),

    sendHeartbeat: (id: string) =>
        factoryApi.post(`/machines/${id}/heartbeat`),
};

// ============ ORDERS ============

export const orderApi = {
    getAll: (filters?: { status?: string; customerId?: string }) =>
        factoryApi.get('/orders', { params: filters }),

    getOne: (id: string) =>
        factoryApi.get(`/orders/${id}`),

    create: (data: any) =>
        factoryApi.post('/orders', data),

    update: (id: string, data: any) =>
        factoryApi.patch(`/orders/${id}`, data),

    updateStatus: (id: string, status: string) =>
        factoryApi.patch(`/orders/${id}/status`, { status }),

    getUrgent: () =>
        factoryApi.get('/orders/urgent'),
};

// ============ INVENTORY ============

export const inventoryApi = {
    // Parts inventory
    getParts: (filters?: { lowStock?: boolean }) =>
        factoryApi.get('/inventory/parts', { params: filters }),

    getPartStock: (partId: string) =>
        factoryApi.get(`/inventory/parts/${partId}`),

    adjustStock: (partId: string, data: { quantity: number; reason: string }) =>
        factoryApi.post(`/inventory/parts/${partId}/adjust`, data),

    // Reels inventory
    getReels: (filters?: { status?: string; gsm?: number; bf?: number }) =>
        factoryApi.get('/reels', { params: filters }),

    getReelSummary: () =>
        factoryApi.get('/reels/summary'),

    stockOutReel: (reelId: string, data: any) =>
        factoryApi.post(`/reels/${reelId}/stock-out`, data),

    // Alerts
    getAlerts: () =>
        factoryApi.get('/inventory/alerts'),

    getLowStockParts: () =>
        factoryApi.get('/inventory/low-stock'),
};

// ============ CUSTOMERS ============

export const customerApi = {
    getAll: (filters?: { tier?: string; status?: string }) =>
        factoryApi.get('/customers', { params: filters }),

    getOne: (id: string) =>
        factoryApi.get(`/customers/${id}`),

    create: (data: any) =>
        factoryApi.post('/customers', data),

    update: (id: string, data: any) =>
        factoryApi.patch(`/customers/${id}`, data),

    getOrders: (id: string) =>
        factoryApi.get(`/customers/${id}/orders`),
};

// ============ DISPATCH ============

export const dispatchApi = {
    getPending: () =>
        factoryApi.get('/dispatch/pending'),

    getHistory: (filters?: { startDate?: string; endDate?: string }) =>
        factoryApi.get('/dispatch/history', { params: filters }),

    create: (data: any) =>
        factoryApi.post('/dispatch', data),

    getOne: (id: string) =>
        factoryApi.get(`/dispatch/${id}`),

    updateStatus: (id: string, status: string) =>
        factoryApi.patch(`/dispatch/${id}/status`, { status }),
};

// ============ QUALITY CONTROL ============

export const qcApi = {
    getInspections: (batchId?: string) =>
        factoryApi.get('/qc/inspections', { params: { batchId } }),

    createInspection: (data: any) =>
        factoryApi.post('/qc/inspections', data),

    getDefects: (batchId?: string) =>
        factoryApi.get('/qc/defects', { params: { batchId } }),

    logDefect: (data: any) =>
        factoryApi.post('/qc/defects', data),

    getMetrics: () =>
        factoryApi.get('/qc/metrics'),
};

// ============ SHIFT HANDOVER ============

export const shiftApi = {
    getCurrent: () =>
        factoryApi.get('/shifts/current'),

    getHandovers: (filters?: { date?: string }) =>
        factoryApi.get('/shifts/handovers', { params: filters }),

    createHandover: (data: any) =>
        factoryApi.post('/shifts/handover', data),

    acknowledgeHandover: (id: string) =>
        factoryApi.post(`/shifts/handover/${id}/acknowledge`),
};

export default factoryApi;
