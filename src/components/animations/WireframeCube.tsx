import { motion } from "framer-motion";

interface WireframeCubeProps {
  isHovered: boolean;
}

const WireframeCube = ({ isHovered }: WireframeCubeProps) => {
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: isHovered ? 1 : 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Front face corners */}
      <motion.div
        className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 border-neural-gold/50"
        animate={{ 
          x: isHovered ? -4 : 0,
          y: isHovered ? -4 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div
        className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 border-neural-gold/50"
        animate={{ 
          x: isHovered ? 4 : 0,
          y: isHovered ? -4 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2 border-neural-gold/50"
        animate={{ 
          x: isHovered ? -4 : 0,
          y: isHovered ? 4 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div
        className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2 border-neural-gold/50"
        animate={{ 
          x: isHovered ? 4 : 0,
          y: isHovered ? 4 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      />

      {/* Depth lines */}
      <motion.div
        className="absolute top-2 left-2 w-4 h-4"
        style={{
          borderLeft: '1px solid hsl(var(--neural-gold) / 0.3)',
          borderTop: '1px solid hsl(var(--neural-gold) / 0.3)',
        }}
        animate={{ 
          x: isHovered ? -8 : 0,
          y: isHovered ? -8 : 0,
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
      />
      <motion.div
        className="absolute top-2 right-2 w-4 h-4"
        style={{
          borderRight: '1px solid hsl(var(--neural-gold) / 0.3)',
          borderTop: '1px solid hsl(var(--neural-gold) / 0.3)',
        }}
        animate={{ 
          x: isHovered ? 8 : 0,
          y: isHovered ? -8 : 0,
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
      />

      {/* Connection lines */}
      <motion.div
        className="absolute top-0 left-0 w-px bg-gradient-to-b from-neural-gold/40 to-transparent"
        style={{ height: 16 }}
        animate={{ 
          x: isHovered ? -4 : 0,
          y: isHovered ? -4 : 0,
          scaleY: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1], delay: 0.15 }}
      />
    </motion.div>
  );
};

export default WireframeCube;
