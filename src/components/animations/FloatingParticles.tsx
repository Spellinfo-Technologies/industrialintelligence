import { motion } from "framer-motion";

const FloatingParticles = () => {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 2,
    duration: 15 + Math.random() * 20,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            backgroundColor: 'hsl(var(--neural-gold))',
            filter: 'blur(0.5px)',
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, 0],
            opacity: [0.1, 0.4, 0.1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
            delay: particle.delay,
          }}
        />
      ))}

      {/* Larger bokeh lights */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={`bokeh-${i}`}
          className="absolute rounded-full"
          style={{
            width: 40 + i * 20,
            height: 40 + i * 20,
            left: `${20 + i * 30}%`,
            top: `${30 + i * 20}%`,
            background: `radial-gradient(circle, hsl(var(--neural-gold) / 0.08), transparent 70%)`,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, 10 * (i % 2 ? 1 : -1), 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20 + i * 5,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
            delay: i * 3,
          }}
        />
      ))}
    </div>
  );
};

export default FloatingParticles;
