import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const BlueprintOverlay = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Main blueprint grid */}
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(hsl(var(--neural-gold) / 0.05) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--neural-gold) / 0.05) 1px, transparent 1px),
            linear-gradient(hsl(var(--neural-gold) / 0.02) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--neural-gold) / 0.02) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px, 100px 100px, 20px 20px, 20px 20px',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 0.6 : 0 }}
        transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
      />

      {/* Schematic lines */}
      <motion.div
        className="absolute top-1/4 left-10 right-10 h-px bg-gradient-to-r from-transparent via-neural-gold/20 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isInView ? 1 : 0 }}
        transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
      />
      <motion.div
        className="absolute bottom-1/4 left-20 right-20 h-px bg-gradient-to-r from-transparent via-neural-gold/15 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isInView ? 1 : 0 }}
        transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1], delay: 0.5 }}
      />

      {/* Corner measurement marks */}
      <motion.div
        className="absolute top-8 left-8 w-12 h-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 0.5 : 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
      >
        <div className="absolute top-0 left-0 w-full h-px bg-neural-gold/30" />
        <div className="absolute top-0 left-0 w-px h-full bg-neural-gold/30" />
        <div className="absolute bottom-0 left-0 w-2 h-px bg-neural-gold/50" />
        <div className="absolute top-0 left-0 w-px h-2 bg-neural-gold/50" />
      </motion.div>

      <motion.div
        className="absolute bottom-8 right-8 w-12 h-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 0.5 : 0 }}
        transition={{ duration: 0.8, delay: 0.9 }}
      >
        <div className="absolute bottom-0 right-0 w-full h-px bg-neural-gold/30" />
        <div className="absolute bottom-0 right-0 w-px h-full bg-neural-gold/30" />
        <div className="absolute top-0 right-0 w-2 h-px bg-neural-gold/50" />
        <div className="absolute bottom-0 right-0 w-px h-2 bg-neural-gold/50" />
      </motion.div>
    </div>
  );
};

export default BlueprintOverlay;
