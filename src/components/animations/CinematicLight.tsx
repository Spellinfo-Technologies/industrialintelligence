import { motion } from "framer-motion";

interface CinematicLightProps {
  variant?: "gold-radial" | "red-ambient" | "light-leak" | "dual";
  className?: string;
  intensity?: "low" | "medium" | "high";
}

const CinematicLight = ({ 
  variant = "gold-radial", 
  className = "",
  intensity = "medium"
}: CinematicLightProps) => {
  const intensityMap = {
    low: { gold: 0.05, red: 0.08 },
    medium: { gold: 0.1, red: 0.12 },
    high: { gold: 0.15, red: 0.18 },
  };

  const opacityConfig = intensityMap[intensity];

  if (variant === "gold-radial") {
    return (
      <motion.div
        className={`absolute pointer-events-none ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Primary gold radial */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px]"
          style={{
            background: `radial-gradient(ellipse at 50% 50%, 
              hsl(47 98% 60% / ${opacityConfig.gold}) 0%, 
              hsl(43 76% 52% / ${opacityConfig.gold * 0.5}) 30%,
              transparent 70%
            )`,
          }}
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
      </motion.div>
    );
  }

  if (variant === "red-ambient") {
    return (
      <motion.div
        className={`absolute pointer-events-none ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Red ambient reflection */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, 
              hsl(1 82% 23% / ${opacityConfig.red}) 0%, 
              hsl(0 95% 34% / ${opacityConfig.red * 0.5}) 30%,
              transparent 60%
            )`,
          }}
          animate={{
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
      </motion.div>
    );
  }

  if (variant === "light-leak") {
    return (
      <motion.div
        className={`absolute pointer-events-none ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 3, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Subtle light leak effect */}
        <motion.div
          className="absolute top-0 right-0 w-1/2 h-1/2"
          style={{
            background: `radial-gradient(ellipse at 80% 20%, 
              hsl(47 90% 60% / 0.03) 0%, 
              transparent 50%
            )`,
          }}
          animate={{
            opacity: [0.5, 1, 0.5],
            x: [0, 10, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-1/3 h-1/3"
          style={{
            background: `radial-gradient(ellipse at 20% 80%, 
              hsl(0 80% 30% / 0.04) 0%, 
              transparent 60%
            )`,
          }}
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
      </motion.div>
    );
  }

  // Dual variant - combined gold title glow + red ambient
  return (
    <motion.div
      className={`absolute inset-0 pointer-events-none ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
    >
      {/* Gold behind title */}
      <motion.div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px]"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, 
            hsl(47 98% 60% / ${opacityConfig.gold}) 0%, 
            transparent 60%
          )`,
        }}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
      
      {/* Red ambient below */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1/2"
        style={{
          background: `radial-gradient(ellipse at 50% 100%, 
            hsl(1 82% 20% / ${opacityConfig.red}) 0%, 
            transparent 50%
          )`,
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 8, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
    </motion.div>
  );
};

export default CinematicLight;