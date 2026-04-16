import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { createApiService, ApiResponse, PaginatedResponse } from '@/services/api';
import { toast } from 'sonner';

// Query key factory for consistent cache management
export const queryKeys = {
    parts: {
        all: ['parts'] as const,
        lists: () => [...queryKeys.parts.all, 'list'] as const,
        list: (filters: Record<string, any>) => [...queryKeys.parts.lists(), filters] as const,
        details: () => [...queryKeys.parts.all, 'detail'] as const,
        detail: (id: string) => [...queryKeys.parts.details(), id] as const,
    },
    customers: {
        all: ['customers'] as const,
        lists: () => [...queryKeys.customers.all, 'list'] as const,
        list: (filters: Record<string, any>) => [...queryKeys.customers.lists(), filters] as const,
        details: () => [...queryKeys.customers.all, 'detail'] as const,
        detail: (id: string) => [...queryKeys.customers.details(), id] as const,
    },
    suppliers: {
        all: ['suppliers'] as const,
        lists: () => [...queryKeys.suppliers.all, 'list'] as const,
        list: (filters: Record<string, any>) => [...queryKeys.suppliers.lists(), filters] as const,
        details: () => [...queryKeys.suppliers.all, 'detail'] as const,
        detail: (id: string) => [...queryKeys.suppliers.details(), id] as const,
    },
    purchaseOrders: {
        all: ['purchaseOrders'] as const,
        lists: () => [...queryKeys.purchaseOrders.all, 'list'] as const,
        list: (filters: Record<string, any>) => [...queryKeys.purchaseOrders.lists(), filters] as const,
        details: () => [...queryKeys.purchaseOrders.all, 'detail'] as const,
        detail: (id: string) => [...queryKeys.purchaseOrders.details(), id] as const,
    },
    reels: {
        all: ['reels'] as const,
        lists: () => [...queryKeys.reels.all, 'list'] as const,
        list: (filters: Record<string, any>) => [...queryKeys.reels.lists(), filters] as const,
        details: () => [...queryKeys.reels.all, 'detail'] as const,
        detail: (id: string) => [...queryKeys.reels.details(), id] as const,
    },
};

// Generic CRUD hooks factory
export function createCrudHooks<T extends { id: string }>(
    entityName: string,
    endpoint: string,
    queryKey: typeof queryKeys.parts
) {
    const api = createApiService<T>(endpoint);

    // List hook with filters
    const useList = (
        filters: Record<string, any> = {},
        options?: Omit<UseQueryOptions<PaginatedResponse<T>>, 'queryKey' | 'queryFn'>
    ) => {
        return useQuery({
            queryKey: queryKey.list(filters),
            queryFn: () => api.getAll(filters),
            ...options,
        });
    };

    // Single item hook
    const useDetail = (
        id: string,
        options?: Omit<UseQueryOptions<ApiResponse<T>>, 'queryKey' | 'queryFn'>
    ) => {
        return useQuery({
            queryKey: queryKey.detail(id),
            queryFn: () => api.getById(id),
            enabled: !!id,
            ...options,
        });
    };

    // Create mutation
    const useCreate = (
        options?: Omit<UseMutationOptions<ApiResponse<T>, Error, Omit<T, 'id'>>, 'mutationFn'>
    ) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (data: Omit<T, 'id'>) => api.create(data),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: queryKey.lists() });
                toast.success(`${entityName} created successfully`);
            },
            onError: (error) => {
                toast.error(`Failed to create ${entityName.toLowerCase()}`);
                console.error(error);
            },
            ...options,
        });
    };

    // Update mutation
    const useUpdate = (
        options?: Omit<UseMutationOptions<ApiResponse<T>, Error, { id: string; data: Partial<T> }>, 'mutationFn'>
    ) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<T> }) => api.update(id, data),
            onSuccess: (_, { id }) => {
                queryClient.invalidateQueries({ queryKey: queryKey.lists() });
                queryClient.invalidateQueries({ queryKey: queryKey.detail(id) });
                toast.success(`${entityName} updated successfully`);
            },
            onError: (error) => {
                toast.error(`Failed to update ${entityName.toLowerCase()}`);
                console.error(error);
            },
            ...options,
        });
    };

    // Delete mutation
    const useDelete = (
        options?: Omit<UseMutationOptions<ApiResponse<null>, Error, string>, 'mutationFn'>
    ) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (id: string) => api.delete(id),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: queryKey.lists() });
                toast.success(`${entityName} deleted successfully`);
            },
            onError: (error) => {
                toast.error(`Failed to delete ${entityName.toLowerCase()}`);
                console.error(error);
            },
            ...options,
        });
    };

    // Bulk delete mutation
    const useBulkDelete = (
        options?: Omit<UseMutationOptions<ApiResponse<null>, Error, string[]>, 'mutationFn'>
    ) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (ids: string[]) => api.bulkDelete(ids),
            onSuccess: (_, ids) => {
                queryClient.invalidateQueries({ queryKey: queryKey.lists() });
                toast.success(`${ids.length} ${entityName.toLowerCase()}(s) deleted`);
            },
            onError: (error) => {
                toast.error(`Failed to delete ${entityName.toLowerCase()}s`);
                console.error(error);
            },
            ...options,
        });
    };

    // Import mutation
    const useImport = (
        options?: Omit<UseMutationOptions<ApiResponse<{ imported: number; errors: string[] }>, Error, File>, 'mutationFn'>
    ) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (file: File) => api.import(file),
            onSuccess: (response) => {
                queryClient.invalidateQueries({ queryKey: queryKey.lists() });
                toast.success(`Imported ${response.data.imported} ${entityName.toLowerCase()}(s)`);
                if (response.data.errors.length > 0) {
                    toast.warning(`${response.data.errors.length} errors during import`);
                }
            },
            onError: (error) => {
                toast.error(`Failed to import ${entityName.toLowerCase()}s`);
                console.error(error);
            },
            ...options,
        });
    };

    // Export function (not a hook since it's a one-time action)
    const exportData = async (filters?: Record<string, any>) => {
        try {
            const blob = await api.export(filters);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${entityName.toLowerCase()}s_export.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('Export completed');
        } catch (error) {
            toast.error('Export failed');
            console.error(error);
        }
    };

    return {
        useList,
        useDetail,
        useCreate,
        useUpdate,
        useDelete,
        useBulkDelete,
        useImport,
        exportData,
    };
}

// Pre-configured hooks for each entity
export const partsApi = createCrudHooks('Part', '/parts', queryKeys.parts);
export const customersApi = createCrudHooks('Customer', '/customers', queryKeys.customers);
export const suppliersApi = createCrudHooks('Supplier', '/suppliers', queryKeys.suppliers);
export const purchaseOrdersApi = createCrudHooks('Purchase Order', '/purchase-orders', queryKeys.purchaseOrders);
export const reelsApi = createCrudHooks('Reel', '/reels', queryKeys.reels);
