import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with defaults
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Token expired - redirect to login
            localStorage.removeItem('auth_token');
            window.location.href = '/auth';
        }
        return Promise.reject(error);
    }
);

// Generic API response type
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    errors?: Record<string, string[]>;
}

// Paginated response type
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

// Generic CRUD operations
export const createApiService = <T extends { id: string }>(endpoint: string) => ({
    // Get all with optional filters
    getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<T>> => {
        const response = await apiClient.get(endpoint, { params });
        return response.data;
    },

    // Get single by ID
    getById: async (id: string): Promise<ApiResponse<T>> => {
        const response = await apiClient.get(`${endpoint}/${id}`);
        return response.data;
    },

    // Create new
    create: async (data: Omit<T, 'id'>): Promise<ApiResponse<T>> => {
        const response = await apiClient.post(endpoint, data);
        return response.data;
    },

    // Update existing
    update: async (id: string, data: Partial<T>): Promise<ApiResponse<T>> => {
        const response = await apiClient.put(`${endpoint}/${id}`, data);
        return response.data;
    },

    // Delete
    delete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(`${endpoint}/${id}`);
        return response.data;
    },

    // Bulk delete
    bulkDelete: async (ids: string[]): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(`${endpoint}/bulk-delete`, { ids });
        return response.data;
    },

    // Export to Excel
    export: async (params?: Record<string, any>): Promise<Blob> => {
        const response = await apiClient.get(`${endpoint}/export`, {
            params,
            responseType: 'blob',
        });
        return response.data;
    },

    // Import from Excel
    import: async (file: File): Promise<ApiResponse<{ imported: number; errors: string[] }>> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post(`${endpoint}/import`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
});

// Export the client for custom requests
export { apiClient };
export default apiClient;
