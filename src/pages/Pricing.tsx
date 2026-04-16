import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";

const Pricing = () => {
  const packages = [
    {
      name: "Foundation",
      description: "Essential intelligence capabilities for single-facility operations seeking operational clarity.",
      scope: "Single Facility",
      features: [
        "Executive Dashboard",
        "Core Analytics Suite",
        "Standard Integrations",
        "Email Support",
        "Quarterly Reviews",
      ],
      cta: "Speak With Sales",
    },
    {
      name: "Enterprise",
      description: "Comprehensive intelligence platform for multi-facility operations requiring advanced capabilities.",
      scope: "Multi-Facility",
      featured: true,
      features: [
        "All Foundation Features",
        "Multi-Site Intelligence",
        "Decision Assistant",
        "Advanced Analytics",
        "Custom Integrations",
        "Dedicated Success Manager",
        "Monthly Strategy Sessions",
      ],
      cta: "Request Consultation",
    },
    {
      name: "Strategic",
      description: "Full-spectrum intelligence partnership for organizations pursuing operational transformation.",
      scope: "Enterprise-Wide",
      features: [
        "All Enterprise Features",
        "Custom Module Development",
        "Executive Advisory Services",
        "On-Site Implementation",
        "24/7 Premium Support",
        "Strategic Roadmap Planning",
        "Board-Level Reporting",
      ],
      cta: "Contact Leadership",
    },
  ];

  const faqItems = [
    {
      question: "How is pricing structured?",
      answer: "Pricing is customized based on operational scope, number of facilities, data volume, and required capabilities. We focus on delivering measurable ROI that justifies investment.",
    },
    {
      question: "What is the typical implementation timeline?",
      answer: "Implementation timelines vary based on scope and complexity. Foundation deployments typically complete within 8-12 weeks. Enterprise implementations follow a phased approach over 3-6 months.",
    },
    {
      question: "What ongoing support is included?",
      answer: "All packages include platform updates, security patches, and baseline support. Enterprise and Strategic packages include dedicated success management and strategic advisory services.",
    },
    {
      question: "Can we start with a pilot before full deployment?",
      answer: "Yes. We recommend a structured pilot approach that allows you to validate value before broader deployment. Pilots typically focus on a specific facility or process area.",
    },
  ];

  return (
    <Layout>
      <SEOHead path="/pricing" />

      <PageHeader
        badge="Investment"
        title="Enterprise"
        titleAccent="Pricing"
        subtitle="Transparent investment for measurable returns"
        description="Every engagement is structured around delivering measurable value. We work with your team to define success metrics and ensure ROI."
      />

      {/* Pricing Packages */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="joints" className="opacity-30" />
        <CinematicLight variant="dual" intensity="medium" className="inset-0" />
        <HUDOverlay variant="orbits" className="opacity-20" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {packages.map((pkg, index) => (
              <ScrollReveal key={index} delay={index * 0.1}>
                <GlassCard
                  variant={pkg.featured ? "gold" : "default"}
                  className={`p-8 h-full flex flex-col ${pkg.featured ? 'ring-1 ring-neural-gold/30' : ''}`}
                >
                  {/* Featured badge */}
                  {pkg.featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="text-[10px] font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full bg-gradient-to-r from-warm-gold via-neural-gold to-crown-gold text-arc-black shadow-[0_0_20px_hsl(47_98%_50%/0.3)]">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {/* Header */}
                  <div className="mb-8 pt-4">
                    <span className="text-xs font-semibold uppercase tracking-widest text-neural-gold/70 mb-2 block">
                      {pkg.scope}
                    </span>
                    <h3 className="text-2xl font-bold text-foreground mb-3">
                      {pkg.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {pkg.description}
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-10 flex-grow">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-neural-gold mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Link to="/contact">
                    <Button
                      variant={pkg.featured ? "hero" : "glass"}
                      size="lg"
                      className="w-full"
                    >
                      {pkg.cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground">
                Common Questions
              </h2>
            </div>

            <div className="space-y-6">
              {faqItems.map((item, index) => (
                <ScrollReveal key={index} delay={index * 0.08}>
                  <GlassCard variant="default" className="p-6">
                    <h3 className="text-base font-semibold text-foreground mb-3">
                      {item.question}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.answer}
                    </p>
                  </GlassCard>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark to-arc-black" />
        <CinematicLight variant="gold-radial" intensity="high" className="inset-0" />
        <ParticleDrift count={15} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center relative">
            <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-foreground">
              Discuss Your Requirements
            </h2>
            <p className="text-muted-foreground mb-10">
              Every manufacturing environment is unique. Let us understand your context and provide a tailored proposal.
            </p>
            <Link to="/contact">
              <Button variant="hero" size="lg">
                Request Strategy Call
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Pricing;