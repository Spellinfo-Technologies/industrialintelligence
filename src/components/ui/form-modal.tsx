import React, { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    mode?: "add" | "edit" | "view";
    children: ReactNode;
    onSubmit?: (e: React.FormEvent) => void;
    isSubmitting?: boolean;
    submitLabel?: string;
    size?: "md" | "lg" | "xl" | "full";
}

const sizeClasses = {
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
    full: "max-w-[95vw]",
};

export function FormModal({
    isOpen,
    onClose,
    title,
    subtitle,
    icon,
    mode = "add",
    children,
    onSubmit,
    isSubmitting = false,
    submitLabel,
    size = "xl",
}: FormModalProps) {
    const isViewMode = mode === "view";
    const defaultSubmitLabel = mode === "add" ? "Add" : mode === "edit" ? "Update" : "";

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-4 z-50 flex items-start justify-center overflow-y-auto pt-10"
                    >
                        <div
                            className={`w-full ${sizeClasses[size]} bg-card rounded-2xl shadow-2xl border border-border/50 overflow-hidden`}
                        >
                            {/* Header */}
                            <div className="sticky top-0 z-10 bg-gradient-to-r from-neural-gold/20 to-crown-gold/10 border-b border-border/30 px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {icon && (
                                            <div className="w-10 h-10 rounded-xl bg-neural-gold/20 flex items-center justify-center text-neural-gold">
                                                {icon}
                                            </div>
                                        )}
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">{title}</h2>
                                            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
                                        </div>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-2 rounded-lg hover:bg-background/50 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <form onSubmit={onSubmit}>
                                <div
                                    className="p-6 max-h-[70vh] overflow-y-auto"
                                    style={{
                                        background: "linear-gradient(180deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)",
                                    }}
                                >
                                    {children}
                                </div>

                                {/* Footer */}
                                {!isViewMode && (
                                    <div className="sticky bottom-0 bg-card border-t border-border/30 px-6 py-4 flex items-center justify-end gap-3">
                                        <Button type="button" variant="outline" onClick={onClose}>
                                            Cancel
                                        </Button>
                                        <Button type="submit" variant="gold" disabled={isSubmitting}>
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2" />
                                                    {submitLabel || defaultSubmitLabel}
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

export default FormModal;
