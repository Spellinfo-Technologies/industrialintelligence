import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, Check, X, Info, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Dialog types
type DialogType = 'confirm' | 'delete' | 'warning' | 'info';

interface DialogOptions {
    title: string;
    message: string | ReactNode;
    type?: DialogType;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void | Promise<void>;
    onCancel?: () => void;
    dangerous?: boolean;
}

interface DialogContextType {
    showDialog: (options: DialogOptions) => Promise<boolean>;
    confirm: (message: string, title?: string) => Promise<boolean>;
    confirmDelete: (itemName: string) => Promise<boolean>;
    warning: (message: string, title?: string) => Promise<boolean>;
}

const DialogContext = createContext<DialogContextType | null>(null);

const typeConfig: Record<DialogType, { icon: React.ReactNode; color: string; bgColor: string }> = {
    confirm: {
        icon: <HelpCircle className="w-6 h-6" />,
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/20',
    },
    delete: {
        icon: <Trash2 className="w-6 h-6" />,
        color: 'text-signal-red',
        bgColor: 'bg-signal-red/20',
    },
    warning: {
        icon: <AlertTriangle className="w-6 h-6" />,
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/20',
    },
    info: {
        icon: <Info className="w-6 h-6" />,
        color: 'text-neural-gold',
        bgColor: 'bg-neural-gold/20',
    },
};

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<DialogOptions | null>(null);
    const [resolveRef, setResolveRef] = useState<((value: boolean) => void) | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const showDialog = useCallback((opts: DialogOptions): Promise<boolean> => {
        setOptions(opts);
        setIsOpen(true);
        return new Promise((resolve) => {
            setResolveRef(() => resolve);
        });
    }, []);

    const handleConfirm = async () => {
        if (options?.onConfirm) {
            setIsLoading(true);
            try {
                await options.onConfirm();
            } finally {
                setIsLoading(false);
            }
        }
        setIsOpen(false);
        resolveRef?.(true);
    };

    const handleCancel = () => {
        options?.onCancel?.();
        setIsOpen(false);
        resolveRef?.(false);
    };

    const confirm = useCallback((message: string, title = 'Confirm Action') =>
        showDialog({ title, message, type: 'confirm' }), [showDialog]);

    const confirmDelete = useCallback((itemName: string) =>
        showDialog({
            title: 'Delete Confirmation',
            message: (
                <span>
                    Are you sure you want to delete <strong className="text-foreground">{itemName}</strong>?
                    <br />
                    <span className="text-signal-red text-sm">This action cannot be undone.</span>
                </span>
            ),
            type: 'delete',
            confirmText: 'Delete',
            dangerous: true,
        }), [showDialog]);

    const warning = useCallback((message: string, title = 'Warning') =>
        showDialog({ title, message, type: 'warning' }), [showDialog]);

    const config = options?.type ? typeConfig[options.type] : typeConfig.confirm;

    return (
        <DialogContext.Provider value={{ showDialog, confirm, confirmDelete, warning }}>
            {children}

            <AnimatePresence>
                {isOpen && options && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={handleCancel}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="relative w-full max-w-md bg-card border border-border/50 rounded-2xl shadow-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="p-6 pb-4">
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-xl ${config.bgColor}`}>
                                        <span className={config.color}>{config.icon}</span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-foreground">{options.title}</h3>
                                        <p className="mt-2 text-sm text-muted-foreground">{options.message}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 p-4 pt-2 bg-muted/30 border-t border-border/30">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleCancel}
                                    disabled={isLoading}
                                    className="flex-1"
                                >
                                    <X className="w-4 h-4 mr-2" />
                                    {options.cancelText || 'Cancel'}
                                </Button>
                                <Button
                                    type="button"
                                    variant={options.dangerous ? 'destructive' : 'default'}
                                    onClick={handleConfirm}
                                    disabled={isLoading}
                                    className={`flex-1 ${options.dangerous ? '' : 'bg-neural-gold hover:bg-neural-gold/90 text-black'}`}
                                >
                                    {isLoading ? (
                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                                    ) : (
                                        <Check className="w-4 h-4 mr-2" />
                                    )}
                                    {options.confirmText || 'Confirm'}
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DialogContext.Provider>
    );
}

export function useConfirmDialog() {
    const context = useContext(DialogContext);
    if (!context) {
        throw new Error('useConfirmDialog must be used within ConfirmDialogProvider');
    }
    return context;
}

export default ConfirmDialogProvider;
