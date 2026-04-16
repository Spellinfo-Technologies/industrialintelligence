import { Handshake, Users, Layers, Building2, Globe } from "lucide-react";
import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import RoboticsLayer from "@/components/animations/RoboticsLayer";

const WhyUsSection = () => {
  const differentiators = [
    {
      icon: <Handshake className="w-5 h-5" />,
      title: "Premium Partnership Model",
      description: "We don't just deploy software — we commit to your operational success through genuine partnership.",
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Human-First Industrial 5.0 Philosophy",
      description: "Technology that amplifies human judgment, never replaces it. Your team remains in command.",
    },
    {
      icon: <Layers className="w-5 h-5" />,
      title: "Deep Industry & Operations Understanding",
      description: "We speak manufacturing. Our solutions reflect decades of industry experience.",
    },
    {
      icon: <Building2 className="w-5 h-5" />,
      title: "Enterprise-Grade Architecture",
      description: "Built for scale. Security, reliability and performance that enterprises demand.",
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Global Scale Mindset",
      description: "From single-facility pilots to worldwide deployments. We grow with your ambition.",
    },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-section" />
      
      {/* Robotics layer */}
      <RoboticsLayer variant="arm" className="opacity-30" />
      
      {/* Red ambient */}
      <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
      
      {/* Top glowing separator */}
      <div className="absolute top-0 left-0 right-0 glow-separator-red" />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card-red border-power-red/20"
            whileHover={{ borderColor: 'hsl(var(--power-red) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-signal-red">
              Why Industrial Intelligence
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            Built For Leaders Who Think Long-Term
          </h2>
        </ScrollReveal>

        {/* Differentiators - Glass cards */}
        <div className="max-w-4xl mx-auto space-y-5">
          {differentiators.map((item, index) => (
            <ScrollReveal key={index} delay={index * 0.08}>
              <GlassCard variant="gold" className="p-6" hoverEffect={true}>
                <div className="flex items-start gap-6">
                  {/* Icon with glow */}
                  <motion.div 
                    className="flex-shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-lg glass-card border-neural-gold/30 text-neural-gold"
                    whileHover={{ 
                      boxShadow: '0 0 20px hsl(47 98% 50% / 0.2)',
                      borderColor: 'hsl(var(--neural-gold) / 0.5)'
                    }}
                  >
                    {item.icon}
                  </motion.div>

                  {/* Content */}
                  <div>
                    <h3 className="text-base font-semibold mb-2 text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;