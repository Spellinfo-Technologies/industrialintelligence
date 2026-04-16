import axios, { AxiosInstance, AxiosError } from 'axios';

/**
 * Internal API Client for Revenue OS
 * 
 * Authenticated client for internal-os endpoints:
 * - Leads, CRM, Finance, Proposals, Retention, Demo, Expansion
 * - Auto-injects JWT token
 * - Handles token refresh on 401
 */

const INTERNAL_API_BASE = `${import.meta.env.VITE_API_URL || ''}/internal`;

// Token storage keys
const TOKEN_KEY = 'internal_token';
const REFRESH_TOKEN_KEY = 'internal_refresh_token';

// Create axios instance
const internalApi: AxiosInstance = axios.create({
    baseURL: INTERNAL_API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - inject token
internalApi.interceptors.request.use(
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
internalApi.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // If 401 and we haven't tried refreshing yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
                if (refreshToken) {
                    const response = await axios.post(`${INTERNAL_API_BASE}/auth/refresh`, {
                        refreshToken,
                    });

                    const { accessToken, refreshToken: newRefreshToken } = response.data;
                    localStorage.setItem(TOKEN_KEY, accessToken);
                    localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return internalApi(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed - clear tokens and redirect to login
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_TOKEN_KEY);
                window.location.href = '/internal/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// ============ AUTH ============

export const internalAuth = {
    login: async (email: string, password: string) => {
        const response = await internalApi.post('/auth/login', { email, password });
        const { accessToken, refreshToken, user, mfaRequired } = response.data;

        if (!mfaRequired) {
            localStorage.setItem(TOKEN_KEY, accessToken);
            localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        }

        return response.data;
    },

    verifyMfa: async (userId: string, token: string) => {
        const response = await internalApi.post('/auth/mfa/verify', { userId, token });
        const { accessToken, refreshToken } = response.data;
        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        window.location.href = '/internal/login';
    },

    getToken: () => localStorage.getItem(TOKEN_KEY),
    isAuthenticated: () => !!localStorage.getItem(TOKEN_KEY),
};

// ============ LEADS ============

export const leadsApi = {
    getAll: (filters?: { status?: string; minScore?: number }) =>
        internalApi.get('/leads', { params: filters }),

    getHot: () =>
        internalApi.get('/leads/hot'),

    getFunnel: () =>
        internalApi.get('/leads/funnel'),

    getIndustryBreakdown: () =>
        internalApi.get('/leads/industry-breakdown'),

    getOne: (id: string) =>
        internalApi.get(`/leads/${id}`),

    updateScore: (id: string) =>
        internalApi.post(`/leads/${id}/score`),

    getStakeholders: (id: string) =>
        internalApi.get(`/leads/${id}/stakeholders`),

    addStakeholder: (id: string, data: any) =>
        internalApi.post(`/leads/${id}/stakeholders`, data),

    trackSignal: (id: string, signalType: string, signalValue?: string) =>
        internalApi.post(`/leads/${id}/signals`, { signalType, signalValue }),

    getSignals: (id: string) =>
        internalApi.get(`/leads/${id}/signals`),

    create: (data: { name: string; company: string; email: string; phone?: string; industry?: string; source?: string }) =>
        internalApi.post('/leads', data),

    update: (id: string, data: any) =>
        internalApi.patch(`/leads/${id}`, data),

    qualify: (id: string) =>
        internalApi.post(`/leads/${id}/qualify`),

    sendNDA: (id: string) =>
        internalApi.post(`/leads/${id}/nda`),

    delete: (id: string) =>
        internalApi.delete(`/leads/${id}`),
};

// ============ CRM ============

export const crmApi = {
    getCompanies: (filters?: { status?: string; industry?: string }) =>
        internalApi.get('/crm/companies', { params: filters }),

    getCompany: (id: string) =>
        internalApi.get(`/crm/companies/${id}`),

    createCompany: (data: any) =>
        internalApi.post('/crm/companies', data),

    updateCompany: (id: string, data: any) =>
        internalApi.patch(`/crm/companies/${id}`, data),

    deleteCompany: (id: string) =>
        internalApi.delete(`/crm/companies/${id}`),

    getPipeline: () =>
        internalApi.get('/crm/pipeline'),

    getDeals: (companyId?: string) =>
        internalApi.get('/crm/deals', { params: { companyId } }),

    createDeal: (data: any) =>
        internalApi.post('/crm/deals', data),

    updateDeal: (id: string, data: any) =>
        internalApi.patch(`/crm/deals/${id}`, data),

    getActivities: (companyId: string) =>
        internalApi.get(`/crm/companies/${companyId}/activities`),

    logActivity: (companyId: string, data: any) =>
        internalApi.post(`/crm/companies/${companyId}/activities`, data),
};

// ============ PROPOSALS ============

export const proposalsApi = {
    getAll: (filters?: { status?: string; companyId?: string }) =>
        internalApi.get('/proposals', { params: filters }),

    getOne: (id: string) =>
        internalApi.get(`/proposals/${id}`),

    create: (data: any) =>
        internalApi.post('/proposals', data),

    send: (id: string) =>
        internalApi.post(`/proposals/${id}/send`),

    markViewed: (id: string) =>
        internalApi.post(`/proposals/${id}/viewed`),

    accept: (id: string) =>
        internalApi.post(`/proposals/${id}/accept`),

    getMetrics: (startDate: string, endDate: string) =>
        internalApi.get('/proposals/metrics', { params: { startDate, endDate } }),

    // Contracts
    getContracts: (filters?: { status?: string; expiringWithinDays?: number }) =>
        internalApi.get('/contracts', { params: filters }),

    createContract: (data: any) =>
        internalApi.post('/contracts', data),

    signContract: (id: string, signedBy: string, documentUrl?: string) =>
        internalApi.post(`/contracts/${id}/sign`, { signedBy, documentUrl }),

    activateContract: (id: string) =>
        internalApi.post(`/contracts/${id}/activate`),

    getContractValue: () =>
        internalApi.get('/contracts/value'),
};

// ============ FINANCE ============

export const financeApi = {
    getInvoices: (filters?: { status?: string }) =>
        internalApi.get('/finance/invoices', { params: filters }),

    getInvoice: (id: string) =>
        internalApi.get(`/finance/invoices/${id}`),

    createInvoice: (data: {
        customerId: string;
        items: Array<{ description: string; quantity: number; rate: number; amount: number }>;
        dueDate: string;
        notes?: string;
    }) => internalApi.post('/finance/invoices', data),

    updateInvoice: (id: string, data: any) =>
        internalApi.patch(`/finance/invoices/${id}`, data),

    getPayments: () =>
        internalApi.get('/finance/payments'),

    recordPayment: (data: {
        invoiceId: string;
        amount: number;
        paymentDate: string;
        paymentMode: string;
        reference?: string;
    }) => internalApi.post('/finance/payments', data),

    getDashboard: () =>
        internalApi.get('/finance/dashboard'),

    getAgingReport: () =>
        internalApi.get('/finance/aging'),
};

// ============ RETENTION ============

export const retentionApi = {
    getHealthDashboard: () =>
        internalApi.get('/retention/health'),

    getCompanyHealth: (companyId: string) =>
        internalApi.get(`/retention/${companyId}`),

    getQBRDue: () =>
        internalApi.get('/retention/qbr-due'),

    scheduleQBR: (companyId: string, data: { scheduledDate: string; notes?: string; agenda?: string; attendees?: string[] }) =>
        internalApi.post(`/retention/${companyId}/qbr`, data),
};

// ============ DEMO ============

export const demoApi = {
    getAll: (filters?: { status?: string }) =>
        internalApi.get('/demo', { params: filters }),

    getOne: (id: string) =>
        internalApi.get(`/demo/${id}`),

    schedule: (data: any) =>
        internalApi.post('/demo', data),

    update: (id: string, data: any) =>
        internalApi.patch(`/demo/${id}`, data),

    sendNDA: (id: string) =>
        internalApi.post(`/demo/${id}/nda`),

    complete: (id: string, outcome: string, notes?: string) =>
        internalApi.post(`/demo/${id}/complete`, { outcome, notes }),
};

// ============ EXPANSION ============

export const expansionApi = {
    getOpportunities: () =>
        internalApi.get('/expansion/opportunities'),

    analyzeCompany: (companyId: string) =>
        internalApi.get(`/expansion/${companyId}/analyze`),

    createFollowUp: (companyId: string) =>
        internalApi.post(`/expansion/${companyId}/follow-up`),

    logUpsell: (companyId: string, data: any) =>
        internalApi.post(`/expansion/${companyId}/upsell`, data),

    createUpsell: (companyId: string, data: { type: string; product: string; value: number; notes?: string }) =>
        internalApi.post(`/expansion/${companyId}/upsell`, data),

    getMetrics: () =>
        internalApi.get('/expansion/metrics'),
};

// ============ AI SALES ============

export const aiSalesApi = {
    generateEmail: (leadId: string, templateKey: string, language?: string) =>
        internalApi.post('/ai-sales/email', { leadId, templateKey, language }),

    generateWhatsApp: (leadId: string, templateKey: string, language?: string) =>
        internalApi.post('/ai-sales/whatsapp', { leadId, templateKey, language }),

    getROITalkingPoints: (industry: string) =>
        internalApi.get('/ai-sales/roi-points', { params: { industry } }),

    getMessageHistory: (leadId: string) =>
        internalApi.get(`/ai-sales/history/${leadId}`),
};

// ============ ANALYTICS ============

export const analyticsApi = {
    getRevenue: () =>
        internalApi.get('/analytics/revenue'),

    getPipelineValue: () =>
        internalApi.get('/analytics/pipeline'),

    getRecentActivity: (limit?: number) =>
        internalApi.get('/analytics/activity', { params: { limit } }),

    getConversionRates: () =>
        internalApi.get('/analytics/conversion'),
};

// ============ SUPPORT ============

export const supportApi = {
    getTickets: (filters?: { status?: string; severity?: string }) =>
        internalApi.get('/support/tickets', { params: filters }),

    getTicket: (id: string) =>
        internalApi.get(`/support/tickets/${id}`),

    createTicket: (data: { title: string; description: string; severity: string; crmCompanyId?: string }) =>
        internalApi.post('/support/tickets', data),

    updateTicket: (id: string, data: any) =>
        internalApi.patch(`/support/tickets/${id}`, data),

    assignTicket: (id: string, assignedToId: string) =>
        internalApi.patch(`/support/tickets/${id}/assign`, { assignedToId }),

    addComment: (id: string, content: string, isInternal?: boolean) =>
        internalApi.post(`/support/tickets/${id}/comments`, { content, isInternal }),

    getMetrics: (startDate?: string, endDate?: string) =>
        internalApi.get('/support/metrics', { params: { startDate, endDate } }),
};

// ============ BILLING ============

export const billingApi = {
    getSubscriptions: (filters?: { status?: string }) =>
        internalApi.get('/billing/subscriptions', { params: filters }),

    createSubscription: (data: any) =>
        internalApi.post('/billing/subscriptions', data),

    updateSubscriptionStatus: (id: string, status: string, reason?: string) =>
        internalApi.patch(`/billing/subscriptions/${id}/status`, { status, reason }),

    getInvoices: (filters?: { status?: string; overdue?: boolean }) =>
        internalApi.get('/billing/invoices', { params: filters }),

    createInvoice: (data: any) =>
        internalApi.post('/billing/invoices', data),

    markPaid: (id: string, paymentRef: string, paymentMethod: string) =>
        internalApi.patch(`/billing/invoices/${id}/pay`, { paymentRef, paymentMethod }),

    getRevenueMetrics: () =>
        internalApi.get('/billing/revenue'),
};

// ============ ABM (Account-Based Marketing) ============

export const abmApi = {
    getIndustries: () =>
        internalApi.get('/abm/industries'),

    getTemplate: (industry: string) =>
        internalApi.get(`/abm/template/${industry}`),

    getDemoScript: (industry: string) =>
        internalApi.get(`/abm/demo-script/${industry}`),

    getObjections: (industry: string) =>
        internalApi.get(`/abm/objections/${industry}`),

    getThoughtLeadership: (industry: string) =>
        internalApi.get(`/abm/thought-leadership/${industry}`),

    getCompanyBrief: (companyId: string) =>
        internalApi.get(`/abm/company-brief/${companyId}`),

    getLeadsByIndustry: () =>
        internalApi.get('/abm/leads/by-industry'),
};

export default internalApi;
