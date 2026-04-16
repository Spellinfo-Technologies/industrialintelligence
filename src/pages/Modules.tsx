import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Factory,
  Brain,
  AlertTriangle,
  BarChart3,
  Workflow,
  DollarSign,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";

const Modules = () => {
  const modules = [
    {
      icon: <LayoutDashboard className="w-7 h-7" />,
      title: "Executive Intelligence Dashboard",
      category: "Strategic Command",
      description: "A comprehensive command center for manufacturing leadership. Real-time visibility across all operations with drill-down capability from enterprise summary to machine-level detail.",
      keyFeatures: ["Cross-facility overview", "KPI synthesis", "Trend visualization", "Alert prioritization"],
    },
    {
      icon: <Factory className="w-7 h-7" />,
      title: "Factory Comparison & Performance",
      category: "Operational Analysis",
      description: "Benchmark performance across facilities, lines, and shifts. Identify top performers, understand variance drivers, and propagate best practices systematically.",
      keyFeatures: ["Multi-site benchmarking", "Shift analysis", "Line comparison", "Best practice identification"],
    },
    {
      icon: <Brain className="w-7 h-7" />,
      title: "Decision Assistant",
      category: "Intelligence Support",
      description: "AI-powered recommendations for operational decisions. Contextual guidance based on historical patterns, current conditions, and strategic objectives.",
      keyFeatures: ["Recommendation engine", "Scenario modeling", "Impact projection", "Decision logging"],
    },
    {
      icon: <AlertTriangle className="w-7 h-7" />,
      title: "Risk & Variance Intelligence",
      category: "Risk Management",
      description: "Proactive identification of operational risks and performance variance. Early warning systems that enable preventive action before issues escalate.",
      keyFeatures: ["Anomaly detection", "Risk scoring", "Variance analysis", "Predictive alerts"],
    },
    {
      icon: <BarChart3 className="w-7 h-7" />,
      title: "Quality Stability Analysis",
      category: "Quality Assurance",
      description: "Statistical process control and quality trend analysis. Maintain consistency, reduce defects, and ensure customer satisfaction through data-driven quality management.",
      keyFeatures: ["SPC integration", "Quality trending", "Defect analysis", "Customer impact tracking"],
    },
    {
      icon: <Workflow className="w-7 h-7" />,
      title: "Production Optimization Pathways",
      category: "Process Excellence",
      description: "Systematic identification of optimization opportunities. From scheduling improvements to resource allocation, data-driven pathways to operational excellence.",
      keyFeatures: ["Bottleneck identification", "Schedule optimization", "Resource balancing", "Capacity planning"],
    },
    {
      icon: <DollarSign className="w-7 h-7" />,
      title: "Profit Impact Insights",
      category: "Financial Intelligence",
      description: "Connect operational decisions to financial outcomes. Understand the profit implications of every choice, from material usage to production scheduling.",
      keyFeatures: ["Cost attribution", "Margin analysis", "ROI projection", "Financial scenario modeling"],
    },
  ];

  return (
    <Layout>
      <SEOHead path="/modules" />

      <PageHeader
        badge="Capabilities"
        title="Modules &"
        titleAccent="Capabilities"
        subtitle="Purpose-built intelligence modules"
        description="Each module addresses specific manufacturing challenges with precision. Together, they form a comprehensive intelligence ecosystem."
      />

      {/* Modules Grid */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arc" className="opacity-25" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
        <HUDOverlay variant="circles" className="opacity-20" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {modules.map((module, index) => (
              <ScrollReveal key={index} delay={index * 0.08}>
                <GlassCard variant="gold" className="p-8 h-full">
                  <div className="flex gap-6">
                    {/* Icon with glow */}
                    <div className="flex-shrink-0">
                      <motion.div
                        className="inline-flex items-center justify-center w-14 h-14 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                        whileHover={{
                          boxShadow: '0 0 25px hsl(47 98% 50% / 0.2)',
                          borderColor: 'hsl(var(--neural-gold) / 0.5)'
                        }}
                      >
                        {module.icon}
                      </motion.div>
                    </div>

                    {/* Content */}
                    <div className="flex-grow">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-neural-gold/70 mb-1 block">
                        {module.category}
                      </span>
                      <h3 className="text-lg font-semibold mb-3 text-foreground">
                        {module.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                        {module.description}
                      </p>

                      {/* Key Features - glass pills */}
                      <div className="flex flex-wrap gap-2">
                        {module.keyFeatures.map((feature, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-3 py-1.5 rounded-md glass-card border-neural-gold/20 text-muted-foreground uppercase tracking-wider"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center relative">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-foreground">
              See The Platform In Action
            </h2>
            <p className="text-muted-foreground mb-10">
              Request a personalized demonstration tailored to your industry and operational challenges.
            </p>
            <Link to="/contact">
              <Button variant="hero" size="lg">
                Request Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Modules;