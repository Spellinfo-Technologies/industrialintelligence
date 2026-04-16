import { motion } from "framer-motion";

interface RoboticsLayerProps {
  className?: string;
  variant?: "arm" | "arc" | "joints";
}

const RoboticsLayer = ({ className = "", variant = "arm" }: RoboticsLayerProps) => {
  if (variant === "arm") {
    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
        {/* Abstract robotic arm geometry */}
        <svg 
          className="absolute right-0 top-1/4 w-1/2 h-1/2 opacity-[0.06]"
          viewBox="0 0 400 400"
          fill="none"
        >
          {/* Main arm segment */}
          <motion.path
            d="M350 50 L280 120 L200 180 L150 280"
            stroke="url(#goldGradient)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 3, ease: [0.25, 0.1, 0.25, 1] }}
          />
          
          {/* Joint circles */}
          <motion.circle
            cx="280"
            cy="120"
            r="8"
            stroke="url(#goldGradient)"
            strokeWidth="1.5"
            fill="none"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 1, ease: [0.25, 0.1, 0.25, 1] }}
          />
          <motion.circle
            cx="200"
            cy="180"
            r="12"
            stroke="url(#goldGradient)"
            strokeWidth="1.5"
            fill="none"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
          />
          <motion.circle
            cx="150"
            cy="280"
            r="6"
            stroke="url(#goldGradient)"
            strokeWidth="1.5"
            fill="none"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 2, ease: [0.25, 0.1, 0.25, 1] }}
          />
          
          {/* Secondary arm */}
          <motion.path
            d="M200 180 L240 240 L300 260"
            stroke="url(#goldGradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
          />
          
          {/* Blueprint measurement lines */}
          <motion.line
            x1="280"
            y1="110"
            x2="320"
            y2="110"
            stroke="url(#goldGradient)"
            strokeWidth="0.5"
            strokeDasharray="4 2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 1, delay: 2.5 }}
          />
          
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(43, 76%, 52%)" />
              <stop offset="50%" stopColor="hsl(47, 98%, 50%)" />
              <stop offset="100%" stopColor="hsl(39, 84%, 39%)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (variant === "arc") {
    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
        {/* Mechanical arc curves */}
        <svg 
          className="absolute left-0 bottom-0 w-2/3 h-2/3 opacity-[0.05]"
          viewBox="0 0 400 400"
          fill="none"
        >
          {/* Arc curves */}
          <motion.path
            d="M50 350 Q150 200 350 150"
            stroke="url(#arcGradient)"
            strokeWidth="1.5"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, ease: [0.25, 0.1, 0.25, 1] }}
          />
          <motion.path
            d="M80 380 Q200 250 380 200"
            stroke="url(#arcGradient)"
            strokeWidth="1"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          />
          
          {/* Tech circles */}
          <motion.circle
            cx="200"
            cy="200"
            r="60"
            stroke="url(#arcGradient)"
            strokeWidth="0.5"
            fill="none"
            strokeDasharray="8 4"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "200px 200px" }}
          />
          
          <defs>
            <linearGradient id="arcGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(47, 98%, 50%)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="hsl(47, 98%, 50%)" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // Joints variant
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg 
        className="absolute inset-0 w-full h-full opacity-[0.04]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {/* Cobot joint wireframes */}
        {[20, 40, 60, 80].map((pos, i) => (
          <motion.g key={i}>
            <motion.circle
              cx={pos}
              cy={50 + (i % 2 === 0 ? -10 : 10)}
              r="4"
              stroke="hsl(47, 98%, 50%)"
              strokeWidth="0.3"
              fill="none"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: i * 0.2 }}
            />
            {i < 3 && (
              <motion.line
                x1={pos + 4}
                y1={50 + (i % 2 === 0 ? -10 : 10)}
                x2={pos + 16}
                y2={50 + ((i + 1) % 2 === 0 ? -10 : 10)}
                stroke="hsl(47, 98%, 50%)"
                strokeWidth="0.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: 0.5 + i * 0.2 }}
              />
            )}
          </motion.g>
        ))}
      </svg>
    </div>
  );
};

export default RoboticsLayer;