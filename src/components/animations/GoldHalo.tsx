import { motion } from "framer-motion";

interface GoldHaloProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

const GoldHalo = ({ className = "", size = "md", animated = true }: GoldHaloProps) => {
  const sizeConfig = {
    sm: { ring: 80, glow: 120 },
    md: { ring: 150, glow: 200 },
    lg: { ring: 250, glow: 350 },
  };

  const config = sizeConfig[size];

  return (
    <div className={`absolute pointer-events-none ${className}`}>
      {/* Outer glow */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: config.glow,
          height: config.glow,
          background: `radial-gradient(circle, hsl(47 98% 50% / 0.08) 0%, transparent 70%)`,
        }}
        animate={animated ? { 
          scale: [1, 1.1, 1],
          opacity: [0.6, 1, 0.6],
        } : undefined}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      />
      
      {/* Ring */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border"
        style={{
          width: config.ring,
          height: config.ring,
          borderColor: 'hsl(47 98% 50% / 0.15)',
          boxShadow: '0 0 20px hsl(47 98% 50% / 0.1)',
        }}
        animate={animated ? { rotate: 360 } : undefined}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      
      {/* Inner accent ring */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border"
        style={{
          width: config.ring * 0.7,
          height: config.ring * 0.7,
          borderColor: 'hsl(47 98% 50% / 0.08)',
        }}
        animate={animated ? { rotate: -360 } : undefined}
        transition={{
          duration: 90,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
};

export default GoldHalo;