import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "gold" | "red" | "premium";
  hoverEffect?: boolean;
  innerGlow?: boolean;
}

const GlassCard = ({
  children,
  className = "",
  variant = "default",
  hoverEffect = true,
  innerGlow = false,
}: GlassCardProps) => {
  const variants = {
    default: "glass-card",
    gold: "glass-card-gold",
    red: "glass-card-red",
    premium: "glass-card-premium",
  };

  return (
    <motion.div
      className={`
        relative overflow-hidden rounded-xl
        ${variants[variant]}
        ${innerGlow ? "card-inner-glow" : ""}
        ${className}
      `}
      whileHover={hoverEffect ? {
        y: -4,
        transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }
      } : undefined}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Glass shine overlay */}
      <div className="absolute inset-0 bg-glass-shine pointer-events-none" />

      {/* Premium gold accent line at top */}
      {variant === "premium" && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neural-gold/50 to-transparent" />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

export default GlassCard;