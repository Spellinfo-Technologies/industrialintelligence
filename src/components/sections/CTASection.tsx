import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlowButton from "@/components/animations/GlowButton";
import CinematicLight from "@/components/animations/CinematicLight";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";
import ParticleDrift from "@/components/animations/ParticleDrift";
import roboticArmPrecision from "@/assets/robotic-arm-precision.jpg";
import { QualificationForm } from "@/components/ConversionCTA";

const CTASection = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <section className="relative py-32 md:py-44 overflow-hidden">
        {/* Premium AI-generated robotic arm precision imagery */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${roboticArmPrecision})` }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.2 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--arc-black)/0.85)_50%,hsl(var(--arc-black))_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark via-transparent to-arc-black" />
        </div>

        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark/80 via-arc-black/60 to-arc-black" />

        {/* Cinematic lighting */}
        <CinematicLight variant="dual" intensity="high" className="inset-0" />
        <CinematicLight variant="light-leak" className="inset-0" />

        {/* HUD overlay */}
        <HUDOverlay variant="circles" className="opacity-40" />

        {/* Floating particles */}
        <ParticleDrift count={25} color="gold" />

        {/* Gold halo behind content */}
        <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" animated={true} />

        {/* Top glowing line */}
        <motion.div
          className="absolute top-0 left-0 w-full h-px"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, hsl(47 98% 50% / 0.4) 50%, transparent 100%)'
          }}
          animate={{
            opacity: [0.3, 0.6, 0.3],
            boxShadow: [
              '0 0 10px hsl(47 98% 50% / 0.1)',
              '0 0 20px hsl(47 98% 50% / 0.2)',
              '0 0 10px hsl(47 98% 50% / 0.1)',
            ]
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* Bottom glowing line */}
        <motion.div
          className="absolute bottom-0 left-0 w-full h-px"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, hsl(47 98% 50% / 0.4) 50%, transparent 100%)'
          }}
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity, delay: 2 }}
        />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            {/* Section badge - glass */}
            <ScrollReveal>
              <motion.div
                className="inline-flex items-center gap-2 px-5 py-2 mb-12 rounded-full glass-card border-neural-gold/20"
                whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
                  Improve Profit 3-12%
                </span>
              </motion.div>
            </ScrollReveal>

            {/* Headline with glow */}
            <ScrollReveal delay={0.1}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-8">
                <span className="text-foreground">Transform Factory Margins</span>
                <br />
                <span className="text-gradient-gold text-glow-gold">With Decision Intelligence</span>
              </h2>
            </ScrollReveal>

            {/* Description */}
            <ScrollReveal delay={0.2}>
              <p className="text-base md:text-lg text-muted-foreground mb-14 max-w-xl mx-auto">
                127+ manufacturing leaders trust Industrial Intelligence™ to uncover profit hidden in operations.
              </p>
            </ScrollReveal>

            {/* CTA buttons - Premium styling */}
            <ScrollReveal delay={0.3}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-20">
                <GlowButton>
                  <Button variant="hero" size="xl" onClick={() => setIsFormOpen(true)}>
                    <Calendar className="mr-2 h-5 w-5" />
                    Request Strategy Call
                  </Button>
                </GlowButton>
                <Link to="/platform">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Button variant="glass" size="xl">
                      See The Platform
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </ScrollReveal>

            {/* Trust indicators - Glass cards */}
            <ScrollReveal delay={0.4}>
              <div className="pt-12 border-t border-neural-gold/10">
                <p className="text-xs text-muted-foreground mb-8 uppercase tracking-[0.2em]">
                  No commitment required. Speak directly with our advisory team.
                </p>
                <div className="flex items-center justify-center gap-4 md:gap-6 flex-wrap">
                  {[
                    '30-minute consultation',
                    'Custom ROI assessment',
                    'Industry benchmarks'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-center gap-2.5 px-4 py-2 rounded-lg glass-card text-sm text-muted-foreground"
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-neural-gold shadow-[0_0_6px_hsl(47_98%_50%/0.5)]" />
                      {item}
                    </motion.div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <QualificationForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        source="homepage_cta"
      />
    </>
  );
};

export default CTASection;