import { Brain, Shield, TrendingUp, FileText, Cpu } from "lucide-react";
import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";

const CapabilitiesSection = () => {
  const capabilities = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: "Decision Intelligence",
      description: "Transform complex data into clear, actionable strategic recommendations.",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Stability & Risk Insight",
      description: "Proactive identification of operational risks before they impact production.",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Performance Optimization",
      description: "Continuous improvement pathways driven by real-time operational intelligence.",
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Leadership Reporting",
      description: "Executive-grade insights designed for boardroom communication.",
    },
    {
      icon: <Cpu className="w-6 h-6" />,
      title: "Industrial AI Advisory",
      description: "Intelligent guidance synthesizing patterns across your entire operation.",
    },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
      
      {/* HUD overlay */}
      <HUDOverlay variant="orbits" className="opacity-30" />
      
      {/* HUD grid background */}
      <div 
        className="absolute inset-0 opacity-[0.02]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold)) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold)) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} 
      />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header with gold halo */}
        <ScrollReveal className="text-center mb-20 relative">
          <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card border-neural-gold/20"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Capabilities
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground gold-halo">
            What Industrial Intelligence™ Enables
          </h2>
        </ScrollReveal>

        {/* Capabilities grid - Glass cards in 5 columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          {capabilities.map((capability, index) => (
            <ScrollReveal key={index} delay={index * 0.08}>
              <GlassCard 
                variant="gold" 
                className="p-6 text-center h-full"
                hoverEffect={true}
              >
                {/* Icon with glow */}
                <motion.div 
                  className="inline-flex items-center justify-center w-12 h-12 mb-5 rounded-xl glass-card border-neural-gold/30 text-neural-gold mx-auto"
                  whileHover={{ 
                    boxShadow: '0 0 25px hsl(47 98% 50% / 0.25)',
                    borderColor: 'hsl(var(--neural-gold) / 0.5)'
                  }}
                >
                  {capability.icon}
                </motion.div>

                {/* Content */}
                <h3 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">
                  {capability.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {capability.description}
                </p>
              </GlassCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
      
      {/* Bottom glowing separator */}
      <div className="absolute bottom-0 left-0 right-0 glow-separator" />
    </section>
  );
};

export default CapabilitiesSection;