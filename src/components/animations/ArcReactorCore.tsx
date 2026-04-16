import { motion } from "framer-motion";

interface ArcReactorCoreProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ArcReactorCore = ({ size = "lg", className = "" }: ArcReactorCoreProps) => {
  const sizeMap = {
    sm: { outer: 200, middle: 140, inner: 80, core: 40 },
    md: { outer: 350, middle: 250, inner: 150, core: 70 },
    lg: { outer: 500, middle: 360, inner: 220, core: 100 },
  };

  const dimensions = sizeMap[size];

  return (
    <div className={`relative pointer-events-none ${className}`}>
      {/* Outer rotating ring with energy markers - Iron Man Mk1 style */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dimensions.outer,
          height: dimensions.outer,
          border: "1px solid hsl(39 84% 39% / 0.3)",
          boxShadow: "0 0 30px hsl(39 84% 39% / 0.15), inset 0 0 20px hsl(39 84% 39% / 0.05)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 200, repeat: Infinity, ease: "linear" }}
      >
        {/* Energy channel markers - Crown Gold (reduced from 12 to 6) */}
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-6 rounded-full"
            style={{
              background: `linear-gradient(180deg, hsl(43 76% 52% / 0.6) 0%, hsl(39 84% 39% / 0.2) 100%)`,
              left: "50%",
              top: "0",
              transform: `translateX(-50%) rotate(${angle}deg)`,
              transformOrigin: `50% ${dimensions.outer / 2}px`,
              boxShadow: "0 0 8px hsl(43 76% 52% / 0.4)",
            }}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </motion.div>

      {/* Secondary ring with tick marks - Extremely slow rotation */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dimensions.middle,
          height: dimensions.middle,
          border: "1px solid hsl(1 82% 23% / 0.4)",
          boxShadow: "0 0 40px hsl(1 82% 23% / 0.2), inset 0 0 30px hsl(1 82% 23% / 0.08)",
        }}
        animate={{ rotate: -360 }}
        transition={{ duration: 160, repeat: Infinity, ease: "linear" }}
      >
        {/* Mars red tick marks (reduced from 8 to 4) */}
        {[0, 90, 180, 270].map((angle, i) => (
          <motion.div
            key={i}
            className="absolute w-0.5 h-4"
            style={{
              background: `linear-gradient(180deg, hsl(0 95% 34% / 0.6) 0%, transparent 100%)`,
              left: "50%",
              top: "0",
              transform: `translateX(-50%) rotate(${angle}deg)`,
              transformOrigin: `50% ${dimensions.middle / 2}px`,
            }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 4, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
      </motion.div>

      {/* Inner reactor core ring - Deep Mars Red with 5s breathing */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dimensions.inner,
          height: dimensions.inner,
          background: `radial-gradient(circle at 50% 50%, hsl(1 82% 16% / 0.4) 0%, hsl(0 95% 34% / 0.15) 60%, transparent 100%)`,
          border: "2px solid hsl(0 95% 34% / 0.5)",
        }}
        animate={{
          scale: [1, 1.02, 1],
          boxShadow: [
            "0 0 60px hsl(0 95% 34% / 0.3), 0 0 120px hsl(1 82% 23% / 0.15), inset 0 0 40px hsl(0 95% 34% / 0.2)",
            "0 0 100px hsl(0 95% 34% / 0.5), 0 0 180px hsl(1 82% 23% / 0.25), inset 0 0 60px hsl(0 95% 34% / 0.3)",
            "0 0 60px hsl(0 95% 34% / 0.3), 0 0 120px hsl(1 82% 23% / 0.15), inset 0 0 40px hsl(0 95% 34% / 0.2)",
          ],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Inner triangular reactor segments - Stark style */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 220 220">
          {[0, 60, 120, 180, 240, 300].map((angle, i) => (
            <motion.path
              key={i}
              d={`M 110 110 L ${110 + Math.cos((angle * Math.PI) / 180) * 80} ${110 + Math.sin((angle * Math.PI) / 180) * 80} L ${110 + Math.cos(((angle + 30) * Math.PI) / 180) * 60} ${110 + Math.sin(((angle + 30) * Math.PI) / 180) * 60} Z`}
              fill="none"
              stroke="hsl(43 76% 52% / 0.3)"
              strokeWidth="1"
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
            />
          ))}
        </svg>
      </motion.div>

      {/* Central energy core - The Reactor Heart with 5s breathing */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dimensions.core,
          height: dimensions.core,
          background: `radial-gradient(circle at 50% 50%, 
            hsl(47 98% 50% / 0.9) 0%, 
            hsl(43 76% 52% / 0.6) 30%, 
            hsl(39 84% 39% / 0.3) 60%, 
            transparent 100%)`,
        }}
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.8, 1, 0.8],
          boxShadow: [
            "0 0 40px hsl(47 98% 50% / 0.5), 0 0 80px hsl(43 76% 52% / 0.3), 0 0 120px hsl(39 84% 39% / 0.15)",
            "0 0 60px hsl(47 98% 50% / 0.7), 0 0 120px hsl(43 76% 52% / 0.5), 0 0 180px hsl(39 84% 39% / 0.25)",
            "0 0 40px hsl(47 98% 50% / 0.5), 0 0 80px hsl(43 76% 52% / 0.3), 0 0 120px hsl(39 84% 39% / 0.15)",
          ],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />

      {/* Neural brain circuit overlay - Golden intelligence lines */}
      <motion.svg
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: dimensions.middle, height: dimensions.middle }}
        viewBox="0 0 360 360"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1 }}
      >
        {/* Neural pathways */}
        <motion.path
          d="M180,60 Q120,120 100,180 Q80,240 140,300"
          stroke="hsl(47 98% 50% / 0.5)"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="400"
          animate={{ strokeDashoffset: [400, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M180,60 Q240,120 260,180 Q280,240 220,300"
          stroke="hsl(47 98% 50% / 0.5)"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="400"
          animate={{ strokeDashoffset: [400, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 0.5 }}
        />
        <motion.path
          d="M60,180 Q120,160 180,180 Q240,200 300,180"
          stroke="hsl(43 76% 52% / 0.4)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="300"
          animate={{ strokeDashoffset: [0, 300] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M100,100 Q140,140 180,140 Q220,140 260,100"
          stroke="hsl(39 84% 39% / 0.3)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="200"
          animate={{ strokeDashoffset: [200, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: 1 }}
        />
        <motion.path
          d="M100,260 Q140,220 180,220 Q220,220 260,260"
          stroke="hsl(39 84% 39% / 0.3)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="200"
          animate={{ strokeDashoffset: [0, 200] }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: 1.5 }}
        />

        {/* Neural nodes */}
        {[
          { cx: 180, cy: 60 },
          { cx: 100, cy: 180 },
          { cx: 260, cy: 180 },
          { cx: 140, cy: 300 },
          { cx: 220, cy: 300 },
          { cx: 140, cy: 100 },
          { cx: 220, cy: 100 },
          { cx: 140, cy: 260 },
          { cx: 220, cy: 260 },
        ].map((node, i) => (
          <motion.circle
            key={i}
            cx={node.cx}
            cy={node.cy}
            r="5"
            fill="hsl(47 98% 50% / 0.6)"
            animate={{
              r: [4, 6, 4],
              opacity: [0.4, 0.8, 0.4],
            }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
          />
        ))}

        {/* Energy pulses traveling along pathways */}
        <motion.circle
          r="3"
          fill="hsl(47 98% 50%)"
          animate={{
            cx: [180, 140, 100, 110, 140],
            cy: [60, 100, 180, 250, 300],
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle
          r="3"
          fill="hsl(47 98% 50%)"
          animate={{
            cx: [180, 220, 260, 250, 220],
            cy: [60, 100, 180, 250, 300],
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: 2.5 }}
        />
      </motion.svg>

      {/* HUD targeting rings - extremely slow rotation */}
      {[0.6, 0.75, 0.9].map((scale, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: dimensions.outer * scale,
            height: dimensions.outer * scale,
            border: `1px solid hsl(47 98% 50% / ${0.1 - i * 0.02})`,
          }}
          animate={{
            scale: [1, 1.01, 1],
            opacity: [0.2, 0.35, 0.2],
          }}
          transition={{ duration: 5, repeat: Infinity, delay: i * 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        />
      ))}

      {/* Robotic arm geometry - subtle wireframe */}
      <motion.svg
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: dimensions.outer * 1.2, height: dimensions.outer * 1.2 }}
        viewBox="0 0 600 600"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.05, 0.12, 0.05] }}
        transition={{ duration: 10, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 2 }}
      >
        {/* Robotic arm arcs */}
        <motion.path
          d="M 100 300 Q 150 200 250 180 Q 350 160 450 220"
          stroke="hsl(47 98% 50% / 0.3)"
          strokeWidth="1"
          fill="none"
          animate={{ pathLength: [0, 1, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <motion.path
          d="M 500 300 Q 450 400 350 420 Q 250 440 150 380"
          stroke="hsl(43 76% 52% / 0.3)"
          strokeWidth="1"
          fill="none"
          animate={{ pathLength: [0, 1, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1.5 }}
        />
        {/* Joint circles */}
        {[
          { cx: 100, cy: 300 },
          { cx: 250, cy: 180 },
          { cx: 450, cy: 220 },
          { cx: 500, cy: 300 },
          { cx: 350, cy: 420 },
          { cx: 150, cy: 380 },
        ].map((joint, i) => (
          <motion.circle
            key={i}
            cx={joint.cx}
            cy={joint.cy}
            r="4"
            stroke="hsl(39 84% 39% / 0.4)"
            strokeWidth="1"
            fill="none"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }}
          />
        ))}
      </motion.svg>
    </div>
  );
};

export default ArcReactorCore;
