import { motion } from "framer-motion";

const ScannerLine = ({ className = "" }: { className?: string }) => {
  return (
    <motion.div
      className={`absolute left-0 right-0 h-px pointer-events-none ${className}`}
      style={{
        background: `linear-gradient(90deg, 
          transparent 0%, 
          hsl(47 98% 50% / 0.3) 20%, 
          hsl(47 98% 50% / 0.6) 50%, 
          hsl(47 98% 50% / 0.3) 80%, 
          transparent 100%
        )`,
        boxShadow: '0 0 10px hsl(47 98% 50% / 0.3)',
      }}
      initial={{ top: 0, opacity: 0 }}
      animate={{ 
        top: ['0%', '100%'],
        opacity: [0, 0.6, 0.6, 0],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: [0.25, 0.1, 0.25, 1],
        times: [0, 0.1, 0.9, 1],
      }}
    />
  );
};

export default ScannerLine;