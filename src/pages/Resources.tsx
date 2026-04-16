import SEOHead from "@/components/SEOHead";
import Layout from "@/components/Layout";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/button";
import { FileText, BookOpen, Download, ArrowRight, Video, Presentation } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import GlassCard from "@/components/animations/GlassCard";
import ScrollReveal from "@/components/animations/ScrollReveal";
import RoboticsLayer from "@/components/animations/RoboticsLayer";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ParticleDrift from "@/components/animations/ParticleDrift";
import { INDUSTRIES, INDUSTRY_CATEGORIES } from "@/lib/industries.config";

// Generate resources for all industries
const generateResources = () => {
  const resources: Array<{
    type: 'whitepaper' | 'guide' | 'research' | 'webinar' | 'casestudy';
    title: string;
    description: string;
    readTime: string;
    industry?: string;
    industryColor?: string;
  }> = [
      // General Resources
      { type: 'whitepaper', title: 'Industrial 5.0: The Human-Machine Intelligence Revolution', description: 'Exploring the convergence of human judgment and machine intelligence in modern manufacturing.', readTime: '15 min' },
      { type: 'research', title: 'Decision Intelligence in Manufacturing', description: 'How leading manufacturers are leveraging intelligence platforms for competitive advantage.', readTime: '12 min' },
      { type: 'guide', title: 'Enterprise Manufacturing Intelligence Buyer\'s Guide', description: 'Key considerations for evaluating manufacturing intelligence platforms.', readTime: '20 min' },
    ];

  // Add industry-specific resources
  INDUSTRIES.forEach(industry => {
    resources.push({
      type: 'whitepaper',
      title: `${industry.displayName}: OEE Excellence Guide`,
      description: `Comprehensive strategies for maximizing equipment effectiveness in ${industry.displayName.toLowerCase()} operations.`,
      readTime: '15 min',
      industry: industry.displayName,
      industryColor: industry.color,
    });

    if (industry.caseStudy) {
      resources.push({
        type: 'casestudy',
        title: `${industry.caseStudy.company} Success Story`,
        description: `How a leading ${industry.displayName.toLowerCase()} manufacturer achieved ${industry.caseStudy.results[0].metric} ${industry.caseStudy.results[0].label.toLowerCase()}.`,
        readTime: '10 min',
        industry: industry.displayName,
        industryColor: industry.color,
      });
    }
  });

  // Add webinars
  resources.push(
    { type: 'webinar', title: 'Live Demo: Industrial Intelligence™ Platform Walkthrough', description: 'See the platform in action with a guided tour of key features and capabilities.', readTime: '45 min' },
    { type: 'webinar', title: 'From Data to Decisions: Manufacturing Analytics Masterclass', description: 'Learn how to transform production data into actionable intelligence.', readTime: '60 min' },
    { type: 'webinar', title: 'OEE Optimization Strategies for Modern Manufacturing', description: 'Proven techniques to improve equipment effectiveness across any industry.', readTime: '45 min' },
  );

  return resources;
};

const allResources = generateResources();

const typeIcons: Record<string, React.ReactNode> = {
  whitepaper: <FileText className="w-6 h-6" />,
  guide: <Download className="w-6 h-6" />,
  research: <BookOpen className="w-6 h-6" />,
  webinar: <Video className="w-6 h-6" />,
  casestudy: <Presentation className="w-6 h-6" />,
};

const typeLabels: Record<string, string> = {
  whitepaper: 'Whitepaper',
  guide: 'Guide',
  research: 'Research',
  webinar: 'Webinar',
  casestudy: 'Case Study',
};

