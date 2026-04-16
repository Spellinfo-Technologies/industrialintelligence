import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import HUDTargetRing from "@/components/animations/HUDTargetRing";
import DataRipple from "@/components/animations/DataRipple";
import GlowButton from "@/components/animations/GlowButton";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";
import ArcReactorCore from "@/components/animations/ArcReactorCore";
import heroReactorCore from "@/assets/hero-reactor-core.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Premium AI-generated arc reactor core imagery as visual banner */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroReactorCore})` }}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.35 }}
          transition={{ duration: 2.5, ease: [0.25, 0.1, 0.25, 1] }}
        />
        {/* Deep vignette overlay for premium cinematic feel */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background-deep)/0.7)_50%,hsl(var(--background-deep))_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-background-deep/80 via-transparent to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background-deep/60" />
      </div>

      {/* Deep carbon black gradient base */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-deep via-background to-background opacity-80" />

      {/* Cinematic red pattern at top */}
      <div className="absolute inset-0 bg-hero-pattern" />

      {/* Gold pattern overlay */}
      <div className="absolute inset-0 bg-hero-pattern-gold" />

      {/* Robotics layer - abstract arm geometry */}
      <RoboticsLayer variant="arm" className="opacity-40" />

      {/* HUD Overlay with orbits and data ticks */}
      <HUDOverlay variant="full" className="opacity-60" />

      {/* Cinematic lighting system */}
      <CinematicLight variant="dual" intensity="medium" className="inset-0" />
      <CinematicLight variant="light-leak" className="inset-0" />

      {/* Floating particles */}
      <ParticleDrift count={20} color="gold" />

      {/* Arc Reactor Core - Iron Man Mk1 Style */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <ArcReactorCore size="lg" />
      </motion.div>

      {/* Subtle HUD grid with parallax */}
      <motion.div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold) / 0.06) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold) / 0.06) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      />

      {/* HUD Target Ring - single instance for performance */}
      <div className="absolute left-[15%] top-1/3 hidden lg:block">
        <HUDTargetRing size={350} delay={0} />
      </div>

      {/* Data Ripples behind headline */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <DataRipple />
      </div>

      {/* Red ambient glow - cinematic */}
      <motion.div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, hsl(1 82% 23% / 0.12) 0%, hsl(0 95% 34% / 0.05) 40%, transparent 70%)'
        }}
        animate={{
          opacity: [0.6, 0.8, 0.6],
          scale: [1, 1.03, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />

      {/* Gold intelligence glow behind title */}
      <motion.div
        className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, hsl(47 98% 60% / 0.08) 0%, hsl(43 76% 52% / 0.03) 40%, transparent 60%)'
        }}
        animate={{
          opacity: [0.5, 0.7, 0.5],
          scale: [1, 1.01, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1 }}
      />

      {/* Vertical HUD frame lines with glow */}
      <motion.div
        className="absolute top-24 left-12 w-px h-40 hidden lg:block"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, hsl(47 98% 50% / 0.3) 30%, hsl(47 98% 50% / 0.3) 70%, transparent 100%)',
          boxShadow: '0 0 8px hsl(47 98% 50% / 0.2)'
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div
        className="absolute top-24 right-12 w-px h-40 hidden lg:block"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, hsl(47 98% 50% / 0.3) 30%, hsl(47 98% 50% / 0.3) 70%, transparent 100%)',
          boxShadow: '0 0 8px hsl(47 98% 50% / 0.2)'
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1 }}
      />

      {/* Horizontal HUD lines */}
      <motion.div
        className="absolute bottom-40 left-12 w-32 h-px hidden lg:block"
        style={{
          background: 'linear-gradient(90deg, hsl(47 98% 50% / 0.4) 0%, transparent 100%)',
          boxShadow: '0 0 10px hsl(47 98% 50% / 0.15)'
        }}
        animate={{ scaleX: [0.7, 1, 0.7], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div
        className="absolute bottom-40 right-12 w-32 h-px hidden lg:block"
        style={{
          background: 'linear-gradient(270deg, hsl(47 98% 50% / 0.4) 0%, transparent 100%)',
          boxShadow: '0 0 10px hsl(47 98% 50% / 0.15)'
        }}
        animate={{ scaleX: [0.7, 1, 0.7], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 0.5 }}
      />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8 pt-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Status indicator - glass style */}
          <motion.div
            className="inline-flex items-center gap-3 px-5 py-2.5 mb-12 rounded-full glass-card border-neural-gold/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
          >
            <span className="relative flex h-2.5 w-2.5">
              <motion.span
                className="absolute inline-flex h-full w-full rounded-full bg-neural-gold"
                animate={{ scale: [1, 1.8, 1], opacity: [0.75, 0, 0.75] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
              />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-neural-gold shadow-[0_0_8px_hsl(47_98%_50%/0.6)]"></span>
            </span>
            <span className="text-xs font-medium text-foreground/80 uppercase tracking-[0.15em]">
              Industrial 5.0 Decision Intelligence
            </span>
          </motion.div>

          {/* Main headline with gold halo */}
          <div className="relative">
            {/* Gold halo ring behind headline */}
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[200px] rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at 50% 50%, hsl(47 98% 50% / 0.06) 0%, transparent 60%)'
              }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
            />

            <motion.h1
              className="relative text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1], delay: 0.2 }}
            >
              <span className="text-foreground text-glow-gold">Industrial Intelligence</span>
              <motion.span
                className="text-gradient-gold"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
              >
                ™
              </motion.span>
            </motion.h1>
          </div>

          {/* Sub-headline with animated gold underline */}
          <motion.div
            className="relative inline-block mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
          >
            <p className="text-xl md:text-2xl lg:text-3xl font-light text-foreground/70">
              The Brain of Modern Manufacturing.
            </p>
            <motion.div
              className="absolute -bottom-3 left-1/2 h-px"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, hsl(47 98% 50% / 0.6) 50%, transparent 100%)',
                boxShadow: '0 0 12px hsl(47 98% 50% / 0.3)'
              }}
              initial={{ width: 0, x: 0 }}
              animate={{ width: '70%', x: '-35%' }}
              transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1], delay: 0.8 }}
            />
          </motion.div>

          {/* Description */}
          <motion.p
            className="max-w-3xl mx-auto text-base md:text-lg text-muted-foreground mb-14 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.4 }}
          >
            Industrial 5.0 intelligence for corrugation, polybag and automotive manufacturing — enabling leadership to run factories with clarity, command and measurable insight.
          </motion.p>

          {/* CTA buttons with premium glow */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-24"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.5 }}
          >
            <GlowButton>
              <Link to="/contact">
                <Button variant="hero" size="xl">
                  Request Strategy Call
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </GlowButton>
            <Link to="/platform">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Button variant="glass" size="xl">
                  <Play className="mr-2 h-4 w-4" />
                  See The Platform
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Trust indicators - glass panels */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1], delay: 0.6 }}
          >
            <div className="flex items-center justify-center gap-6 md:gap-10 flex-wrap">
              {['Enterprise-Grade', 'Global Scale', 'Human-First', 'Bank-Level Security'].map((item, i) => (
                <motion.div
                  key={i}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-lg glass-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                  whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.3)' }}
                >
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full bg-neural-gold shadow-[0_0_6px_hsl(47_98%_50%/0.5)]"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                  />
                  <span className="text-xs font-medium uppercase tracking-wider text-foreground/70">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent" />

      {/* Bottom HUD line with glow animation */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, hsl(47 98% 50% / 0.4) 50%, transparent 100%)'
        }}
        animate={{
          opacity: [0.3, 0.6, 0.3],
          boxShadow: [
            '0 0 15px hsl(47 98% 50% / 0.15)',
            '0 0 30px hsl(47 98% 50% / 0.25)',
            '0 0 15px hsl(47 98% 50% / 0.15)',
          ]
        }}
        transition={{ duration: 5, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
    </section>
  );
};

export default HeroSection;
