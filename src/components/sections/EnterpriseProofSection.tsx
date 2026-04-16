import { Shield, Lock, FileCheck, Users, Award, Globe } from "lucide-react";
import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";

const EnterpriseProofSection = () => {
  const trustPillars = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Governance & Security",
      description: "SOC 2 Type II compliant infrastructure with enterprise-grade access controls, audit trails, and role-based permissions.",
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Data Integrity",
      description: "Bank-level encryption at rest and in transit. Immutable audit logs ensure complete data integrity and chain of custody.",
    },
    {
      icon: <FileCheck className="w-6 h-6" />,
      title: "Compliance Ready",
      description: "Pre-configured for ISO 9001, IATF 16949, 21 CFR Part 11, and FSMA. Accelerate your audit readiness.",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Enterprise Onboarding",
      description: "Dedicated implementation teams. White-glove migration. Training programs tailored to your organization.",
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "99.9% Uptime SLA",
      description: "Enterprise-grade reliability with multi-region failover. Your operations never stop, neither do we.",
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Global Scale",
      description: "Multi-site, multi-language, multi-currency. Built for enterprises operating across borders.",
    },
  ];

  const testimonial = {
    quote: "Industrial Intelligence helped our leadership see the truth behind our operations. We didn't just digitize — we gained command.",
    author: "Chief Operating Officer",
    company: "Fortune 500 Manufacturing Enterprise",
  };

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
      
      {/* Cinematic lighting */}
      <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />
      
      {/* Subtle grid */}
      <motion.div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold) / 0.06) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold) / 0.06) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16 relative">
          <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-3 px-5 py-2 mb-8 rounded-full glass-card border-neural-gold/20"
          >
            <Shield className="w-4 h-4 text-neural-gold" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Enterprise Trust
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
            Built for the Boardroom
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
            The security, compliance, and governance standards that Fortune 500 leaders require.
          </p>
        </ScrollReveal>

        {/* Trust pillars grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-20">
          {trustPillars.map((pillar, index) => (
            <ScrollReveal key={index} delay={index * 0.08}>
              <GlassCard variant="default" className="p-7 h-full group" hoverEffect={true}>
                {/* Icon with frame */}
                <div className="flex items-start gap-5">
                  <motion.div 
                    className="flex-shrink-0 inline-flex items-center justify-center w-12 h-12 rounded-lg glass-card text-neural-gold group-hover:border-neural-gold/40 transition-all duration-300"
                    whileHover={{ 
                      boxShadow: '0 0 20px hsl(47 98% 50% / 0.15)',
                    }}
                  >
                    {pillar.icon}
                  </motion.div>
                  
                  <div className="flex-1">
                    <h3 className="text-base font-semibold mb-2 text-foreground group-hover:text-neural-gold transition-colors duration-300">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </ScrollReveal>
          ))}
        </div>

        {/* CEO Testimonial */}
        <ScrollReveal delay={0.5}>
          <div className="max-w-4xl mx-auto">
            <GlassCard variant="gold" className="p-10 md:p-14 text-center relative">
              {/* Quote marks */}
              <motion.span 
                className="absolute top-6 left-8 text-7xl text-neural-gold/10 font-serif"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                "
              </motion.span>
              
              <motion.blockquote 
                className="text-xl md:text-2xl lg:text-3xl font-light text-foreground leading-relaxed mb-8 relative z-10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                {testimonial.quote}
              </motion.blockquote>
              
              <div className="glow-separator w-24 mx-auto mb-6" />
              
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-sm font-semibold text-neural-gold uppercase tracking-wider mb-1">
                  {testimonial.author}
                </p>
                <p className="text-xs text-muted-foreground">
                  {testimonial.company}
                </p>
              </motion.div>
            </GlassCard>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default EnterpriseProofSection;
