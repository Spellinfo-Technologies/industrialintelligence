import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Lightbulb, Globe, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";

const Careers = () => {
  const positions = [
    { title: "Senior Solutions Architect", department: "Engineering", location: "Global", type: "Full-time" },
    { title: "Manufacturing Domain Expert", department: "Product", location: "Global", type: "Full-time" },
    { title: "Enterprise Account Executive", department: "Sales", location: "North America", type: "Full-time" },
  ];

  const values = [
    { icon: <Users className="w-6 h-6" />, title: "Human-First", description: "We build technology that amplifies human potential." },
    { icon: <Lightbulb className="w-6 h-6" />, title: "Innovation", description: "Pushing the boundaries of what's possible in manufacturing." },
    { icon: <Globe className="w-6 h-6" />, title: "Global Impact", description: "Transforming industries across continents." },
    { icon: <Rocket className="w-6 h-6" />, title: "Growth", description: "Continuous learning and career development." },
  ];

  return (
    <Layout>
      <SEOHead path="/careers" />

      <PageHeader
        badge="Join Us"
        badgeColor="red"
        title="Build The Future"
        titleAccent="With Us"
        subtitle="Purpose-driven careers in industrial intelligence"
        description="We're building something meaningful. Join a team dedicated to transforming how the world manufactures."
      />

      {/* Why Join Us */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arc" className="opacity-20" />
        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
        <HUDOverlay variant="orbits" className="opacity-15" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground gold-halo">
              Why Join Industrial Intelligence™
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Be part of a mission to reshape global manufacturing through intelligence.
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value, i) => (
              <ScrollReveal key={i} delay={i * 0.08}>
                <GlassCard variant="gold" className="p-6 text-center h-full">
                  <motion.div
                    className="inline-flex items-center justify-center w-12 h-12 mb-4 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                    whileHover={{
                      boxShadow: '0 0 20px hsl(47 98% 50% / 0.2)',
                      borderColor: 'hsl(var(--neural-gold) / 0.5)'
                    }}
                  >
                    {value.icon}
                  </motion.div>
                  <h3 className="text-base font-semibold text-foreground mb-2">{value.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{value.description}</p>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
        <ParticleDrift count={8} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">Open Positions</h2>
              <p className="text-muted-foreground">Join our team of industry pioneers.</p>
            </ScrollReveal>

            <div className="space-y-4">
              {positions.map((pos, i) => (
                <ScrollReveal key={i} delay={i * 0.1}>
                  <GlassCard variant="gold" className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">{pos.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{pos.department}</span>
                          <span className="w-1 h-1 rounded-full bg-neural-gold/50" />
                          <span>{pos.location}</span>
                          <span className="w-1 h-1 rounded-full bg-neural-gold/50" />
                          <span>{pos.type}</span>
                        </div>
                      </div>
                      <Button variant="goldOutline" size="sm">
                        View Position
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </GlassCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-arc-black" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <HUDOverlay variant="data-ticks" className="opacity-15" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground">
              Don't See Your Role?
            </h2>
            <p className="text-muted-foreground mb-8">
              We're always looking for exceptional talent. Send us your resume.
            </p>
            <Button variant="hero" size="lg">
              Submit Application
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Careers;
