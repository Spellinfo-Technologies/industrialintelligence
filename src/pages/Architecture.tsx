import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { Database, Brain, Cpu, Cloud, Workflow, Monitor, ArrowRight, ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";

const Architecture = () => {
  const architectureLayers = [
    {
      layer: "01",
      icon: <Database className="w-7 h-7" />,
      title: "Data Integration Layer",
      description: "The foundation of industrial intelligence. Secure connections to ERP, MES, SCADA, IoT sensors, and legacy systems. Standardized data pipelines that transform raw operational data into intelligence-ready formats.",
      capabilities: ["350+ pre-built connectors", "Real-time streaming", "Batch processing", "Data quality validation"],
    },
    {
      layer: "02",
      icon: <Cloud className="w-7 h-7" />,
      title: "Unified Data Platform",
      description: "A single source of truth for all manufacturing data. Time-series optimization, contextual enrichment, and cross-domain correlation enabling comprehensive operational understanding.",
      capabilities: ["Petabyte scale", "Sub-second queries", "Historical depth", "Cross-site aggregation"],
    },
    {
      layer: "03",
      icon: <Brain className="w-7 h-7" />,
      title: "Intelligence Engine",
      description: "The cognitive core of the platform. Machine learning models trained on manufacturing patterns, statistical engines for anomaly detection, and optimization algorithms for continuous improvement.",
      capabilities: ["Pattern recognition", "Predictive analytics", "Prescriptive recommendations", "Continuous learning"],
    },
    {
      layer: "04",
      icon: <Cpu className="w-7 h-7" />,
      title: "Decision Processing",
      description: "Where intelligence becomes action. Alert prioritization, recommendation generation, scenario simulation, and decision tracking — all optimized for manufacturing decision velocity.",
      capabilities: ["Alert intelligence", "Scenario modeling", "Impact simulation", "Decision logging"],
    },
    {
      layer: "05",
      icon: <Workflow className="w-7 h-7" />,
      title: "Orchestration Layer",
      description: "Coordinating intelligence across the enterprise. Workflow automation, cross-system actions, and notification management ensuring the right insights reach the right people.",
      capabilities: ["Workflow automation", "Cross-system actions", "Notification routing", "Escalation management"],
    },
    {
      layer: "06",
      icon: <Monitor className="w-7 h-7" />,
      title: "Experience Layer",
      description: "Executive-grade interfaces designed for manufacturing leadership. Dashboards, reports, and decision support tools optimized for clarity and actionability.",
      capabilities: ["Executive dashboards", "Mobile experience", "Embedded analytics", "Custom reporting"],
    },
  ];

  return (
    <Layout>
      <Helmet>
        <title>Architecture & Intelligence Engine — Industrial Intelligence™</title>
        <meta name="description" content="Explore the Industrial Intelligence™ architecture. Six integrated layers from data integration to executive experience, designed for manufacturing scale." />
      </Helmet>

      <PageHeader
        badge="Technical Architecture"
        title="Intelligence"
        titleAccent="Engine"
        subtitle="The architecture of industrial intelligence"
        description="A purpose-built technology stack designed for the unique demands of manufacturing intelligence. Every layer optimized for operational scale and executive clarity."
      />

      {/* Architecture Flow */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arm" className="opacity-25" />
        <HUDOverlay variant="orbits" className="opacity-20" />
        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
        
        {/* Connecting line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px hidden lg:block" style={{
          background: 'linear-gradient(180deg, transparent 0%, hsl(47 98% 50% / 0.2) 10%, hsl(47 98% 50% / 0.2) 90%, transparent 100%)'
        }} />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {architectureLayers.map((layer, index) => (
              <ScrollReveal key={index} delay={index * 0.1}>
                <div className="relative">
                  {/* Layer number badge */}
                  <motion.div 
                    className="hidden lg:flex absolute left-1/2 -translate-x-1/2 -top-4 items-center justify-center w-10 h-10 rounded-full glass-card border-neural-gold/30 text-neural-gold text-xs font-bold z-10"
                    whileHover={{ 
                      boxShadow: '0 0 20px hsl(47 98% 50% / 0.3)',
                      borderColor: 'hsl(var(--neural-gold) / 0.5)'
                    }}
                  >
                    {layer.layer}
                  </motion.div>

                  <GlassCard variant="gold" className="p-8 lg:ml-8">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <motion.div 
                          className="inline-flex items-center justify-center w-14 h-14 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                          whileHover={{ 
                            boxShadow: '0 0 25px hsl(47 98% 50% / 0.2)',
                            borderColor: 'hsl(var(--neural-gold) / 0.5)'
                          }}
                        >
                          {layer.icon}
                        </motion.div>
                      </div>

                      {/* Content */}
                      <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xs font-bold text-neural-gold lg:hidden">Layer {layer.layer}</span>
                          <h3 className="text-lg font-semibold text-foreground">
                            {layer.title}
                          </h3>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                          {layer.description}
                        </p>

                        {/* Capabilities */}
                        <div className="flex flex-wrap gap-2">
                          {layer.capabilities.map((cap, i) => (
                            <span 
                              key={i} 
                              className="text-[10px] px-3 py-1.5 rounded-full glass-card border-neural-gold/10 text-muted-foreground uppercase tracking-wider"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </GlassCard>

                  {/* Arrow between layers */}
                  {index < architectureLayers.length - 1 && (
                    <div className="flex justify-center py-4 lg:hidden">
                      <motion.div
                        animate={{ y: [0, 5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <ArrowDown className="w-4 h-4 text-neural-gold/40" />
                      </motion.div>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Specs */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
        <ParticleDrift count={8} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />
        
        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal className="text-center mb-16">
              <GoldHalo size="md" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground">
                Technical Specifications
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Built for enterprise scale, designed for manufacturing complexity.
              </p>
            </ScrollReveal>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { value: "350+", label: "Pre-built Connectors" },
                { value: "<100ms", label: "Query Response Time" },
                { value: "99.9%", label: "Platform Uptime SLA" },
              ].map((spec, i) => (
                <ScrollReveal key={i} delay={i * 0.1}>
                  <GlassCard variant="gold" className="p-8 text-center">
                    <motion.p 
                      className="text-4xl font-bold text-gradient-gold mb-2"
                      whileHover={{ scale: 1.05 }}
                    >
                      {spec.value}
                    </motion.p>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">{spec.label}</p>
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
              Explore Technical Capabilities
            </h2>
            <p className="text-muted-foreground mb-8">
              Request a technical deep-dive with our solution architects.
            </p>
            <Link to="/contact">
              <Button variant="hero" size="lg">
                Speak With An Advisor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Architecture;
