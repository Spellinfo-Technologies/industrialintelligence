import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import GlassCard from "@/components/animations/GlassCard";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { INDUSTRIES, INDUSTRY_CATEGORIES, getIndustriesByCategory } from "@/lib/industries.config";

const Industries = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const displayedIndustries = getIndustriesByCategory(selectedCategory);

  return (
    <Layout>
      <SEOHead path="/industries" />

      <PageHeader
        badge="Industries"
        badgeColor="red"
        title="Industries"
        titleAccent="We Serve"
        subtitle="Deep domain expertise across manufacturing"
        description="We don't offer generic solutions. Every implementation reflects deep understanding of industry-specific challenges and operational realities."
      />

      {/* Category Filter */}
      <section className="relative py-8 overflow-hidden">
        <div className="absolute inset-0 bg-carbon-dark" />
        <div className="absolute inset-0 glass-card opacity-50" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {INDUSTRY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition-all ${selectedCategory === cat.id
                  ? 'bg-neural-gold/20 text-neural-gold border border-neural-gold/30'
                  : 'glass-card text-muted-foreground hover:text-foreground hover:border-neural-gold/20'
                  }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="relative py-20 md:py-28 bg-arc-black overflow-hidden">
        <RoboticsLayer variant="arc" />
        <CinematicLight variant="red-ambient" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {displayedIndustries.map((industry, index) => {
              const IconComponent = industry.icon;
              return (
                <ScrollReveal key={industry.id} delay={index * 0.05}>
                  <GlassCard variant="gold" className="p-6 h-full flex flex-col group">
                    {/* Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className="inline-flex items-center justify-center w-12 h-12 rounded-xl glass-card border-neural-gold/20"
                        style={{ color: industry.color }}
                      >
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-neural-gold transition-colors">
                          {industry.displayName}
                        </h3>
                        <span className="text-xs uppercase tracking-wider text-muted-foreground">
                          {industry.category.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-grow">
                      {industry.description}
                    </p>

                    {/* KPIs */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {industry.kpis.slice(0, 3).map((kpi, i) => (
                        <span key={i} className="text-[10px] px-2 py-1 rounded-full glass-card text-neural-gold/80 border border-neural-gold/20">
                          {kpi}
                        </span>
                      ))}
                      {industry.kpis.length > 3 && (
                        <span className="text-[10px] px-2 py-1 rounded-full glass-card text-muted-foreground">
                          +{industry.kpis.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Outcomes */}
                    <div className="pt-4 border-t border-neural-gold/10">
                      <ul className="space-y-1">
                        {industry.outcomes.slice(0, 2).map((outcome, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                            <CheckCircle2 className="w-3 h-3 text-neural-gold mt-0.5 flex-shrink-0" />
                            {outcome}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </GlassCard>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28 bg-carbon-dark border-t border-border/30">
        <div className="container px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <GoldHalo size="sm" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">
              Discuss Your Industry Challenges
            </h2>
            <p className="text-muted-foreground mb-8">
              Every manufacturing environment is unique. Let us understand your specific context and requirements.
            </p>
            <Link to="/contact">
              <Button variant="hero" size="lg">
                Speak With An Advisor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Industries;
