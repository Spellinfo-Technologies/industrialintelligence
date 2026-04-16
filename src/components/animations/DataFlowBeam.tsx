import { motion } from "framer-motion";

interface DataFlowBeamProps {
  className?: string;
  direction?: "horizontal" | "vertical";
}

const DataFlowBeam = ({ className = "", direction = "horizontal" }: DataFlowBeamProps) => {
  const isHorizontal = direction === "horizontal";

  return (
    <div className={`absolute overflow-hidden ${className}`}>
      {/* Base line */}
      <div 
        className={`absolute bg-gradient-to-${isHorizontal ? 'r' : 'b'} from-transparent via-neural-gold/20 to-transparent`}
        style={{
          [isHorizontal ? 'width' : 'height']: '100%',
          [isHorizontal ? 'height' : 'width']: '1px',
          [isHorizontal ? 'top' : 'left']: '50%',
          transform: isHorizontal ? 'translateY(-50%)' : 'translateX(-50%)',
        }}
      />

      {/* Flowing beam */}
      <motion.div
        className="absolute"
        style={{
          [isHorizontal ? 'width' : 'height']: '80px',
          [isHorizontal ? 'height' : 'width']: '2px',
          background: `linear-gradient(${isHorizontal ? '90deg' : '180deg'}, transparent, hsl(var(--neural-gold) / 0.6), transparent)`,
          [isHorizontal ? 'top' : 'left']: '50%',
          transform: isHorizontal ? 'translateY(-50%)' : 'translateX(-50%)',
          boxShadow: '0 0 10px hsl(var(--neural-gold) / 0.3)',
        }}
        animate={{
          [isHorizontal ? 'left' : 'top']: ['-80px', 'calc(100% + 80px)'],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "linear",
          repeatDelay: 2,
        }}
      />

      {/* Secondary slower beam */}
      <motion.div
        className="absolute"
        style={{
          [isHorizontal ? 'width' : 'height']: '40px',
          [isHorizontal ? 'height' : 'width']: '1px',
          background: `linear-gradient(${isHorizontal ? '90deg' : '180deg'}, transparent, hsl(var(--neural-gold) / 0.3), transparent)`,
          [isHorizontal ? 'top' : 'left']: '50%',
          transform: isHorizontal ? 'translateY(-50%)' : 'translateX(-50%)',
        }}
        animate={{
          [isHorizontal ? 'left' : 'top']: ['-40px', 'calc(100% + 40px)'],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "linear",
          repeatDelay: 1,
          delay: 3,
        }}
      />
    </div>
  );
};

export default DataFlowBeam;
