import SEOHead from "@/components/SEOHead";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Calculator,
  Cpu,
  Gauge,
  Factory,
  Zap,
  TrendingUp,
  Timer,
  Package,
  Cog,
  BarChart3,
  Boxes,
  Wrench,
  Settings,
  Target,
  Shield,
  ArrowRight,
  Sparkles,
  Crown,
  Star,
  Check,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";

interface ToolCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  features: string[];
  badge?: string;
  badgeType?: "ai" | "free" | "premium" | "new";
  industry: string;
  href: string;
  delay?: number;
}

const ToolCard = ({
  icon,
  title,
  description,
  features,
  badge,
  badgeType = "free",
  industry,
  href,
  delay = 0
}: ToolCardProps) => {
  const badgeColors = {
    ai: "bg-neural-gold/20 text-neural-gold border-neural-gold/40",
    free: "bg-green-500/20 text-green-400 border-green-400/40",
    premium: "bg-crown-gold/20 text-crown-gold border-crown-gold/40",
    new: "bg-signal-red/20 text-signal-red border-signal-red/40",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="h-full"
    >
      <Link to={href} className="block h-full">
        <GlassCard variant="gold" className="p-6 h-full relative overflow-hidden group">
          {/* Hover glow effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-neural-gold/5 via-transparent to-crown-gold/5 opacity-0 group-hover:opacity-100"
            transition={{ duration: 0.3 }}
          />

          {/* Top row with icon and badge */}
          <div className="flex items-start justify-between mb-4 relative z-10">
            <motion.div
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-neural-gold/20 to-crown-gold/10 flex items-center justify-center text-neural-gold border border-neural-gold/20"
              whileHover={{ rotate: 5, scale: 1.1 }}
              transition={{ duration: 0.3 }}
            >
              {icon}
            </motion.div>
            {badge && (
              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${badgeColors[badgeType]}`}>
                {badge}
              </span>
            )}
          </div>

          {/* Industry tag */}
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 block">
            {industry}
          </span>

          {/* Title */}
          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-neural-gold transition-colors">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            {description}
          </p>

          {/* Features */}
          <ul className="space-y-2 mb-4">
            {features.map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="w-3 h-3 text-neural-gold flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="flex items-center gap-2 text-sm font-medium text-neural-gold mt-auto pt-4 border-t border-neural-gold/10">
            <span>Launch Tool</span>
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="w-4 h-4" />
            </motion.div>
          </div>
        </GlassCard>
      </Link>
    </motion.div>
  );
};

const IndustryTab = ({
  label,
  icon,
  active,
  onClick
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) => (
  <motion.button
    onClick={onClick}
    className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${active
        ? "bg-neural-gold/20 text-neural-gold border border-neural-gold/40 shadow-[0_0_20px_hsl(47_98%_50%/0.2)]"
        : "glass-card text-muted-foreground hover:text-foreground border border-transparent"
      }`}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    {icon}
    <span>{label}</span>
  </motion.button>
);

const Tools = () => {
  const [activeIndustry, setActiveIndustry] = React.useState("all");

  const industries = [
    { key: "all", label: "All Industries", icon: <Factory className="w-4 h-4" /> },
    { key: "corrugation", label: "Corrugation", icon: <Boxes className="w-4 h-4" /> },
    { key: "polybag", label: "Polybag", icon: <Package className="w-4 h-4" /> },
    { key: "automotive", label: "Automotive", icon: <Cog className="w-4 h-4" /> },
    { key: "manufacturing", label: "Manufacturing", icon: <Settings className="w-4 h-4" /> },
  ];

  const tools: ToolCardProps[] = [
    // Corrugation Tools
    {
      icon: <Calculator className="w-6 h-6" />,
      title: "OEE Intelligence Calculator",
      description: "Real-time Overall Equipment Effectiveness analysis with AI-powered recommendations for optimization.",
      features: [
        "Live performance tracking",
        "Availability analysis",
        "Quality rate monitoring",
        "Benchmarking against industry standards"
      ],
      badge: "AI-Powered",
      badgeType: "ai",
      industry: "All Industries",
      href: "/tools/oee-calculator",
      delay: 0,
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "ROI Command Center",
      description: "Calculate precise return on investment with research-backed methodology and industry benchmarks.",
      features: [
        "Annual savings projection",
        "Payback period analysis",
        "Efficiency gain calculator",
        "ESG impact measurement"
      ],
      badge: "Premium",
      badgeType: "premium",
      industry: "All Industries",
      href: "/roi",
      delay: 0.1,
    },
    {
      icon: <Gauge className="w-6 h-6" />,
      title: "Box Compression Test (BCT)",
      description: "Advanced box strength analysis using McKee-Gander formula with environmental and logistics factors.",
      features: [
        "10+ environmental factors",
        "Temperature & humidity analysis",
        "Top 3 paperboard recommendations",
        "Indian & US unit support"
      ],
      badge: "Industry Standard",
      badgeType: "free",
      industry: "Corrugation",
      href: "/tools/bct-calculator",
      delay: 0.2,
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: "Paper Optimization Engine",
      description: "AI-powered optimal paper combinations for corrugated boxes based on BCT requirements and volume.",
      features: [
        "Smart paper layer combinations",
        "3-Ply, 5-Ply & 7-Ply analysis",
        "Cost optimization & rankings",
        "Database-driven formula system"
      ],
      badge: "AI-Powered",
      badgeType: "ai",
      industry: "Corrugation",
      href: "/tools/paper-optimizer",
      delay: 0.3,
    },
    {
      icon: <Cpu className="w-6 h-6" />,
      title: "Box Costing Matrix",
      description: "Complete box manufacturing cost calculation with materials, labor, and overheads breakdown.",
      features: [
        "Complete cost breakdown",
        "Material cost estimation",
        "Labor & overhead calculations",
        "Profit margin analysis"
      ],
      badge: "Free",
      badgeType: "free",
      industry: "Corrugation",
      href: "/tools/box-costing",
      delay: 0.4,
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "BCT & ECT Converter",
      description: "Convert between Box Compression Test and Edge Crush Test values with industry-standard McKee formula.",
      features: [
        "Bi-directional conversion",
        "Multiple flute types",
        "Instant calculations",
        "5% safety factor included"
      ],
      badge: "Free",
      badgeType: "free",
      industry: "Corrugation",
      href: "/tools/bct-ect-converter",
      delay: 0.5,
    },
    // Polybag Tools
    {
      icon: <Target className="w-6 h-6" />,
      title: "Film Gauge Optimizer",
      description: "Optimize polybag film thickness for strength-to-cost ratio with material science algorithms.",
      features: [
        "LDPE/HDPE/PP analysis",
        "Seal strength calculation",
        "Dart drop impact testing",
        "Material cost optimization"
      ],
      badge: "AI-Powered",
      badgeType: "ai",
      industry: "Polybag",
      href: "/tools/film-optimizer",
      delay: 0.2,
    },
    {
      icon: <Timer className="w-6 h-6" />,
      title: "Cycle Time Analyzer",
      description: "Analyze and optimize production cycle times with bottleneck identification and throughput maximization.",
      features: [
        "Real-time cycle tracking",
        "Bottleneck detection",
        "Throughput optimization",
        "Machine efficiency scoring"
      ],
      badge: "Premium",
      badgeType: "premium",
      industry: "Polybag",
      href: "/tools/cycle-analyzer",
      delay: 0.3,
    },
    // Automotive Tools
    {
      icon: <Zap className="w-6 h-6" />,
      title: "PPAP Document Generator",
      description: "Automated Production Part Approval Process documentation with compliance tracking and validation.",
      features: [
        "18 PPAP elements coverage",
        "AIAG compliance validation",
        "Digital signature support",
        "Audit trail management"
      ],
      badge: "New",
      badgeType: "new",
      industry: "Automotive",
      href: "/tools/ppap-generator",
      delay: 0.2,
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "FMEA Risk Calculator",
      description: "Failure Mode and Effects Analysis with RPN scoring and automated mitigation recommendations.",
      features: [
        "Severity/Occurrence/Detection scoring",
        "RPN calculation & ranking",
        "Mitigation recommendations",
        "Historical trend analysis"
      ],
      badge: "AI-Powered",
      badgeType: "ai",
      industry: "Automotive",
      href: "/tools/fmea-calculator",
      delay: 0.3,
    },
    // Manufacturing General
    {
      icon: <Wrench className="w-6 h-6" />,
      title: "Predictive Maintenance Planner",
      description: "ML-powered maintenance scheduling based on equipment condition monitoring and failure prediction.",
      features: [
        "Condition-based scheduling",
        "Failure probability scoring",
        "Spare parts optimization",
        "Downtime cost prevention"
      ],
      badge: "Premium",
      badgeType: "premium",
      industry: "Manufacturing",
      href: "/tools/maintenance-planner",
      delay: 0.2,
    },
    {
      icon: <Factory className="w-6 h-6" />,
      title: "Capacity Planning Matrix",
      description: "Strategic production capacity analysis with demand forecasting and resource allocation optimization.",
      features: [
        "Demand forecasting",
        "Resource allocation",
        "Shift optimization",
        "Investment planning"
      ],
      badge: "Premium",
      badgeType: "premium",
      industry: "Manufacturing",
      href: "/tools/capacity-planner",
      delay: 0.3,
    },
  ];

  const filteredTools = activeIndustry === "all"
    ? tools
    : tools.filter(tool =>
      tool.industry.toLowerCase() === activeIndustry ||
      tool.industry === "All Industries"
    );

  return (
    <>
      <SEOHead path="/tools" />

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />

        <main className="pt-24 md:pt-28">
          {/* Hero Section */}
          <section className="relative py-20 md:py-28 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-carbon-dark to-arc-black" />
            <HUDOverlay variant="full" className="opacity-20" />
            <ScannerLine />
            <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <div className="text-center max-w-4xl mx-auto">
                <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" animated />

                <motion.div
                  className="inline-flex items-center gap-3 px-5 py-2 mb-6 rounded-full glass-card border-neural-gold/30"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Cpu className="w-4 h-4 text-neural-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    Intelligence Tools Suite
                  </span>
                </motion.div>

                <motion.h1
                  className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Manufacturing <span className="text-glow-gold">Command Tools</span>
                </motion.h1>

                <motion.p
                  className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Enterprise-grade calculators and optimization tools.
                  AI-powered insights. Industry-standard formulas. Executive clarity.
                </motion.p>

                {/* Stats */}
                <motion.div
                  className="flex flex-wrap justify-center gap-8 md:gap-12"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {[
                    { value: "12+", label: "Professional Tools" },
                    { value: "100%", label: "Free to Use" },
                    { value: "4", label: "Industries" },
                    { value: "AI", label: "Powered" },
                  ].map((stat, i) => (
                    <div key={i} className="text-center">
                      <motion.span
                        className="text-2xl md:text-3xl font-bold text-neural-gold block"
                        animate={{
                          textShadow: [
                            "0 0 10px hsl(47 98% 50% / 0.3)",
                            "0 0 20px hsl(47 98% 50% / 0.5)",
                            "0 0 10px hsl(47 98% 50% / 0.3)",
                          ]
                        }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                      >
                        {stat.value}
                      </motion.span>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* Industry Filter */}
          <section className="relative py-8 border-y border-neural-gold/10">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="flex flex-wrap justify-center gap-3">
                {industries.map((ind) => (
                  <IndustryTab
                    key={ind.key}
                    label={ind.label}
                    icon={ind.icon}
                    active={activeIndustry === ind.key}
                    onClick={() => setActiveIndustry(ind.key)}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Tools Grid */}
          <section className="relative py-20 md:py-28">
            <div className="container px-4 md:px-6 lg:px-8">
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {filteredTools.map((tool, i) => (
                  <ToolCard
                    key={tool.title}
                    {...tool}
                    delay={i * 0.05}
                  />
                ))}
              </motion.div>
            </div>
          </section>

          {/* Why Use Our Tools */}
          <section className="relative py-20 md:py-28 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-power-red/5 to-transparent" />

            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <div className="text-center mb-12">
                <motion.h2
                  className="text-3xl md:text-4xl font-bold text-foreground mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  Why <span className="text-glow-gold">Industry Leaders</span> Choose Us
                </motion.h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {[
                  { icon: <Crown className="w-6 h-6" />, value: "100%", label: "Free to Use" },
                  { icon: <Shield className="w-6 h-6" />, value: "No", label: "Login Required" },
                  { icon: <Gauge className="w-6 h-6" />, value: "Industry", label: "Standard Formulas" },
                  { icon: <Sparkles className="w-6 h-6" />, value: "AI", label: "Intelligence" },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="text-center"
                  >
                    <GlassCard variant="gold" className="p-6">
                      <div className="text-neural-gold mb-3 flex justify-center">{item.icon}</div>
                      <span className="text-2xl md:text-3xl font-bold text-gradient-gold block">{item.value}</span>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="relative py-20 md:py-28">
            <div className="container px-4 md:px-6 lg:px-8">
              <motion.div
                className="text-center max-w-3xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <GlassCard variant="gold" className="p-8 md:p-12">
                  <Star className="w-10 h-10 text-neural-gold mx-auto mb-6" />
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    Need Custom Intelligence?
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Our enterprise platform provides real-time analytics, predictive intelligence,
                    and decision support tailored to your factory's unique operations.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/roi">
                      <motion.button
                        className="px-8 py-3 bg-gradient-gold text-arc-black font-semibold rounded-lg shadow-[0_0_20px_hsl(47_98%_50%/0.3)]"
                        whileHover={{ scale: 1.02, boxShadow: "0 0 30px hsl(47 98% 50% / 0.5)" }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Calculate Your ROI
                      </motion.button>
                    </Link>
                    <Link to="/contact">
                      <motion.button
                        className="px-8 py-3 border border-neural-gold/50 text-neural-gold font-semibold rounded-lg"
                        whileHover={{ scale: 1.02, borderColor: "hsl(47 98% 50% / 0.8)" }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Request Demo
                      </motion.button>
                    </Link>
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

// Need React import for useState
import React from "react";

export default Tools;
