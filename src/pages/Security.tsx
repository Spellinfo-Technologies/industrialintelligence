import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, Server, FileCheck, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";

const Security = () => {
  const securityPillars = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Enterprise-Grade Infrastructure",
      description: "Multi-tier security architecture designed for mission-critical manufacturing environments. Infrastructure that meets the standards of global enterprises.",
      features: [
        "SOC 2 Type II certified infrastructure",
        "ISO 27001 compliant processes",
        "99.9% uptime SLA",
        "Geographic redundancy",
      ],
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: "Data Protection",
      description: "Comprehensive data protection measures ensuring your operational intelligence remains secure at rest and in transit.",
      features: [
        "AES-256 encryption at rest",
        "TLS 1.3 in transit",
        "Customer-managed encryption keys",
        "Data isolation per tenant",
      ],
    },
    {
      icon: <Eye className="w-8 h-8" />,
      title: "Access Control",
      description: "Granular access management ensuring the right people have the right access to the right information at the right time.",
      features: [
        "Role-based access control (RBAC)",
        "Multi-factor authentication",
        "Single sign-on (SSO) integration",
        "Session management and timeout",
      ],
    },
    {
      icon: <Server className="w-8 h-8" />,
      title: "Network Security",
      description: "Defense-in-depth network security protecting your data and operations from external and internal threats.",
      features: [
        "Web application firewall (WAF)",
        "DDoS protection",
        "Intrusion detection systems",
        "Regular penetration testing",
      ],
    },
    {
      icon: <FileCheck className="w-8 h-8" />,
      title: "Compliance & Audit",
      description: "Comprehensive audit capabilities and compliance support for regulated manufacturing environments.",
      features: [
        "Complete audit logging",
        "Compliance reporting",
        "Data retention policies",
        "Export controls compliance",
      ],
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Privacy & Governance",
      description: "Privacy-first design principles ensuring responsible handling of your operational data.",
      features: [
        "GDPR compliance",
        "Data processing agreements",
        "Privacy impact assessments",
        "Right to deletion",
      ],
    },
  ];

  const certifications = [
    "SOC 2 Type II",
    "ISO 27001",
    "GDPR Compliant",
    "CCPA Compliant",
  ];

  return (
    <Layout>
      <SEOHead path="/security" />

      <PageHeader
        badge="Security & Compliance"
        title="Security &"
        titleAccent="Trust"
        subtitle="Enterprise-grade security architecture"
        description="Your operational intelligence deserves protection. We've built security into every layer of our platform, meeting the standards of the world's most demanding enterprises."
      />

      {/* Certifications Banner */}
      <section className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 bg-carbon-dark" />
        <div className="absolute inset-0 glass-card" />
        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {certifications.map((cert, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <CheckCircle2 className="w-4 h-4 text-neural-gold" />
                <span className="text-sm font-medium text-foreground uppercase tracking-wider">{cert}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Pillars */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="joints" className="opacity-20" />
        <HUDOverlay variant="data-ticks" className="opacity-15" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-16">
            <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground gold-halo">
              Security Architecture
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Six integrated security domains ensuring comprehensive protection for your manufacturing intelligence.
            </p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {securityPillars.map((pillar, index) => (
              <ScrollReveal key={index} delay={index * 0.08}>
                <GlassCard variant="gold" className="p-8 h-full">
                  {/* Icon */}
                  <motion.div
                    className="inline-flex items-center justify-center w-14 h-14 mb-6 rounded-xl glass-card border-neural-gold/30 text-neural-gold"
                    whileHover={{
                      boxShadow: '0 0 25px hsl(47 98% 50% / 0.2)',
                      borderColor: 'hsl(var(--neural-gold) / 0.5)'
                    }}
                  >
                    {pillar.icon}
                  </motion.div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold mb-3 text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    {pillar.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2 pt-4 border-t border-neural-gold/10">
                    {pillar.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                        <div className="w-1.5 h-1.5 rounded-full bg-neural-gold/60 shadow-[0_0_4px_hsl(47_98%_50%/0.4)]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Statement */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <ParticleDrift count={10} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-4xl mx-auto text-center">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-6 text-foreground">
              Our Security Commitment
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-10">
              We understand that manufacturing intelligence is mission-critical. That's why we've invested in building a security architecture that meets the expectations of global enterprises. Our commitment extends beyond compliance — we maintain continuous security improvement as a core operational priority.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/contact">
                <Button variant="hero" size="lg">
                  Request Security Documentation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Security;
