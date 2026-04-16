import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Cpu, 
  BarChart3, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  ArrowRight,
  Layers,
  Eye,
  Zap
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import { Button } from "@/components/ui/button";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";

const Electronics = () => {
  const challenges = [
    {
      icon: <BarChart3 className="w-5 h-5" />,
      title: "First-Pass Yield Variance",
      description: "Process variability across SMT lines leads to inconsistent quality, rework costs, and customer escapes that damage OEM relationships.",
    },
    {
      icon: <Layers className="w-5 h-5" />,
      title: "Component Lot Traceability",
      description: "Complex multi-tier supply chains make it impossible to trace component lots through assembly, creating liability exposure during quality events.",
    },
    {
      icon: <Eye className="w-5 h-5" />,
      title: "AOI/SPI Data Silos",
      description: "Inspection data trapped in equipment-specific systems prevents holistic quality analysis and predictive defect prevention.",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "BOM Version Control",
      description: "Rapid product iteration and ECN management overwhelm manufacturing systems, leading to wrong-part assembly and costly scrap.",
    },
  ];

  const outcomes = [
    {
      metric: "15%",
      label: "Yield Improvement",
      description: "AI-driven process optimization reduces defects at source",
    },
    {
      metric: "100%",
      label: "Component Traceability",
      description: "Complete lot genealogy from supplier to finished assembly",
    },
    {
      metric: "60%",
      label: "Faster Root Cause",
      description: "Unified inspection analytics accelerate problem resolution",
    },
    {
      metric: "Zero",
      label: "BOM Escapes",
      description: "Real-time version control prevents wrong-part assembly",
    },
  ];

  const capabilities = [
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Yield Optimization AI",
      description: "Machine learning models predict and prevent defects by correlating process parameters with quality outcomes across all lines.",
    },
    {
      icon: <Layers className="w-6 h-6" />,
      title: "Component Risk Scoring",
      description: "Real-time supplier quality intelligence with lot-level risk assessment and automated quarantine triggers.",
    },
    {
      icon: <Eye className="w-6 h-6" />,
      title: "Unified Quality Analytics",
      description: "Consolidate AOI, SPI, and test data into a single intelligence layer for cross-line and cross-product analysis.",
    },
  ];

  return (
    <>
      <Helmet>
        <title>Electronics & EMS Manufacturing Intelligence | Industrial Intelligence™</title>
        <meta 
          name="description" 
          content="Industrial Intelligence for Electronics & EMS. Yield optimization AI, component traceability, unified quality analytics for PCB assembly." 
        />
        <meta name="keywords" content="electronics manufacturing, EMS, PCB assembly, SMT, yield optimization, component traceability, AOI, SPI, quality analytics" />
      </Helmet>

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />
        
        <main>
          {/* Hero Section */}
          <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-20">
            <div className="absolute inset-0 bg-gradient-to-b from-background-deep via-background to-background" />
            <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
            
            <motion.div 
              className="absolute inset-0 opacity-[0.02]"
              style={{
                backgroundImage: `linear-gradient(hsl(var(--neural-gold) / 0.08) 1px, transparent 1px),
                                  linear-gradient(90deg, hsl(var(--neural-gold) / 0.08) 1px, transparent 1px)`,
                backgroundSize: '60px 60px'
              }}
            />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto text-center">
                <ScrollReveal>
                  <motion.div 
                    className="inline-flex items-center gap-3 px-5 py-2 mb-8 rounded-full glass-card-gold border-neural-gold/20"
                  >
                    <Cpu className="w-4 h-4 text-neural-gold" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
                      Electronics & EMS
                    </span>
                  </motion.div>
                </ScrollReveal>

                <ScrollReveal delay={0.1}>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
                    Every Solder Joint.{" "}
                    <span className="text-gradient-gold">Every Component. Tracked.</span>
                  </h1>
                </ScrollReveal>

                <ScrollReveal delay={0.2}>
                  <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
                    Industrial Intelligence™ delivers AI-driven yield optimization, complete component 
                    traceability, and unified quality analytics — transforming EMS operations 
                    into precision manufacturing excellence.
                  </p>
                </ScrollReveal>

                <ScrollReveal delay={0.3}>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link to="/contact">
                      <Button variant="hero" size="xl">
                        Request Strategy Call
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link to="/platform">
                      <Button variant="glass" size="xl">
                        See The Platform
                      </Button>
                    </Link>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </section>

          {/* CEO Challenges Section */}
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-background via-carbon-dark/60 to-background" />
            <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <ScrollReveal className="text-center mb-16">
                <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full glass-card-red border-signal-red/20"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-signal-red" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-signal-red">
                    CEO-Level Challenges
                  </span>
                </motion.div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  The EMS Quality Imperative
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  OEM demands, supply chain complexity, and yield pressure require unprecedented visibility and control.
                </p>
              </ScrollReveal>

              <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                {challenges.map((challenge, index) => (
                  <ScrollReveal key={index} delay={index * 0.1}>
                    <GlassCard variant="default" className="p-7 h-full group" hoverEffect={true}>
                      <div className="flex items-start gap-5">
                        <motion.div 
                          className="flex-shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-lg glass-card text-signal-red group-hover:border-signal-red/40 transition-all duration-300"
                        >
                          {challenge.icon}
                        </motion.div>
                        <div>
                          <h3 className="text-base font-semibold mb-2 text-foreground">
                            {challenge.title}
                          </h3>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {challenge.description}
                          </p>
                        </div>
                      </div>
                    </GlassCard>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Value Outcomes Section */}
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
            <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <ScrollReveal className="text-center mb-16">
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full glass-card-gold border-neural-gold/20"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-neural-gold" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    Value Outcomes
                  </span>
                </motion.div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Precision Manufacturing. Proven Results.
                </h2>
              </ScrollReveal>

              <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                {outcomes.map((outcome, index) => (
                  <ScrollReveal key={index} delay={index * 0.1}>
                    <GlassCard variant="gold" className="p-6 text-center h-full" hoverEffect={true}>
                      <motion.span 
                        className="text-3xl font-bold text-gradient-gold block mb-2"
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                      >
                        {outcome.metric}
                      </motion.span>
                      <span className="text-sm font-semibold text-foreground block mb-2">
                        {outcome.label}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {outcome.description}
                      </p>
                    </GlassCard>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Capabilities Section */}
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-background via-carbon-dark/40 to-background" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <ScrollReveal className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Platform Capabilities
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Purpose-built for electronics manufacturing excellence.
                </p>
              </ScrollReveal>

              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {capabilities.map((capability, index) => (
                  <ScrollReveal key={index} delay={index * 0.1}>
                    <GlassCard variant="default" className="p-7 h-full group" hoverEffect={true}>
                      <motion.div 
                        className="inline-flex items-center justify-center w-12 h-12 mb-5 rounded-lg glass-card-gold text-neural-gold"
                      >
                        {capability.icon}
                      </motion.div>
                      <h3 className="text-lg font-semibold mb-3 text-foreground group-hover:text-neural-gold transition-colors">
                        {capability.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {capability.description}
                      </p>
                    </GlassCard>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark via-arc-black to-background" />
            <CinematicLight variant="dual" intensity="low" className="inset-0" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <ScrollReveal>
                <GlassCard variant="gold" className="max-w-3xl mx-auto p-10 md:p-14 text-center">
                  <TrendingUp className="w-10 h-10 text-neural-gold mx-auto mb-6" />
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    Ready to Transform EMS Operations?
                  </h2>
                  <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                    Discover how Industrial Intelligence™ helps electronics manufacturers 
                    achieve world-class yield and quality excellence.
                  </p>
                  <Link to="/contact">
                    <Button variant="hero" size="xl">
                      Request Strategy Call
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </GlassCard>
              </ScrollReveal>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Electronics;
