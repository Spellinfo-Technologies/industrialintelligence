import React, { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface FormSectionProps {
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    children: ReactNode;
    color?: "primary" | "warning" | "success" | "danger" | "info" | "purple" | "green" | "orange" | "blue" | "pink" | "red" | "cyan" | "gray" | "gold";
    collapsible?: boolean;
    defaultOpen?: boolean;
    sectionNumber?: number;
    variant?: "gradient" | "border" | "minimal";
    className?: string;
}

// Color configurations matching Laravel premium-section-header pattern
const colorConfig = {
    // Laravel-style semantic colors
    primary: {
        gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        border: "border-blue-500/40",
        bg: "bg-blue-500/10",
        text: "text-blue-400",
        iconBg: "bg-blue-500/20",
    },
    warning: {
        gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        border: "border-yellow-500/40",
        bg: "bg-yellow-500/10",
        text: "text-yellow-400",
        iconBg: "bg-yellow-500/20",
    },
    success: {
        gradient: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
        border: "border-green-500/40",
        bg: "bg-green-500/10",
        text: "text-green-400",
        iconBg: "bg-green-500/20",
    },
    danger: {
        gradient: "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)",
        border: "border-red-500/40",
        bg: "bg-red-500/10",
        text: "text-red-400",
        iconBg: "bg-red-500/20",
    },
    info: {
        gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        border: "border-cyan-500/40",
        bg: "bg-cyan-500/10",
        text: "text-cyan-400",
        iconBg: "bg-cyan-500/20",
    },
    // Extended palette
    purple: {
        gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        border: "border-purple-500/40",
        bg: "bg-purple-500/10",
        text: "text-purple-400",
        iconBg: "bg-purple-500/20",
    },
    green: {
        gradient: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
        border: "border-green-500/40",
        bg: "bg-green-500/10",
        text: "text-green-400",
        iconBg: "bg-green-500/20",
    },
    orange: {
        gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        border: "border-orange-500/40",
        bg: "bg-orange-500/10",
        text: "text-orange-400",
        iconBg: "bg-orange-500/20",
    },
    blue: {
        gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        border: "border-blue-500/40",
        bg: "bg-blue-500/10",
        text: "text-blue-400",
        iconBg: "bg-blue-500/20",
    },
    pink: {
        gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
        border: "border-pink-500/40",
        bg: "bg-pink-500/10",
        text: "text-pink-400",
        iconBg: "bg-pink-500/20",
    },
    red: {
        gradient: "linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)",
        border: "border-red-500/40",
        bg: "bg-red-500/10",
        text: "text-red-400",
        iconBg: "bg-red-500/20",
    },
    cyan: {
        gradient: "linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)",
        border: "border-cyan-500/40",
        bg: "bg-cyan-500/10",
        text: "text-cyan-400",
        iconBg: "bg-cyan-500/20",
    },
    gray: {
        gradient: "linear-gradient(135deg, #6c757d 0%, #495057 100%)",
        border: "border-gray-500/40",
        bg: "bg-gray-500/10",
        text: "text-gray-400",
        iconBg: "bg-gray-500/20",
    },
    gold: {
        gradient: "linear-gradient(135deg, hsl(var(--crown-gold)) 0%, hsl(var(--neural-gold)) 100%)",
        border: "border-neural-gold/40",
        bg: "bg-neural-gold/10",
        text: "text-neural-gold",
        iconBg: "bg-neural-gold/20",
    },
};

export function FormSection({
    title,
    subtitle,
    icon,
    children,
    color = "primary",
    collapsible = false,
    defaultOpen = true,
    sectionNumber,
    variant = "gradient",
    className = "",
}: FormSectionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const config = colorConfig[color];

    // Gradient variant (matches Laravel premium-section-header)
    if (variant === "gradient") {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`premium-section premium-section-animated rounded-xl overflow-hidden border border-border/30 bg-card shadow-sm mb-3 ${className}`}
            >
                {/* Premium Section Header - matches Laravel */}
                <div
                    className={`premium-section-header px-4 py-3 flex items-center gap-3 text-white ${collapsible ? "cursor-pointer hover:brightness-110 transition-all" : ""}`}
                    style={{ background: config.gradient }}
                    onClick={() => collapsible && setIsOpen(!isOpen)}
                >
                    {/* Icon Container */}
                    {icon && (
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-inner">
                            {icon}
                        </div>
                    )}

                    {/* Title with Section Number */}
                    <div className="flex-1 min-w-0">
                        <h6 className="mb-0 font-bold text-sm flex items-center gap-2">
                            {sectionNumber !== undefined && (
                                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/25 text-[10px] font-bold">
                                    {sectionNumber}
                                </span>
                            )}
                            <span className="truncate">{sectionNumber !== undefined ? `. ${title}` : title}</span>
                        </h6>
                        {subtitle && (
                            <small className="opacity-80 text-xs block truncate">{subtitle}</small>
                        )}
                    </div>

                    {/* Collapse Toggle */}
                    {collapsible && (
                        <motion.div
                            animate={{ rotate: isOpen ? 0 : -90 }}
                            transition={{ duration: 0.2 }}
                            className="flex-shrink-0"
                        >
                            <ChevronDown className="w-5 h-5 opacity-70" />
                        </motion.div>
                    )}
                </div>

                {/* Premium Section Body */}
                <AnimatePresence initial={false}>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="premium-section-body"
                        >
                            <div className="p-4">{children}</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        );
    }

    // Border variant (lightweight)
    if (variant === "border") {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-xl overflow-hidden border-l-4 ${config.border} ${config.bg} mb-3 ${className}`}
            >
                <div
                    className={`px-4 py-3 flex items-center gap-3 ${collapsible ? "cursor-pointer" : ""}`}
                    onClick={() => collapsible && setIsOpen(!isOpen)}
                >
                    {icon && (
                        <div className={`w-8 h-8 rounded-lg ${config.iconBg} flex items-center justify-center`}>
                            <span className={config.text}>{icon}</span>
                        </div>
                    )}
                    <div className="flex-1">
                        <h6 className={`font-bold text-sm ${config.text}`}>
                            {sectionNumber !== undefined && `${sectionNumber}. `}{title}
                        </h6>
                        {subtitle && <small className="text-muted-foreground text-xs">{subtitle}</small>}
                    </div>
                    {collapsible && (
                        <motion.div animate={{ rotate: isOpen ? 0 : -90 }} transition={{ duration: 0.2 }}>
                            <ChevronDown className={`w-5 h-5 ${config.text} opacity-70`} />
                        </motion.div>
                    )}
                </div>
                <AnimatePresence initial={false}>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="px-4 pb-4">{children}</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        );
    }

    // Minimal variant
    return (
        <div className={`mb-4 ${className}`}>
            <div
                className={`pb-2 mb-3 border-b border-border/30 flex items-center gap-2 ${collapsible ? "cursor-pointer" : ""}`}
                onClick={() => collapsible && setIsOpen(!isOpen)}
            >
                {icon && <span className={config.text}>{icon}</span>}
                <h6 className={`font-semibold text-sm ${config.text}`}>
                    {sectionNumber !== undefined && `${sectionNumber}. `}{title}
                </h6>
                {subtitle && <span className="text-muted-foreground text-xs">— {subtitle}</span>}
                {collapsible && (
                    <motion.div animate={{ rotate: isOpen ? 0 : -90 }} className="ml-auto">
                        <ChevronDown className={`w-4 h-4 ${config.text}`} />
                    </motion.div>
                )}
            </div>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Form input components that match Laravel blade styling
export function FormGroup({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={`grid gap-4 ${className}`}>{children}</div>;
}

export function FormRow({
    children,
    cols = 4,
    gap = 4,
}: {
    children: ReactNode;
    cols?: 2 | 3 | 4 | 5 | 6 | 8 | 12;
    gap?: 1 | 2 | 3 | 4;
}) {
    const colsClass = {
        2: "grid-cols-1 md:grid-cols-2",
        3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
        5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-5",
        6: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
        8: "grid-cols-2 md:grid-cols-4 lg:grid-cols-8",
        12: "grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-12",
    };

    const gapClass = {
        1: "gap-1",
        2: "gap-2",
        3: "gap-3",
        4: "gap-4",
    };

    return <div className={`grid ${colsClass[cols]} ${gapClass[gap]} mb-3`}>{children}</div>;
}

export function FormField({
    label,
    required = false,
    children,
    hint,
    error,
    icon,
    className = "",
}: {
    label: string;
    required?: boolean;
    children: ReactNode;
    hint?: string;
    error?: string;
    icon?: ReactNode;
    className?: string;
}) {
    return (
        <div className={`form-group space-y-1.5 ${className}`}>
            <label className="form-label premium-label text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                {icon && <span className="text-neural-gold">{icon}</span>}
                {label}
                {required && <span className="text-signal-red">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-[10px] text-muted-foreground/70">{hint}</p>}
            {error && <p className="text-[10px] text-signal-red">{error}</p>}
        </div>
    );
}

export function InputWithUnit({
    unit,
    ...inputProps
}: React.InputHTMLAttributes<HTMLInputElement> & { unit: string }) {
    return (
        <div className="input-group relative flex">
            <input
                {...inputProps}
                className="form-control premium-input flex-1 h-9 px-3 rounded-l-lg border border-r-0 border-input bg-background text-sm focus:outline-none focus:border-neural-gold/60 focus:ring-1 focus:ring-neural-gold/30"
            />
            <span className="input-group-text h-9 px-2 flex items-center rounded-r-lg border border-input bg-muted text-[10px] text-muted-foreground font-medium">
                {unit}
            </span>
        </div>
    );
}

export function ReadOnlyField({
    label,
    value,
    icon,
    variant = "default",
}: {
    label: string;
    value: React.ReactNode;
    icon?: ReactNode;
    variant?: "default" | "info" | "warning" | "success";
}) {
    const variantClasses = {
        default: "bg-muted/50 border-border/30 text-foreground",
        info: "bg-blue-500/10 border-blue-500/30 text-blue-400",
        warning: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
        success: "bg-green-500/10 border-green-500/30 text-green-400",
    };

    return (
        <div className="space-y-1.5">
            <label className="text-[10px] text-muted-foreground flex items-center gap-1.5 uppercase tracking-wide">
                {icon && <span className="text-neural-gold">{icon}</span>}
                {label}
            </label>
            <div className={`premium-readonly p-2 rounded-lg border text-sm font-medium text-center ${variantClasses[variant]}`}>
                {value || <span className="text-muted-foreground/50">—</span>}
            </div>
        </div>
    );
}

export function CalculatedField({
    label,
    value,
    icon,
    highlight = false,
    variant = "info",
}: {
    label: string;
    value: React.ReactNode;
    icon?: ReactNode;
    highlight?: boolean;
    variant?: "info" | "warning" | "success" | "danger";
}) {
    const variantClasses = {
        info: "bg-blue-500/10 border-blue-500/30 text-blue-400",
        warning: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
        success: "bg-green-500/10 border-green-500/30 text-green-400",
        danger: "bg-red-500/10 border-red-500/30 text-red-400",
    };

    return (
        <div className="space-y-1.5">
            <label className="text-[10px] text-muted-foreground flex items-center gap-1.5 uppercase tracking-wide">
                {icon && <span className="text-neural-gold">{icon}</span>}
                {label}
            </label>
            <div
                className={`premium-calculated p-2 rounded-lg border text-sm font-bold text-center ${highlight
                        ? "bg-neural-gold/10 border-neural-gold/30 text-neural-gold"
                        : variantClasses[variant]
                    }`}
            >
                {value || "—"}
            </div>
        </div>
    );
}

// Premium subsection for nested groupings (matches Laravel .premium-subsection)
export function FormSubsection({
    title,
    children,
    className = "",
}: {
    title?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`premium-subsection p-3 rounded-lg bg-muted/30 border border-border/20 mb-3 ${className}`}>
            {title && (
                <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-2 pb-1 border-b border-border/20">
                    {title}
                </div>
            )}
            {children}
        </div>
    );
}

export default FormSection;
