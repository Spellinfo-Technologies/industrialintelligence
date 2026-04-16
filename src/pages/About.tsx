import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import ParticleDrift from "@/components/animations/ParticleDrift";
import HUDOverlay from "@/components/animations/HUDOverlay";
import factoryIntelligence from "@/assets/factory-intelligence.jpg";

const About = () => {
  const leaders = [
    {
      name: "CJ Mano Ranjith",
      role: "Founder & CEO",
      bio: "Visionary leader with decades of manufacturing industry experience. Pioneering the integration of human judgment and machine intelligence in Industrial 5.0."
    },
    {
      name: "Executive Team",
      role: "Leadership",
      bio: "A team of industry veterans and technology experts driving industrial transformation across global manufacturing operations."
    },
  ];

  const values = [
    { title: "Human-First", description: "Technology amplifies human judgment, never replaces it." },
    { title: "Precision", description: "Every insight delivered with clarity and accuracy." },
    { title: "Partnership", description: "We succeed only when our clients succeed." },
    { title: "Innovation", description: "Continuously advancing the frontier of industrial intelligence." },
  ];

  return (
    <Layout>
      <SEOHead path="/about" />

      <PageHeader
        badge="Leadership"
        title="About"
        titleAccent="Leadership"
        subtitle="Building the future of manufacturing intelligence"
        description="A team united by a singular vision: empowering manufacturing leaders with clarity, command, and confidence."
      />

      {/* Visual Banner Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${factoryIntelligence})` }}
            initial={{ scale: 1.1 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 1.5 }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        </div>
        <CinematicLight variant="red-ambient" intensity="medium" className="inset-0" />
        <HUDOverlay variant="orbits" className="opacity-30" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
              Industrial <span className="text-gradient-gold">Harmony</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Human–machine collaboration at its finest. Where cobots and leadership intelligence converge.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Quote Section */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arc" className="opacity-20" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <ParticleDrift count={10} color="gold" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal className="text-center relative">
              <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              <blockquote className="text-xl md:text-2xl lg:text-3xl font-light text-foreground mb-8 leading-relaxed gold-halo">
                "We don't just digitize factories — we build the nervous system of modern industry."
              </blockquote>
              <footer className="text-sm text-neural-gold uppercase tracking-widest">
                — CJ Mano Ranjith, Founder & CEO
              </footer>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />
        <HUDOverlay variant="data-ticks" className="opacity-15" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
              Leadership Team
            </h2>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {leaders.map((leader, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <GlassCard variant="gold" className="p-8">
                  <motion.div
                    className="w-16 h-16 mb-6 rounded-xl bg-gradient-to-br from-power-red via-signal-red to-core-red flex items-center justify-center text-foreground font-bold text-lg shadow-[0_0_30px_hsl(0_95%_34%/0.3)]"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                  >
                    {leader.name.split(' ').map(n => n[0]).join('')}
                  </motion.div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{leader.name}</h3>
                  <p className="text-xs text-neural-gold uppercase tracking-widest mb-4">{leader.role}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{leader.bio}</p>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark to-arc-black" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
        <RoboticsLayer variant="joints" className="opacity-15" />
        <div className="absolute top-0 left-0 right-0 glow-separator-red" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <GoldHalo size="md" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
              Our Values
            </h2>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value, i) => (
              <ScrollReveal key={i} delay={i * 0.08}>
                <GlassCard variant="default" className="p-6 text-center h-full">
                  <motion.div
                    className="w-12 h-12 mx-auto mb-4 rounded-full glass-card border-neural-gold/20 flex items-center justify-center"
                    whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
                  >
                    <span className="text-neural-gold font-bold">{String(i + 1).padStart(2, '0')}</span>
                  </motion.div>
                  <h3 className="text-base font-semibold text-foreground mb-3">{value.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{value.description}</p>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-arc-black" />
        <CinematicLight variant="gold-radial" intensity="high" className="inset-0" />
        <ParticleDrift count={8} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center relative">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-foreground">
              Join Our Mission
            </h2>
            <p className="text-muted-foreground mb-10">
              We're building the future of manufacturing intelligence. Let's discuss how we can partner.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
              <Link to="/careers">
                <Button variant="hero" size="lg">
                  View Careers
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="glass" size="lg">
                  Contact Us
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default About;
