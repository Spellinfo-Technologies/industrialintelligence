import { Shield, Server, Expand, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import BlueprintOverlay from "@/components/animations/BlueprintOverlay";

const EnterpriseReadinessSection = () => {
  const pillars = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Security",
      description: "SOC 2 Type II certified. ISO 27001 compliant. Enterprise-grade protection for your operational intelligence.",
    },
    {
      icon: <Server className="w-6 h-6" />,
      title: "Reliability",
      description: "99.9% uptime SLA. Redundant infrastructure. Mission-critical availability for continuous operations.",
    },
    {
      icon: <Expand className="w-6 h-6" />,
      title: "Scalability",
      description: "From single facility to global deployment. Architecture designed to grow with your ambition.",
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Data Governance",
      description: "Complete audit trails. Role-based access. Compliance frameworks for regulated industries.",
    },
  ];

  return (
    <section className="py-24 md:py-32 bg-arc-black border-t border-border/30 relative overflow-hidden">
      {/* Blueprint overlay */}
      <BlueprintOverlay />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div 
            className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-neural-gold/20 rounded-sm bg-neural-gold/5"
            whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Enterprise Ready
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Enterprise Readiness
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Infrastructure and governance built for the world's most demanding manufacturing enterprises.
          </p>
        </ScrollReveal>

        {/* Pillars grid */}
        <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {pillars.map((pillar, index) => (
            <ScrollReveal key={index} delay={index * 0.1}>
              <motion.div 
                className="group p-6 bg-carbon-dark border border-border/30 text-center h-full"
                whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.25)' }}
                transition={{ duration: 0.4 }}
              >
                {/* Icon with animation */}
                <motion.div 
                  className="inline-flex items-center justify-center w-12 h-12 mb-5 border border-neural-gold/30 bg-arc-black text-neural-gold"
                  whileHover={{ 
                    boxShadow: '0 0 25px hsl(var(--neural-gold) / 0.2)',
                    borderColor: 'hsl(var(--neural-gold) / 0.5)',
                  }}
                  transition={{ duration: 0.4 }}
                >
                  <motion.div
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity, 
                      delay: index * 0.5,
                      ease: [0.25, 0.1, 0.25, 1] 
                    }}
                  >
                    {pillar.icon}
                  </motion.div>
                </motion.div>

                {/* Content */}
                <h3 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">
                  {pillar.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        {/* Link to security page */}
        <ScrollReveal className="text-center mt-10" delay={0.5}>
          <Link 
            to="/security" 
            className="group inline-flex items-center gap-2 text-xs font-medium text-neural-gold hover:text-crown-gold transition-colors uppercase tracking-wider"
          >
            View Security Documentation 
            <motion.span
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1] }}
            >
              →
            </motion.span>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default EnterpriseReadinessSection;
