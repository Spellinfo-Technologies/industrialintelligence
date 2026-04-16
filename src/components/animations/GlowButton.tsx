import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlowButtonProps {
  children: ReactNode;
  className?: string;
}

const GlowButton = ({ children, className = "" }: GlowButtonProps) => {
  return (
    <motion.div
      className={`relative ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Glow pulse effect */}
      <motion.div
        className="absolute inset-0 rounded-sm"
        style={{
          boxShadow: '0 0 0 0 hsl(var(--neural-gold) / 0.3)',
        }}
        animate={{
          boxShadow: [
            '0 0 0 0 hsl(var(--neural-gold) / 0)',
            '0 0 20px 3px hsl(var(--neural-gold) / 0.15)',
            '0 0 0 0 hsl(var(--neural-gold) / 0)',
          ],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      />
      {children}
    </motion.div>
  );
};

export default GlowButton;
