import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Clock, DollarSign, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";
import { getIndustriesWithCaseStudies } from "@/lib/industries.config";

const iconMap: Record<string, React.ReactNode> = {
  'OEE': <TrendingUp className="w-5 h-5" />,
  'Waste': <Target className="w-5 h-5" />,
  'Time': <Clock className="w-5 h-5" />,
  'Cost': <DollarSign className="w-5 h-5" />,
  'Lead': <Clock className="w-5 h-5" />,
  'Quality': <Target className="w-5 h-5" />,
  'Inventory': <TrendingUp className="w-5 h-5" />,
  'Margin': <DollarSign className="w-5 h-5" />,
  'Delivery': <Clock className="w-5 h-5" />,
  'Planning': <TrendingUp className="w-5 h-5" />,
  'Capacity': <DollarSign className="w-5 h-5" />,
  'Traceability': <Target className="w-5 h-5" />,
  'Audit': <Clock className="w-5 h-5" />,
  'Deviation': <Target className="w-5 h-5" />,
  'Batch': <Clock className="w-5 h-5" />,
  'Cycle': <Clock className="w-5 h-5" />,
  'Fabric': <Target className="w-5 h-5" />,
  'Efficiency': <TrendingUp className="w-5 h-5" />,
  'WIP': <TrendingUp className="w-5 h-5" />,
};

function getIcon(label: string): React.ReactNode {
  for (const [key, icon] of Object.entries(iconMap)) {
    if (label.includes(key)) return icon;
  }
  return <TrendingUp className="w-5 h-5" />;
}

const CaseStudies = () => {
  const industriesWithCaseStudies = getIndustriesWithCaseStudies();

  return (
    <Layout>
      <SEOHead path="/case-studies" />

      <PageHeader
        badge="Proven Results"
        badgeColor="red"
        title="Case"
        titleAccent="Studies"
        subtitle="Measurable outcomes for manufacturing leaders"
        description="Real results from real implementations. Every case study reflects the transformative impact of decision intelligence."
      />

      {/* Case Studies */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="arm" className="opacity-20" />
        <HUDOverlay variant="orbits" className="opacity-15" />
        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="space-y-16 max-w-5xl mx-auto">
            {industriesWithCaseStudies.map((industry, index) => {
              const study = industry.caseStudy!;
              const IconComponent = industry.icon;

              return (
                <ScrollReveal key={industry.id} delay={index * 0.1}>
                  <GlassCard variant="gold" className="p-8 md:p-10 overflow-hidden">
                    {/* Header */}
                    <div className="flex flex-wrap items-center gap-3 mb-6">
                      <div
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-card"
                        style={{ color: industry.color }}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span
                        className="text-[10px] font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full border"
                        style={{
                          backgroundColor: `${industry.color}20`,
                          color: industry.color,
                          borderColor: `${industry.color}40`
                        }}
                      >
                        {industry.displayName}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {study.region}
                      </span>
                    </div>

                    {/* Company */}
                    <h3 className="text-xl md:text-2xl font-bold mb-6 text-foreground">
                      {study.company}
                    </h3>

                    {/* Challenge and Solution */}
                    <div className="grid md:grid-cols-2 gap-8 mb-8">
                      <div className="p-6 rounded-xl glass-card">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                          The Challenge
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {study.challenge}
                        </p>
                      </div>
                      <div className="p-6 rounded-xl glass-card border-neural-gold/20">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-neural-gold mb-3">
                          The Solution
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {study.solution}
                        </p>
                      </div>
                    </div>

                    {/* Results */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      {study.results.map((result, i) => (
                        <motion.div
                          key={i}
                          className="text-center p-6 rounded-xl glass-card"
                          whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.3)' }}
                        >
                          <div className="flex justify-center mb-3 text-neural-gold/60">
                            {getIcon(result.label)}
                          </div>
                          <p className="text-2xl md:text-3xl font-bold text-gradient-gold mb-1">
                            {result.metric}
                          </p>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {result.label}
                          </p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Quote */}
                    <div className="relative pl-6 border-l-2 border-neural-gold/30">
                      <motion.div
                        className="absolute -left-1 top-0 w-2 h-2 rounded-full bg-neural-gold shadow-[0_0_10px_hsl(47_98%_50%/0.5)]"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                      <p className="text-base italic text-foreground/80 mb-2">
                        "{study.quote}"
                      </p>
                      <p className="text-xs text-neural-gold uppercase tracking-widest">
                        — {study.quoteAuthor}
                      </p>
                    </div>
                  </GlassCard>
                </ScrollReveal>
              );
            })}
          </div>

          {/* More Coming */}
          <div className="text-center mt-16">
            <p className="text-muted-foreground mb-4">
              More case studies from {17 - industriesWithCaseStudies.length} additional industries coming soon.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <ParticleDrift count={10} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground">
              Write Your Success Story
            </h2>
            <p className="text-muted-foreground mb-8">
              Join leading manufacturers who have transformed their operations with Industrial Intelligence™.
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

export default CaseStudies;
