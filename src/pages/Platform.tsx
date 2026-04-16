import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { Brain, Layers, Monitor, Shield, Link as LinkIcon, Expand, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";
import aiBrain from "@/assets/ai-brain.jpg";

const Platform = () => {
  const capabilities = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "Industrial Intelligence Engine",
      description: "The core cognitive system that processes operational data streams, identifies patterns, and generates strategic recommendations. Built for manufacturing complexity at enterprise scale.",
      features: ["Real-time pattern recognition", "Predictive analytics", "Anomaly detection", "Trend synthesis"],
    },
    {
      icon: <Layers className="w-8 h-8" />,
      title: "Operational Intelligence Layer",
      description: "A unified data fabric that connects disparate systems, standardizes information, and creates a single source of truth across your manufacturing operations.",
      features: ["Cross-system integration", "Data normalization", "Unified reporting", "Historical analysis"],
    },
    {
      icon: <Monitor className="w-8 h-8" />,
      title: "Decision Intelligence Interface",
      description: "Executive-grade dashboards and decision support tools designed for manufacturing leadership. Clear, actionable insights without information overload.",
      features: ["Executive dashboards", "Decision recommendations", "Scenario modeling", "Alert prioritization"],
    },
    {
      icon: <LinkIcon className="w-8 h-8" />,
      title: "Enterprise Integration Layer",
      description: "Seamless connectivity with existing enterprise systems. ERP, MES, SCADA, and legacy systems unified into a coherent intelligence ecosystem.",
      features: ["ERP integration", "MES connectivity", "API orchestration", "Legacy system bridges"],
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Governance & Security",
      description: "Enterprise-grade security architecture with role-based access, audit trails, and compliance frameworks designed for regulated manufacturing environments.",
      features: ["Role-based access", "Audit logging", "Compliance frameworks", "Data sovereignty"],
    },
    {
      icon: <Expand className="w-8 h-8" />,
      title: "Scaling Framework",
      description: "Architecture designed to grow with your operations. From single facility pilots to global multi-site deployments without architectural constraints.",
      features: ["Multi-site deployment", "Global scalability", "Performance optimization", "Resource elasticity"],
    },
  ];

  return (
    <Layout>
      <SEOHead path="/platform" />

      <PageHeader
        badge="Enterprise Platform"
        title="Industrial Intelligence"
        titleAccent="Platform"
        subtitle="Enterprise-grade decision intelligence architecture"
        description="A complete intelligence ecosystem designed for manufacturing complexity. From data integration to executive insight, every layer engineered for industrial scale."
      />

      {/* Visual Banner Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${aiBrain})` }}
            initial={{ scale: 1.1 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 1.5 }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        </div>
        <CinematicLight variant="gold-radial" intensity="high" className="inset-0" />
        <ParticleDrift count={15} color="gold" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-3xl mx-auto">
            <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground gold-halo">
              The Neural Core
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Where human judgment meets machine intelligence. A cognitive system designed for the complexities of modern manufacturing.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Platform Architecture */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arm" className="opacity-30" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
        <HUDOverlay variant="orbits" className="opacity-20" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-20 relative">
            <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-foreground gold-halo">
              Platform Architecture
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Six integrated layers working in concert to transform manufacturing data into strategic advantage.
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {capabilities.map((capability, index) => (
              <ScrollReveal key={index} delay={index * 0.08}>
                <GlassCard variant="gold" className="p-8 h-full flex flex-col">
                  {/* Number with glow */}
                  <span className="absolute top-6 right-6 text-4xl font-bold text-neural-gold/10">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Icon with glow */}
                  <motion.div
                    className="inline-flex items-center justify-center w-14 h-14 mb-6 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                    whileHover={{
                      boxShadow: '0 0 25px hsl(47 98% 50% / 0.2)',
                      borderColor: 'hsl(var(--neural-gold) / 0.5)'
                    }}
                  >
                    {capability.icon}
                  </motion.div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold mb-3 text-foreground">
                    {capability.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-grow">
                    {capability.description}
                  </p>

                  {/* Features - with glowing separator */}
                  <ul className="space-y-2 pt-5 border-t border-neural-gold/10">
                    {capability.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                        <div className="w-1.5 h-1.5 rounded-full bg-neural-gold/60 shadow-[0_0_4px_hsl(47_98%_50%/0.4)]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center relative">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-foreground">
              Explore Platform Capabilities
            </h2>
            <p className="text-muted-foreground mb-10">
              Discover how each module delivers measurable value to your manufacturing operations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
              <Link to="/modules">
                <Button variant="hero" size="lg">
                  View Modules
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="glass" size="lg">
                  Speak With An Advisor
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Platform;
