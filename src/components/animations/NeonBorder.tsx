import { motion } from "framer-motion";
import React from "react";

interface NeonBorderProps {
    children: React.ReactNode;
    className?: string;
    color?: "gold" | "red" | "white";
    animated?: boolean;
    intensity?: "low" | "medium" | "high";
}

const NeonBorder = ({
    children,
    className = "",
    color = "gold",
    animated = true,
    intensity = "medium",
}: NeonBorderProps) => {
    const colorMap = {
        gold: {
            border: "hsl(var(--neural-gold))",
            glow: "hsl(var(--neural-gold))",
            secondary: "hsl(var(--crown-gold))",
        },
        red: {
            border: "hsl(var(--signal-red))",
            glow: "hsl(var(--signal-red))",
            secondary: "hsl(var(--power-red))",
        },
        white: {
            border: "hsl(45 10% 96%)",
            glow: "hsl(45 10% 96%)",
            secondary: "hsl(0 0% 80%)",
        },
    };

    const intensityMap = {
        low: { blur: "10px", spread: "2px", opacity: 0.3 },
        medium: { blur: "20px", spread: "4px", opacity: 0.5 },
        high: { blur: "30px", spread: "6px", opacity: 0.7 },
    };

    const colors = colorMap[color];
    const glowConfig = intensityMap[intensity];

    return (
        <motion.div
            className={`relative ${className}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* Animated glow border */}
            <motion.div
                className="absolute -inset-[2px] rounded-xl pointer-events-none"
                style={{
                    background: `conic-gradient(from 0deg, ${colors.border}, ${colors.secondary}, ${colors.border})`,
                    filter: `blur(${glowConfig.blur})`,
                    opacity: glowConfig.opacity,
                }}
                animate={
                    animated
                        ? {
                            rotate: [0, 360],
                        }
                        : undefined
                }
                transition={
                    animated
                        ? {
                            duration: 8,
                            repeat: Infinity,
                            ease: "linear",
                        }
                        : undefined
                }
            />

            {/* Static border */}
            <div
                className="absolute -inset-px rounded-xl pointer-events-none"
                style={{
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 0 ${glowConfig.spread} ${colors.glow}`,
                    opacity: glowConfig.opacity * 1.5,
                }}
            />

            {/* Content container */}
            <div className="relative z-10 rounded-xl overflow-hidden bg-arc-black">
                {children}
            </div>
        </motion.div>
    );
};

export default NeonBorder;