const Resources = () => {
  const [selectedType, setSelectedType] = useState('all');
  const [selectedIndustry, setSelectedIndustry] = useState('all');

  const filteredResources = allResources.filter(res => {
    if (selectedType !== 'all' && res.type !== selectedType) return false;
    if (selectedIndustry !== 'all' && res.industry !== selectedIndustry) return false;
    return true;
  });

  const categories = [
    { id: 'all', name: 'All Resources', count: allResources.length },
    { id: 'whitepaper', name: 'Whitepapers', count: allResources.filter(r => r.type === 'whitepaper').length },
    { id: 'casestudy', name: 'Case Studies', count: allResources.filter(r => r.type === 'casestudy').length },
    { id: 'guide', name: 'Guides', count: allResources.filter(r => r.type === 'guide').length },
    { id: 'webinar', name: 'Webinars', count: allResources.filter(r => r.type === 'webinar').length },
    { id: 'research', name: 'Research', count: allResources.filter(r => r.type === 'research').length },
  ];

  return (
    <Layout>
      <SEOHead path="/resources" />

      <PageHeader
        badge="Insights"
        title="Resources &"
        titleAccent="Insights"
        subtitle="Knowledge for manufacturing leaders"
        description="Research, analysis, and perspectives on the future of manufacturing intelligence."
      />

      {/* Type Filter */}
      <section className="relative py-8 overflow-hidden">
        <div className="absolute inset-0 bg-carbon-dark" />
        <div className="absolute inset-0 glass-card opacity-50" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition-all ${selectedType === cat.id
                  ? 'bg-neural-gold/20 text-neural-gold border border-neural-gold/30'
                  : 'glass-card text-muted-foreground hover:text-foreground hover:border-neural-gold/20'
                  }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {cat.name} ({cat.count})
              </motion.button>
            ))}
          </div>

          {/* Industry Filter */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-muted-foreground mr-2">Filter by Industry:</span>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="px-3 py-1.5 rounded-lg glass-card border-neural-gold/20 bg-transparent text-sm text-foreground focus:outline-none focus:border-neural-gold/40"
            >
              <option value="all">All Industries</option>
              {INDUSTRIES.map(ind => (
                <option key={ind.id} value={ind.displayName}>{ind.displayName}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
        <RoboticsLayer variant="joints" className="opacity-15" />
        <HUDOverlay variant="data-ticks" className="opacity-10" />
        <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          {filteredResources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No resources found for the selected filters.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {filteredResources.slice(0, 12).map((res, i) => (
                <ScrollReveal key={i} delay={i * 0.05}>
                  <GlassCard variant="gold" className="p-6 h-full flex flex-col group cursor-pointer">
                    {/* Type badge */}
                    <div className="flex items-center gap-2 mb-4">
                      <motion.div
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-card border-neural-gold/20 text-neural-gold"
                        whileHover={{ borderColor: 'hsl(var(--neural-gold) / 0.4)' }}
                      >
                        {typeIcons[res.type]}
                      </motion.div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-neural-gold">
                          {typeLabels[res.type]}
                        </span>
                        {res.industry && (
                          <span
                            className="text-[9px] uppercase tracking-wider"
                            style={{ color: res.industryColor }}
                          >
                            {res.industry}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-neural-gold transition-colors line-clamp-2">
                      {res.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-grow line-clamp-3">
                      {res.description}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-neural-gold/10">
                      <span className="text-xs text-muted-foreground">{res.readTime} read</span>
                      <motion.div
                        whileHover={{ x: 5 }}
                        className="text-neural-gold"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </motion.div>
                    </div>
                  </GlassCard>
                </ScrollReveal>
              ))}
            </div>
          )}

          {filteredResources.length > 12 && (
            <div className="text-center mt-12">
              <Button variant="outline" size="lg">
                Load More Resources ({filteredResources.length - 12} more)
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-section" />
        <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />
        <ParticleDrift count={10} color="gold" />
        <div className="absolute top-0 left-0 right-0 glow-separator" />

        <div className="container relative z-10 px-4 md:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mx-auto text-center">
            <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-foreground">
              Stay Informed
            </h2>
            <p className="text-muted-foreground mb-8">
              Get the latest insights on manufacturing intelligence delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full sm:w-80 px-4 py-3 rounded-lg glass-card border-neural-gold/20 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-neural-gold/40"
              />
              <Button variant="hero" size="lg">
                Subscribe
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
};

export default Resources;
