import { motion } from "framer-motion";

interface ParticleDriftProps {
  count?: number;
  className?: string;
  color?: "gold" | "white";
}

const ParticleDrift = ({ count = 15, className = "", color = "gold" }: ParticleDriftProps) => {
  const colorClass = color === "gold" ? "bg-neural-gold" : "bg-foreground";

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className={`absolute w-1 h-1 rounded-full ${colorClass}`}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${60 + Math.random() * 40}%`,
          }}
          initial={{ 
            opacity: 0,
            y: 0,
            x: 0,
          }}
          animate={{
            opacity: [0, 0.4, 0.4, 0],
            y: [0, -100 - Math.random() * 50],
            x: [0, (Math.random() - 0.5) * 40],
          }}
          transition={{
            duration: 6 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
      ))}
      
      {/* Bokeh light particles */}
      {Array.from({ length: Math.floor(count / 3) }).map((_, i) => (
        <motion.div
          key={`bokeh-${i}`}
          className="absolute rounded-full"
          style={{
            width: 3 + Math.random() * 4,
            height: 3 + Math.random() * 4,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: color === "gold" 
              ? `radial-gradient(circle, hsl(47 98% 60% / 0.4) 0%, transparent 70%)`
              : `radial-gradient(circle, hsl(0 0% 100% / 0.3) 0%, transparent 70%)`,
          }}
          animate={{
            opacity: [0.2, 0.5, 0.2],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 4 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 3,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        />
      ))}
    </div>
  );
};

export default ParticleDrift;