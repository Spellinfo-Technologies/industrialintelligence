import { Database, Brain, Command, Target } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";
import DataFlowBeam from "@/components/animations/DataFlowBeam";
import controlCenterHud from "@/assets/control-center-hud.jpg";

const PlatformSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.3 });

  const steps = [
    {
      icon: <Database className="w-6 h-6" />,
      title: "DATA",
      subtitle: "Collection & Integration",
      description: "Unified data layer across all systems",
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: "INTELLIGENCE",
      subtitle: "Analysis & Insights",
      description: "AI-powered pattern recognition",
    },
    {
      icon: <Command className="w-6 h-6" />,
      title: "COMMAND",
      subtitle: "Decision & Action",
      description: "Clear directives for your team",
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "OUTCOMES",
      subtitle: "Results & Growth",
      description: "Measurable performance gains",
    },
  ];

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-arc-black relative overflow-hidden">
      {/* Premium AI-generated control center HUD imagery */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${controlCenterHud})` }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.15 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--arc-black)/0.85)_50%,hsl(var(--arc-black))_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-transparent to-arc-black" />
      </div>
      
      {/* Background ambient glows */}
      <motion.div 
        className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-neural-gold/3 blur-[150px]"
        animate={{ 
          opacity: [0.3, 0.5, 0.3],
          x: [0, 20, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <motion.div 
        className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-power-red/3 blur-[150px]"
        animate={{ 
          opacity: [0.2, 0.4, 0.2],
          x: [0, -15, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
      />
      
      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div 
            className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-neural-gold/20 rounded-sm bg-neural-gold/5"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              The Platform
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            One Intelligence Layer
          </h2>
          <motion.p 
            className="text-xl md:text-2xl font-light text-gradient-gold mb-6"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Total Operational Clarity
          </motion.p>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Industrial Intelligence™ transforms complex industrial data into clear strategic insight — enabling informed leadership decisions at scale.
          </p>
        </ScrollReveal>

        {/* Flow diagram */}
        <div className="max-w-5xl mx-auto mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-0 relative">
            {/* Connecting line with flowing beam (desktop) */}
            <div className="hidden md:block absolute top-1/2 left-[12.5%] right-[12.5%] -translate-y-1/2">
              {/* Base line */}
              <motion.div 
                className="h-px bg-gradient-to-r from-neural-gold/20 via-neural-gold/40 to-neural-gold/20"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isInView ? 1 : 0 }}
                transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
              />
              {/* Flowing data beam */}
              <DataFlowBeam className="absolute inset-0" />
            </div>
            
            {steps.map((step, index) => (
              <ScrollReveal key={index} delay={index * 0.15}>
                <div className="relative flex flex-col items-center">
                  {/* Step card */}
                  <motion.div 
                    className="relative w-full p-6 md:p-8 bg-carbon-dark border border-border/30 text-center group"
                    whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.3)' }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* HUD corner accents */}
                    <motion.div 
                      className="absolute top-0 left-0 w-4 h-4 border-l border-t border-neural-gold/0 group-hover:border-neural-gold/40"
                      transition={{ duration: 0.4 }}
                    />
                    <motion.div 
                      className="absolute bottom-0 right-0 w-4 h-4 border-r border-b border-neural-gold/0 group-hover:border-neural-gold/40"
                      transition={{ duration: 0.4 }}
                    />
                    
                    {/* Icon with frame and glow */}
                    <motion.div 
                      className="relative inline-flex items-center justify-center w-14 h-14 mb-5 border border-neural-gold/30 bg-arc-black text-neural-gold"
                      whileHover={{ 
                        boxShadow: '0 0 25px hsl(var(--neural-gold) / 0.3)',
                      }}
                      animate={isInView ? { 
                        opacity: [0, 1],
                        y: [10, 0],
                      } : {}}
                      transition={{ 
                        duration: 0.6, 
                        delay: 0.5 + index * 0.2,
                        ease: [0.25, 0.1, 0.25, 1] 
                      }}
                    >
                      <motion.div
                        animate={isInView ? { 
                          opacity: [0.5, 1, 0.5],
                        } : {}}
                        transition={{ 
                          duration: 3, 
                          repeat: Infinity, 
                          delay: index * 0.5,
                          ease: [0.25, 0.1, 0.25, 1] 
                        }}
                      >
                        {step.icon}
                      </motion.div>
                    </motion.div>
                    
                    {/* Text */}
                    <h3 className="text-sm font-bold text-foreground mb-1 tracking-widest">{step.title}</h3>
                    <p className="text-xs font-medium text-neural-gold/80 mb-3 uppercase tracking-wider">{step.subtitle}</p>
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  </motion.div>

                  {/* Arrow connector (mobile) */}
                  {index < steps.length - 1 && (
                    <div className="flex md:hidden items-center justify-center py-4">
                      <motion.div 
                        className="w-px h-8 bg-gradient-to-b from-neural-gold/40 to-neural-gold/10"
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: isInView ? 1 : 0 }}
                        transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                      />
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Bottom visualization */}
        <ScrollReveal className="max-w-3xl mx-auto" delay={0.6}>
          <motion.div 
            className="h-px w-full bg-gradient-to-r from-transparent via-neural-gold/50 to-transparent"
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
              boxShadow: [
                '0 0 10px hsl(var(--neural-gold) / 0.1)',
                '0 0 20px hsl(var(--neural-gold) / 0.2)',
                '0 0 10px hsl(var(--neural-gold) / 0.1)',
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
          />
          <div className="flex justify-center mt-6">
            <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase tracking-widest">
              <motion.div 
                className="w-8 h-px bg-neural-gold/30"
                animate={{ scaleX: [0.5, 1, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
              />
              <span>Continuous Intelligence Flow</span>
              <motion.div 
                className="w-8 h-px bg-neural-gold/30"
                animate={{ scaleX: [0.5, 1, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 0.5 }}
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default PlatformSection;
