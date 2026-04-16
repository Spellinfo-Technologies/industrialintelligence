import { motion } from "framer-motion";

interface HUDOverlayProps {
  className?: string;
  variant?: "circles" | "orbits" | "data-ticks" | "full";
}

const HUDOverlay = ({ className = "", variant = "full" }: HUDOverlayProps) => {
  // Floating ghost numeric text
  const ghostNumbers = ["0.847", "1.23K", "99.2%", "△12.5", "◇ 0.94"];

  if (variant === "circles" || variant === "full") {
    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
        {/* Orbit lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          {/* Outer orbit */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="hsl(47, 98%, 50%)"
            strokeWidth="0.1"
            strokeDasharray="2 4"
            opacity="0.2"
            animate={{ rotate: 360 }}
            transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50% 50%" }}
          />

          {/* Middle orbit */}
          <motion.circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="hsl(47, 98%, 50%)"
            strokeWidth="0.08"
            strokeDasharray="1 3"
            opacity="0.15"
            animate={{ rotate: -360 }}
            transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50% 50%" }}
          />

          {/* Inner orbit */}
          <motion.circle
            cx="50"
            cy="50"
            r="25"
            fill="none"
            stroke="hsl(47, 98%, 50%)"
            strokeWidth="0.06"
            opacity="0.1"
            animate={{ rotate: 360 }}
            transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50% 50%" }}
          />

          {/* Data tick marks */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <motion.line
              key={i}
              x1={50 + 42 * Math.cos((angle * Math.PI) / 180)}
              y1={50 + 42 * Math.sin((angle * Math.PI) / 180)}
              x2={50 + 45 * Math.cos((angle * Math.PI) / 180)}
              y2={50 + 45 * Math.sin((angle * Math.PI) / 180)}
              stroke="hsl(47, 98%, 50%)"
              strokeWidth="0.15"
              opacity="0.3"
              animate={{ opacity: [0.2, 0.4, 0.2] }}
              transition={{
                duration: 6,
                repeat: Infinity,
                delay: i * 0.4,
                ease: [0.25, 0.1, 0.25, 1]
              }}
            />
          ))}

          {/* Single pulse wave - reduced for performance */}
          <motion.circle
            cx="50"
            cy="50"
            r="15"
            fill="none"
            stroke="hsl(47, 98%, 50%)"
            strokeWidth="0.1"
            initial={{ r: 15, opacity: 0.25 }}
            animate={{ r: 40, opacity: 0 }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: [0.25, 0.1, 0.25, 1],
            }}
          />
        </svg>

        {/* Ghost numeric text */}
        {variant === "full" && ghostNumbers.map((num, i) => (
          <motion.span
            key={i}
            className="absolute text-[8px] font-mono text-neural-gold/20 tracking-wider"
            style={{
              top: `${15 + i * 15}%`,
              left: `${5 + (i % 2) * 85}%`,
            }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              y: [0, -5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              delay: i * 0.8,
              ease: [0.25, 0.1, 0.25, 1],
            }}
          >
            {num}
          </motion.span>
        ))}
      </div>
    );
  }

  if (variant === "orbits") {
    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
        <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 100 100">
          {[30, 40, 50].map((r, i) => (
            <motion.ellipse
              key={i}
              cx="50"
              cy="50"
              rx={r}
              ry={r * 0.3}
              fill="none"
              stroke="hsl(47, 98%, 50%)"
              strokeWidth="0.1"
              animate={{ rotate: 360 }}
              transition={{
                duration: 80 + i * 20,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{ transformOrigin: "50% 50%" }}
            />
          ))}
        </svg>
      </div>
    );
  }

  // data-ticks variant
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
        {/* Vertical data ticks */}
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.line
            key={i}
            x1={10 + i * 10}
            y1="0"
            x2={10 + i * 10}
            y2="3"
            stroke="hsl(47, 98%, 50%)"
            strokeWidth="0.1"
            opacity="0.2"
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.2
            }}
          />
        ))}
      </svg>
    </div>
  );
};

export default HUDOverlay;