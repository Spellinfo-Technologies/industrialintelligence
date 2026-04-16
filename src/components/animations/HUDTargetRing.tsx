import { motion } from "framer-motion";

interface HUDTargetRingProps {
  size?: number;
  delay?: number;
  className?: string;
}

const HUDTargetRing = ({ size = 400, delay = 0, className = "" }: HUDTargetRingProps) => {
  return (
    <div className={`absolute pointer-events-none ${className}`}>
      {/* Outer ring - slowest rotation */}
      <motion.div
        className="absolute rounded-full border border-neural-gold/10"
        style={{
          width: size,
          height: size,
          top: -size / 2,
          left: -size / 2,
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 240, // Very slow: 0.15 deg/sec
          repeat: Infinity,
          ease: "linear",
          delay,
        }}
      >
        {/* Tick marks */}
        {[0, 90, 180, 270].map((deg) => (
          <div
            key={deg}
            className="absolute w-3 h-px bg-neural-gold/30"
            style={{
              top: '50%',
              left: deg === 0 || deg === 180 ? 0 : '50%',
              transform: `rotate(${deg}deg) translateX(${deg === 180 || deg === 270 ? -12 : 0}px)`,
              transformOrigin: 'left center',
            }}
          />
        ))}
      </motion.div>

      {/* Middle ring - medium rotation */}
      <motion.div
        className="absolute rounded-full border border-neural-gold/15"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          top: -(size * 0.7) / 2,
          left: -(size * 0.7) / 2,
        }}
        animate={{ rotate: -360 }}
        transition={{
          duration: 180, // Slow counter-rotation
          repeat: Infinity,
          ease: "linear",
          delay: delay + 0.5,
        }}
      >
        {/* Targeting segments */}
        {[0, 120, 240].map((deg) => (
          <motion.div
            key={deg}
            className="absolute w-8 h-px bg-gradient-to-r from-neural-gold/40 to-transparent"
            style={{
              top: '50%',
              left: '50%',
              transform: `rotate(${deg}deg)`,
              transformOrigin: 'left center',
            }}
          />
        ))}
      </motion.div>

      {/* Inner ring - subtle pulse */}
      <motion.div
        className="absolute rounded-full border border-neural-gold/20"
        style={{
          width: size * 0.4,
          height: size * 0.4,
          top: -(size * 0.4) / 2,
          left: -(size * 0.4) / 2,
        }}
        animate={{ 
          scale: [1, 1.05, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
          delay: delay + 1,
        }}
      />

      {/* Center dot */}
      <motion.div
        className="absolute w-2 h-2 -translate-x-1 -translate-y-1 rounded-full bg-neural-gold/40"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      />
    </div>
  );
};

export default HUDTargetRing;
