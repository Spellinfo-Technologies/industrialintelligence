import { Eye, Settings, Zap, TrendingUp, Expand, Shield } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";

const ValueSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });

  const values = [
    {
      icon: <Eye className="w-5 h-5" />,
      title: "Clarity",
      description: "Leadership-ready intelligence. See your entire operation with precision.",
    },
    {
      icon: <Settings className="w-5 h-5" />,
      title: "Control",
      description: "Confident operational command. Every decision backed by insight.",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Efficiency",
      description: "Smarter resource utilization. Do more with less, intelligently.",
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: "Profitability",
      description: "Measured financial impact. Intelligence that contributes to margins.",
    },
    {
      icon: <Expand className="w-5 h-5" />,
      title: "Scalability",
      description: "Enterprise-grade expansion readiness. Grow without constraints.",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Confidence",
      description: "Operate without uncertainty. Lead with the full picture.",
    },
  ];

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-carbon-dark border-t border-border/30">
      <div className="container px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div 
            className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-neural-gold/20 rounded-sm bg-neural-gold/5"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Value & ROI
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Meaningful Value — Delivered
          </h2>
          <motion.p 
            className="text-xl font-light text-gradient-gold"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 4, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Quietly & Precisely
          </motion.p>
        </ScrollReveal>

        {/* Values grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
          {values.map((value, index) => (
            <motion.div
              key={index}
              className="group relative p-6 bg-arc-black border border-border/30 hover:border-neural-gold/30 transition-colors duration-500 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ 
                duration: 0.8, 
                delay: index * 0.1,
                ease: [0.25, 0.1, 0.25, 1] 
              }}
              whileHover={{ 
                borderColor: 'hsl(var(--neural-gold) / 0.3)',
              }}
            >
              {/* Corner accent */}
              <motion.div 
                className="absolute top-0 left-0 w-3 h-3 border-l border-t border-neural-gold/0 group-hover:border-neural-gold/30"
                transition={{ duration: 0.4 }}
              />
              
              {/* Icon with fade-in and glow */}
              <motion.div 
                className="inline-flex items-center justify-center w-10 h-10 mb-4 border border-border/50 text-neural-gold group-hover:border-neural-gold/40"
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ 
                  duration: 1, 
                  delay: 0.3 + index * 0.1,
                  ease: [0.25, 0.1, 0.25, 1] 
                }}
                whileHover={{ 
                  boxShadow: '0 0 20px hsl(var(--neural-gold) / 0.25)',
                }}
              >
                <motion.div
                  animate={isInView ? { opacity: [0.7, 1, 0.7] } : {}}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    delay: index * 0.3,
                    ease: [0.25, 0.1, 0.25, 1] 
                  }}
                >
                  {value.icon}
                </motion.div>
              </motion.div>
              
              {/* Content */}
              <h3 className="text-sm font-semibold mb-2 text-foreground uppercase tracking-wide">
                {value.title}
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValueSection;
