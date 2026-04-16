import { motion } from "framer-motion";

interface DataRippleProps {
  className?: string;
}

const DataRipple = ({ className = "" }: DataRippleProps) => {
  return (
    <div className={`absolute pointer-events-none ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-neural-gold/10"
          style={{
            width: 200 + i * 150,
            height: 200 + i * 150,
            top: -(200 + i * 150) / 2,
            left: -(200 + i * 150) / 2,
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 6 + i * 2,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
            delay: i * 2,
          }}
        />
      ))}
    </div>
  );
};

export default DataRipple;
