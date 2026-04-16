import React from "react";
import { motion } from "framer-motion";
import { LucideIcon, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SectionCardVariant = "gold" | "green" | "cyan" | "purple" | "red" | "blue" | "default";
export type SectionCardStyle = "gradient" | "minimal" | "border";

interface SectionCardProps {
    title: string;
    description?: string;
    icon?: LucideIcon;
    variant?: SectionCardVariant;
    headerStyle?: SectionCardStyle;
    children: React.ReactNode;
    className?: string;
    collapsible?: boolean;
    defaultCollapsed?: boolean;
}

// Color configurations for each variant
const variantColors = {
    gold: {
        gradient: "bg-gradient-to-r from-amber-600/90 via-yellow-500/80 to-orange-500/70",
        border: "border-l-neural-gold",
        accent: "text-neural-gold",
        bg: "bg-neural-gold/10",
    },
    green: {
        gradient: "bg-gradient-to-r from-emerald-500/90 via-green-400/80 to-teal-400/70",
        border: "border-l-green-500",
        accent: "text-green-400",
        bg: "bg-green-500/10",
    },
    cyan: {
        gradient: "bg-gradient-to-r from-cyan-500/90 via-sky-400/80 to-blue-400/70",
        border: "border-l-cyan-500",
        accent: "text-cyan-400",
        bg: "bg-cyan-500/10",
    },
    purple: {
        gradient: "bg-gradient-to-r from-purple-600/90 via-violet-500/80 to-fuchsia-500/70",
        border: "border-l-purple-500",
        accent: "text-purple-400",
        bg: "bg-purple-500/10",
    },
    red: {
        gradient: "bg-gradient-to-r from-red-600/90 via-rose-500/80 to-pink-500/70",
        border: "border-l-signal-red",
        accent: "text-signal-red",
        bg: "bg-signal-red/10",
    },
    blue: {
        gradient: "bg-gradient-to-r from-blue-600/90 via-indigo-500/80 to-violet-500/70",
        border: "border-l-blue-500",
        accent: "text-blue-400",
        bg: "bg-blue-500/10",
    },
    default: {
        gradient: "bg-gradient-to-r from-neutral-700/90 via-neutral-600/80 to-neutral-500/70",
        border: "border-l-muted-foreground",
        accent: "text-muted-foreground",
        bg: "bg-white/5",
    },
};

export const SectionCard = ({
    title,
    description,
    icon: Icon,
    variant = "gold",
    headerStyle = "gradient",
    children,
    className,
    collapsible = false,
    defaultCollapsed = false,
}: SectionCardProps) => {
    const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
    const colors = variantColors[variant];

    // Render header based on style
    const renderHeader = () => {
        const baseClasses = cn(
            "px-5 py-4 flex items-center gap-4",
            collapsible && "cursor-pointer transition-all"
        );

        if (headerStyle === "gradient") {
            // Full colorful gradient header
            return (
                <div
                    className={cn(baseClasses, colors.gradient, "hover:brightness-105")}
                    onClick={collapsible ? () => setIsCollapsed(!isCollapsed) : undefined}
                >
                    {Icon && (
                        <div className="p-2.5 rounded-lg bg-white/20">
                            <Icon className="w-5 h-5 text-white" />
                        </div>
                    )}
                    <div className="flex-1">
                        <h3 className="text-base font-bold text-white">{title}</h3>
                        {description && (
                            <p className="text-sm text-white/80">{description}</p>
                        )}
                    </div>
                    {collapsible && (
                        <motion.div
                            animate={{ rotate: isCollapsed ? -90 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-white"
                        >
                            <ChevronDown className="w-5 h-5" />
                        </motion.div>
                    )}
                </div>
            );
        }

        if (headerStyle === "minimal") {
            // Minimal with subtle background
            return (
                <div
                    className={cn(baseClasses, colors.bg, "hover:brightness-110")}
                    onClick={collapsible ? () => setIsCollapsed(!isCollapsed) : undefined}
                >
                    {Icon && (
                        <div className={cn("p-2 rounded-lg bg-white/5", colors.accent)}>
                            <Icon className="w-4 h-4" />
                        </div>
                    )}
                    <div className="flex-1">
                        <h3 className={cn("text-sm font-bold", colors.accent)}>{title}</h3>
                        {description && (
                            <p className="text-xs text-muted-foreground">{description}</p>
                        )}
                    </div>
                    {collapsible && (
                        <motion.div
                            animate={{ rotate: isCollapsed ? -90 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-muted-foreground"
                        >
                            <ChevronDown className="w-4 h-4" />
                        </motion.div>
                    )}
                </div>
            );
        }

        // Border style - just a left border accent
        return (
            <div
                className={cn(
                    baseClasses,
                    "border-l-4 bg-white/[0.02]",
                    colors.border,
                    "hover:bg-white/5"
                )}
                onClick={collapsible ? () => setIsCollapsed(!isCollapsed) : undefined}
            >
                {Icon && (
                    <Icon className={cn("w-5 h-5", colors.accent)} />
                )}
                <div className="flex-1">
                    <h3 className="text-sm font-semibold text-foreground">{title}</h3>
                    {description && (
                        <p className="text-xs text-muted-foreground">{description}</p>
                    )}
                </div>
                {collapsible && (
                    <motion.div
                        animate={{ rotate: isCollapsed ? -90 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-muted-foreground"
                    >
                        <ChevronDown className="w-4 h-4" />
                    </motion.div>
                )}
            </div>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className={cn(
                "rounded-xl overflow-hidden border border-white/5 bg-arc-black/50 backdrop-blur-sm",
                className
            )}
        >
            {renderHeader()}

            {/* Content */}
            <motion.div
                initial={false}
                animate={{
                    height: isCollapsed ? 0 : "auto",
                    opacity: isCollapsed ? 0 : 1,
                }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
            >
                <div className="p-5">
                    {children}
                </div>
            </motion.div>
        </motion.div>
    );
};

// Form field helper
interface FormFieldProps {
    label: string;
    required?: boolean;
    icon?: LucideIcon;
    children: React.ReactNode;
    className?: string;
}

export const FormField = ({ label, required, icon: Icon, children, className }: FormFieldProps) => (
    <div className={cn("space-y-2", className)}>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            {Icon && <Icon className="w-3 h-3" />}
            {label}
            {required && <span className="text-signal-red">*</span>}
        </label>
        {children}
    </div>
);

// Form grid helper
interface FormGridProps {
    columns?: 1 | 2 | 3 | 4;
    children: React.ReactNode;
    className?: string;
}

export const FormGrid = ({ columns = 2, children, className }: FormGridProps) => {
    const colsClass = {
        1: "grid-cols-1",
        2: "grid-cols-1 md:grid-cols-2",
        3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    };
    return <div className={cn("grid gap-4", colsClass[columns], className)}>{children}</div>;
};

export default SectionCard;
