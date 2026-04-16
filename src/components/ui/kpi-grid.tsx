import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

export interface KPICardData {
    id: string;
    label: string;
    value: number | string;
    icon: LucideIcon;
    color: "purple" | "green" | "orange" | "blue" | "pink" | "red" | "cyan" | "gold" | "gray";
    prefix?: string;
    suffix?: string;
    progress?: number;
    details?: Array<{ label: string; value: string | number }>;
    animate?: boolean;
}

export interface KPIGridProps {
    cards: KPICardData[];
    columns?: 2 | 3 | 4 | 5 | 6 | 8 | 10;
}

// Gradient configurations matching Laravel analytics cards
const colorConfigs = {
    purple: {
        gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        bg: "rgba(102, 126, 234, 0.1)",
        text: "#667eea",
        progressBg: "rgba(102, 126, 234, 0.1)",
        progressFill: "linear-gradient(90deg, #667eea, #764ba2)",
    },
    green: {
        gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
        bg: "rgba(67, 233, 123, 0.1)",
        text: "#38f9d7",
        progressBg: "rgba(67, 233, 123, 0.1)",
        progressFill: "linear-gradient(90deg, #43e97b, #38f9d7)",
    },
    orange: {
        gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        bg: "rgba(245, 87, 108, 0.1)",
        text: "#f5576c",
        progressBg: "rgba(245, 87, 108, 0.1)",
        progressFill: "linear-gradient(90deg, #f093fb, #f5576c)",
    },
    blue: {
        gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        bg: "rgba(79, 172, 254, 0.1)",
        text: "#00f2fe",
        progressBg: "rgba(0, 242, 254, 0.1)",
        progressFill: "linear-gradient(90deg, #4facfe, #00f2fe)",
    },
    pink: {
        gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
        bg: "rgba(250, 112, 154, 0.1)",
        text: "#fa709a",
        progressBg: "rgba(250, 112, 154, 0.1)",
        progressFill: "linear-gradient(90deg, #fa709a, #fee140)",
    },
    red: {
        gradient: "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)",
        bg: "rgba(255, 107, 107, 0.1)",
        text: "#ee5a6f",
        progressBg: "rgba(255, 107, 107, 0.1)",
        progressFill: "linear-gradient(90deg, #ff6b6b, #ee5a6f)",
    },
    cyan: {
        gradient: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
        bg: "rgba(48, 207, 208, 0.1)",
        text: "#30cfd0",
        progressBg: "rgba(48, 207, 208, 0.1)",
        progressFill: "linear-gradient(90deg, #30cfd0, #330867)",
    },
    gold: {
        gradient: "linear-gradient(135deg, hsl(36 100% 55%) 0%, hsl(48 96% 53%) 100%)",
        bg: "rgba(232, 168, 56, 0.1)",
        text: "hsl(var(--neural-gold))",
        progressBg: "rgba(232, 168, 56, 0.1)",
        progressFill: "linear-gradient(90deg, hsl(36 100% 55%), hsl(48 96% 53%))",
    },
    gray: {
        gradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
        bg: "rgba(168, 237, 234, 0.1)",
        text: "#a8edea",
        progressBg: "rgba(168, 237, 234, 0.1)",
        progressFill: "linear-gradient(90deg, #a8edea, #fed6e3)",
    },
};

// Animated counter component
function AnimatedValue({
    value,
    prefix = "",
    suffix = "",
    animate = true,
}: {
    value: number | string;
    prefix?: string;
    suffix?: string;
    animate?: boolean;
}) {
    const [displayValue, setDisplayValue] = useState(0);
    const numericValue = typeof value === "number" ? value : parseFloat(value) || 0;

    useEffect(() => {
        if (!animate || typeof value !== "number") {
            setDisplayValue(numericValue);
            return;
        }

        const duration = 1000;
        const steps = 30;
        const stepValue = numericValue / steps;
        let currentStep = 0;

        const interval = setInterval(() => {
            currentStep++;
            setDisplayValue(Math.min(stepValue * currentStep, numericValue));
            if (currentStep >= steps) {
                clearInterval(interval);
                setDisplayValue(numericValue);
            }
        }, duration / steps);

        return () => clearInterval(interval);
    }, [value, animate, numericValue]);

    const formatValue = (val: number) => {
        if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
        if (Number.isInteger(val)) return val.toLocaleString();
        return val.toFixed(1);
    };

    return (
        <span>
            {prefix}
            {typeof value === "string" ? value : formatValue(displayValue)}
            {suffix}
        </span>
    );
}

export function KPICard({ card, index }: { card: KPICardData; index: number }) {
    const config = colorConfigs[card.color];
    const Icon = card.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="rounded-xl overflow-hidden border border-border/30 bg-card shadow-sm hover:shadow-md transition-shadow"
            style={{ background: config.bg }}
        >
            <div className="p-3">
                <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                        <div className="text-xl font-bold text-foreground truncate">
                            <AnimatedValue
                                value={card.value}
                                prefix={card.prefix}
                                suffix={card.suffix}
                                animate={card.animate !== false}
                            />
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{card.label}</div>
                    </div>
                    <Icon className="w-7 h-7 opacity-20" style={{ color: config.text }} />
                </div>

                {/* Progress bar */}
                {card.progress !== undefined && (
                    <div className="mt-2">
                        <div
                            className="h-1.5 rounded-full overflow-hidden"
                            style={{ background: config.progressBg }}
                        >
                            <motion.div
                                className="h-full rounded-full"
                                style={{ background: config.progressFill }}
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, card.progress)}%` }}
                                transition={{ duration: 0.8, delay: index * 0.05 + 0.3 }}
                            />
                        </div>
                    </div>
                )}

                {/* Details */}
                {card.details && card.details.length > 0 && (
                    <div className="mt-2 space-y-0.5">
                        {card.details.map((detail, i) => (
                            <div key={i} className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground truncate">{detail.label}:</span>
                                <span className="font-medium text-foreground">{detail.value}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export function KPIGrid({ cards, columns = 6 }: KPIGridProps) {
    const colsClass = {
        2: "grid-cols-2",
        3: "grid-cols-2 md:grid-cols-3",
        4: "grid-cols-2 md:grid-cols-4",
        5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
        6: "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
        8: "grid-cols-2 md:grid-cols-4 lg:grid-cols-8",
        10: "grid-cols-2 md:grid-cols-5 lg:grid-cols-10",
    };

    return (
        <div className={`grid ${colsClass[columns]} gap-3`}>
            {cards.map((card, index) => (
                <KPICard key={card.id} card={card} index={index} />
            ))}
        </div>
    );
}

export default KPIGrid;
