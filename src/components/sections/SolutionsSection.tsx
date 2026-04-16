import { TrendingUp, Eye, Shield, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import RoboticsLayer from "@/components/animations/RoboticsLayer";

const SolutionsSection = () => {
  const solutions = [
    {
      icon: <TrendingUp className="w-7 h-7" />,
      title: "Factory Performance Optimization",
      description: "Improve output reliability, process stability and operational insight. Drive measurable improvements across your production floor through data-driven intelligence.",
      outcomes: ["OEE improvement", "Downtime reduction", "Process stability"],
    },
    {
      icon: <Eye className="w-7 h-7" />,
      title: "Production Intelligence & Visibility",
      description: "Unify plant intelligence into one executive-ready view. Eliminate information silos and create a single source of operational truth across all facilities.",
      outcomes: ["Unified visibility", "Real-time insight", "Cross-plant clarity"],
    },
    {
      icon: <Shield className="w-7 h-7" />,
      title: "Quality & Risk Stability",
      description: "Reduce repeat issues and emerging operational risk. Proactive intelligence that identifies problems before they impact production or customers.",
      outcomes: ["Risk reduction", "Quality consistency", "Issue prevention"],
    },
    {
      icon: <DollarSign className="w-7 h-7" />,
      title: "Profit & Strategic Impact",
      description: "Understand how operations influence your bottom line. Connect operational decisions to financial outcomes with clarity and precision.",
      outcomes: ["Margin visibility", "Cost attribution", "ROI clarity"],
    },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-section" />
      
      {/* Robotics arc layer */}
      <RoboticsLayer variant="arc" />
      
      {/* Red ambient lighting */}
      <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
      
      {/* Top glowing separator */}
      <div className="absolute top-0 left-0 right-0 glow-separator" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header with gold halo */}
        <ScrollReveal className="text-center mb-20 relative">
          <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card border-neural-gold/20"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Solutions
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-5 text-foreground gold-halo">
            Solutions Designed For Real-World
          </h2>
          <p className="text-xl md:text-2xl font-light text-gradient-gold text-glow-gold">
            Manufacturing Leadership
          </p>
        </ScrollReveal>

        {/* Solutions grid - Glass cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {solutions.map((solution, index) => (
            <ScrollReveal key={index} delay={index * 0.1}>
              <GlassCard variant="gold" className="p-8 h-full">
                {/* Number with glow */}
                <span className="absolute top-6 right-6 text-5xl font-bold text-neural-gold/10">
                  {String(index + 1).padStart(2, '0')}
                </span>

                {/* Icon with glow */}
                <motion.div 
                  className="relative inline-flex items-center justify-center w-14 h-14 mb-6 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                  whileHover={{ 
                    boxShadow: '0 0 30px hsl(47 98% 50% / 0.2)',
                    borderColor: 'hsl(var(--neural-gold) / 0.5)'
                  }}
                  transition={{ duration: 0.4 }}
                >
                  {solution.icon}
                </motion.div>

                {/* Content */}
                <h3 className="text-xl font-semibold mb-4 text-foreground">
                  {solution.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  {solution.description}
                </p>

                {/* Outcomes with glowing separator */}
                <div className="flex flex-wrap gap-2 pt-5 border-t border-neural-gold/10">
                  {solution.outcomes.map((outcome, i) => (
                    <span 
                      key={i}
                      className="text-[10px] px-3 py-1.5 rounded-md glass-card border-neural-gold/20 text-neural-gold/80 uppercase tracking-wider"
                    >
                      {outcome}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
      
      {/* Bottom separator */}
      <div className="absolute bottom-0 left-0 right-0 glow-separator" />
    </section>
  );
};

export default SolutionsSection;