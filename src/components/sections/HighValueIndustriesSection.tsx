import { 
  Pill, 
  Utensils, 
  Cpu, 
  Cog, 
  FileText,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";

const HighValueIndustriesSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const industries = [
    {
      icon: <Pill className="w-7 h-7" />,
      title: "Pharma & Life Sciences",
      challenges: ["Batch record integrity", "21 CFR Part 11 compliance", "Audit trail gaps", "Quality deviation tracking"],
      outcomes: ["100% batch traceability", "Audit-ready documentation", "Real-time deviation alerts"],
    },
    {
      icon: <Utensils className="w-7 h-7" />,
      title: "Food & Beverage",
      challenges: ["Shelf life management", "Recall response time", "Food safety compliance", "Temperature monitoring"],
      outcomes: ["Instant recall traceability", "Predictive shelf life", "FSMA compliance dashboard"],
    },
    {
      icon: <Cpu className="w-7 h-7" />,
      title: "Electronics & EMS",
      challenges: ["First-pass yield variance", "Component lot traceability", "AOI/SPI data silos", "BOM version control"],
      outcomes: ["Yield optimization AI", "Component risk scoring", "Unified quality analytics"],
    },
    {
      icon: <Cog className="w-7 h-7" />,
      title: "Heavy Industrial & Capital Equipment",
      challenges: ["Project cost overruns", "Rework visibility", "Tolerance drift", "Multi-site coordination"],
      outcomes: ["Real-time project costing", "Tolerance intelligence", "Enterprise visibility"],
    },
    {
      icon: <FileText className="w-7 h-7" />,
      title: "Printing & Paper Converting",
      challenges: ["Makeready time waste", "Job changeover delays", "Substrate optimization", "Color consistency"],
      outcomes: ["40% faster makeready", "AI-driven scheduling", "Waste reduction analytics"],
    },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Deep background with vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-carbon-dark/80 to-background" />
      
      {/* Cinematic lighting */}
      <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
      
      {/* HUD grid pattern */}
      <motion.div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold) / 0.08) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold) / 0.08) 1px, transparent 1px)`,
          backgroundSize: '80px 80px'
        }}
      />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-20 relative">
          <GoldHalo size="lg" className="top-0 left-1/2 -translate-x-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-3 px-5 py-2 mb-8 rounded-full glass-card-gold border-neural-gold/20"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
            transition={{ duration: 0.3 }}
          >
            <span className="w-2 h-2 rounded-full bg-neural-gold animate-pulse" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Industrial 5.0 Sectors
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
            High-Value Industries.{" "}
            <span className="text-gradient-gold">Deep Expertise.</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Purpose-built intelligence for industries where precision, compliance, and operational excellence are non-negotiable.
          </p>
        </ScrollReveal>

        {/* Industries grid */}
        <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6 max-w-6xl mx-auto mb-16">
          {industries.map((industry, index) => (
            <ScrollReveal key={index} delay={index * 0.08}>
              <motion.div 
                className="group relative h-full"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <GlassCard 
                  variant={hoveredIndex === index ? "gold" : "default"} 
                  className="p-7 h-full transition-all duration-500"
                  hoverEffect={true}
                >
                  {/* Industry number */}
                  <span className="absolute top-5 right-5 text-4xl font-bold text-border/20 group-hover:text-neural-gold/15 transition-colors duration-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Icon */}
                  <motion.div 
                    className="inline-flex items-center justify-center w-12 h-12 mb-5 rounded-lg glass-card text-neural-gold transition-all duration-400"
                    style={{
                      borderColor: hoveredIndex === index ? 'hsl(var(--neural-gold) / 0.5)' : 'hsl(var(--border) / 0.3)',
                      boxShadow: hoveredIndex === index 
                        ? '0 0 20px hsl(47 98% 50% / 0.15)' 
                        : 'none',
                    }}
                  >
                    {industry.icon}
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold mb-5 text-foreground group-hover:text-neural-gold transition-colors duration-300">
                    {industry.title}
                  </h3>

                  {/* CEO-Level Challenges */}
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-3.5 h-3.5 text-signal-red" />
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-signal-red">
                        CEO Challenges
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {industry.challenges.map((challenge, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/50 mt-1.5 flex-shrink-0" />
                          {challenge}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Value Outcomes */}
                  <div className="pt-4 border-t border-neural-gold/10">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-3.5 h-3.5 text-neural-gold" />
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-neural-gold">
                        Value Outcomes
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {industry.outcomes.map((outcome, i) => (
                        <li key={i} className="text-xs text-foreground/80 flex items-start gap-2">
                          <TrendingUp className="w-3 h-3 text-neural-gold mt-0.5 flex-shrink-0" />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                </GlassCard>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        {/* View all CTA */}
        <ScrollReveal className="text-center" delay={0.5}>
          <Link 
            to="/industries" 
            className="group inline-flex items-center gap-3 px-8 py-4 rounded-lg glass-card-gold border-neural-gold/30 text-sm font-medium text-neural-gold hover:border-neural-gold/50 hover:shadow-glow-gold transition-all duration-300 uppercase tracking-wider"
          >
            <span>Explore All Industries</span>
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.div>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default HighValueIndustriesSection;
