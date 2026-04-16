import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const IntelligenceGrid = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  
  const gridOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0.03, 0.05, 0.05, 0.02]);
  const gridY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Intelligence Grid Layer */}
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: gridOpacity,
          y: gridY,
          backgroundImage: `
            linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Neural Pulse Lines - Horizontal */}
      <motion.div
        className="absolute top-1/4 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, hsl(var(--neural-gold) / 0.15), transparent)',
        }}
        animate={{
          x: ['-100%', '100%'],
          opacity: [0, 0.5, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      />
      
      <motion.div
        className="absolute top-2/3 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, hsl(var(--neural-gold) / 0.1), transparent)',
        }}
        animate={{
          x: ['100%', '-100%'],
          opacity: [0, 0.4, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
          delay: 2,
        }}
      />

      {/* Neural Pulse Lines - Vertical */}
      <motion.div
        className="absolute top-0 bottom-0 left-1/4 w-px"
        style={{
          background: 'linear-gradient(180deg, transparent, hsl(var(--neural-gold) / 0.1), transparent)',
        }}
        animate={{
          y: ['-100%', '100%'],
          opacity: [0, 0.3, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
          delay: 1,
        }}
      />

      <motion.div
        className="absolute top-0 bottom-0 right-1/4 w-px"
        style={{
          background: 'linear-gradient(180deg, transparent, hsl(var(--neural-gold) / 0.1), transparent)',
        }}
        animate={{
          y: ['100%', '-100%'],
          opacity: [0, 0.3, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: [0.25, 0.1, 0.25, 1],
          delay: 3,
        }}
      />

      {/* Corner Data Nodes */}
      {[
        { top: '20%', left: '10%' },
        { top: '60%', right: '15%' },
        { bottom: '30%', left: '20%' },
      ].map((pos, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-neural-gold/30"
          style={pos}
          animate={{
            opacity: [0.2, 0.5, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4 + i * 2,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
            delay: i * 1.5,
          }}
        />
      ))}
    </div>
  );
};

export default IntelligenceGrid;
