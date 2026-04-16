import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Utensils, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  ArrowRight,
  Clock,
  RotateCcw,
  Shield
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import { Button } from "@/components/ui/button";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";

const FoodBeverage = () => {
  const challenges = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Shelf Life Management",
      description: "Complex FIFO/FEFO requirements across multiple SKUs, warehouses, and distribution channels lead to product waste and revenue loss.",
    },
    {
      icon: <RotateCcw className="w-5 h-5" />,
      title: "Recall Response Time",
      description: "Fragmented traceability systems delay recall execution, increasing liability exposure and brand damage during critical events.",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Food Safety Compliance",
      description: "FSMA, HACCP, and retailer audit requirements demand continuous monitoring and documentation that overwhelms operations teams.",
    },
    {
      icon: <Thermometer className="w-5 h-5" />,
      title: "Temperature Monitoring",
      description: "Cold chain integrity gaps create food safety risks and compliance violations that threaten product quality and consumer trust.",
    },
  ];

  const outcomes = [
    {
      metric: "< 4 hrs",
      label: "Recall Traceability",
      description: "Instant lot genealogy from farm to fork for rapid recall execution",
    },
    {
      metric: "35%",
      label: "Waste Reduction",
      description: "Predictive shelf life analytics minimize expired product losses",
    },
    {
      metric: "100%",
      label: "FSMA Compliance",
      description: "Automated documentation and monitoring for regulatory readiness",
    },
    {
      metric: "Real-Time",
      label: "Cold Chain Visibility",
      description: "Continuous temperature monitoring with automated alerts",
    },
  ];

  const capabilities = [
    {
      icon: <RotateCcw className="w-6 h-6" />,
      title: "Rapid Recall System",
      description: "One-click traceability from raw materials to finished goods. Execute recalls in hours, not days.",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Predictive Shelf Life",
      description: "AI-driven freshness forecasting optimizes inventory rotation and reduces waste across your supply chain.",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Compliance Dashboard",
      description: "Real-time FSMA, HACCP, and retailer audit readiness with automated documentation and alerts.",
    },
  ];

  return (
    <>
      <Helmet>
        <title>Food & Beverage Manufacturing Intelligence | Industrial Intelligence™</title>
        <meta 
          name="description" 
          content="Industrial Intelligence for Food & Beverage. Rapid recall traceability, predictive shelf life, FSMA compliance, and cold chain monitoring." 
        />
        <meta name="keywords" content="food manufacturing, beverage manufacturing, FSMA compliance, food safety, recall management, shelf life, cold chain, HACCP" />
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
                    <Utensils className="w-4 h-4 text-neural-gold" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
                      Food & Beverage
                    </span>
                  </motion.div>
                </ScrollReveal>

                <ScrollReveal delay={0.1}>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
                    From Farm to Fork.{" "}
                    <span className="text-gradient-gold">Complete Visibility.</span>
                  </h1>
                </ScrollReveal>

                <ScrollReveal delay={0.2}>
                  <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
                    Industrial Intelligence™ delivers instant recall traceability, predictive shelf life 
                    optimization, and complete FSMA compliance — protecting your brand and your consumers.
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
                  The Food Safety Imperative
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Consumer safety, brand reputation, and regulatory compliance demand complete supply chain visibility.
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
                  Protect Your Brand. Protect Your Consumers.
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
                  Purpose-built for food and beverage manufacturing excellence.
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
                    Ready to Transform Food Safety?
                  </h2>
                  <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                    Discover how Industrial Intelligence™ helps food & beverage leaders protect 
                    consumers and build unshakeable brand trust.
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

export default FoodBeverage;
