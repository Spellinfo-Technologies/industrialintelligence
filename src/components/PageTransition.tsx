import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={{
          initial: {
            opacity: 0,
            y: 20,
          },
          animate: {
            opacity: 1,
            y: 0,
            transition: {
              duration: 0.5,
              ease: [0.25, 0.1, 0.25, 1],
              staggerChildren: 0.1,
            },
          },
          exit: {
            opacity: 0,
            y: -20,
            transition: {
              duration: 0.3,
              ease: [0.25, 0.1, 0.25, 1],
            },
          },
        }}
      >
        {/* Cinematic overlay during transition */}
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-arc-black" />
          <motion.div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(circle at 50% 50%, hsl(1 82% 16% / 0.3) 0%, transparent 60%)",
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>

        {/* Gold scanning line effect */}
        <motion.div
          className="fixed top-0 left-0 right-0 h-px z-50 pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent, hsl(47 98% 50%), transparent)",
            boxShadow: "0 0 20px hsl(47 98% 50% / 0.5)",
          }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
        />

        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default PageTransition;
