import { toast } from 'sonner';
import { CheckCircle, XCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';

// Enhanced toast notifications with consistent styling
export const showToast = {
    success: (message: string, description?: string) => {
        toast.success(message, {
            description,
            icon: <CheckCircle className="w-5 h-5 text-green-400" />,
      className: 'bg-card border-green-500/30',
        });
    },

    error: (message: string, description?: string) => {
        toast.error(message, {
            description,
            icon: <XCircle className="w-5 h-5 text-signal-red" />,
      className: 'bg-card border-signal-red/30',
        });
    },

    warning: (message: string, description?: string) => {
        toast.warning(message, {
            description,
            icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
      className: 'bg-card border-yellow-500/30',
        });
    },

    info: (message: string, description?: string) => {
        toast.info(message, {
            description,
            icon: <Info className="w-5 h-5 text-neural-gold" />,
      className: 'bg-card border-neural-gold/30',
        });
    },

    loading: (message: string) => {
        return toast.loading(message, {
            icon: <Loader2 className="w-5 h-5 text-neural-gold animate-spin" />,
      className: 'bg-card border-neural-gold/30',
        });
    },

    promise: <T,>(
        promise: Promise<T>,
        messages: { loading: string; success: string; error: string }
    ) => {
        return toast.promise(promise, {
            loading: messages.loading,
            success: messages.success,
            error: messages.error,
        });
    },

    dismiss: (toastId?: string | number) => {
        toast.dismiss(toastId);
    },

    // Custom toast for form validation errors
    validationError: (errors: Record<string, string>) => {
        const errorList = Object.entries(errors)
            .slice(0, 3)
            .map(([field, msg]) => `• ${field}: ${msg}`)
            .join('\n');

        toast.error('Validation Error', {
            description: errorList + (Object.keys(errors).length > 3 ? '\n...and more' : ''),
            duration: 5000,
        });
    },

    // Custom toast for API errors
    apiError: (error: unknown) => {
        let message = 'An unexpected error occurred';

        if (error instanceof Error) {
            message = error.message;
        } else if (typeof error === 'object' && error !== null && 'response' in error) {
            const axiosError = error as { response?: { data?: { message?: string } } };
            message = axiosError.response?.data?.message || message;
        }

        toast.error('Error', { description: message });
    },

    // Toast for successful CRUD operations
    created: (entityName: string) => {
        showToast.success(`${entityName} Created`, `New ${entityName.toLowerCase()} has been added successfully.`);
    },

    updated: (entityName: string) => {
        showToast.success(`${entityName} Updated`, `${entityName} has been updated successfully.`);
    },

    deleted: (entityName: string) => {
        showToast.success(`${entityName} Deleted`, `${entityName} has been removed.`);
    },

    imported: (count: number, entityName: string) => {
        showToast.success('Import Complete', `${count} ${entityName.toLowerCase()}(s) imported successfully.`);
    },

    exported: (entityName: string) => {
        showToast.success('Export Complete', `${entityName} data exported to Excel.`);
    },
};

export default showToast;
