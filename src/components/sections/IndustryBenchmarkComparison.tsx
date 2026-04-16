import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Trophy,
  Target,
  Crown,
  Zap,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  Factory,
  Globe,
  Award,
  Shield,
  BarChart3,
  ArrowRight,
  Flame,
  Star,
} from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import neuralBrain from "@/assets/neural-intelligence-brain.jpg";

// Animated number counter
const AnimatedNumber = ({
  value,
  suffix = "",
  duration = 2,
  decimals = 1
}: {
  value: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (v) => setDisplayValue(v),
    });
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span className="tabular-nums">
      {displayValue.toFixed(decimals)}{suffix}
    </span>
  );
};

// Competitive rank badge
const RankBadge = ({ rank, total }: { rank: number; total: number }) => {
  const isTopTier = rank <= 10;
  const percentage = ((total - rank + 1) / total) * 100;

  return (
    <motion.div
      className="relative"
      initial={{ scale: 0, rotate: -180 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", damping: 15, delay: 0.5 }}
    >
      <div className={`relative w-28 h-28 rounded-full flex items-center justify-center ${isTopTier
          ? "bg-gradient-to-br from-neural-gold/30 via-crown-gold/20 to-neural-gold/30 border-2 border-neural-gold shadow-[0_0_40px_hsl(47_98%_50%/0.4)]"
          : "bg-gradient-to-br from-power-red/20 via-signal-red/10 to-power-red/20 border-2 border-signal-red/50"
        }`}>
        {/* Rotating ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-neural-gold/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />

        <div className="text-center relative z-10">
          {isTopTier && <Crown className="w-5 h-5 text-neural-gold mx-auto mb-1" />}
          <span className={`text-2xl font-black ${isTopTier ? "text-neural-gold" : "text-signal-red"}`}>
            #{rank}
          </span>
          <span className="text-[10px] text-muted-foreground block">of {total}</span>
        </div>
      </div>

      {/* Glow effect for top tier */}
      {isTopTier && (
        <motion.div
          className="absolute inset-0 rounded-full bg-neural-gold/10"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};

// Comparison bar with psychological triggers
const ComparisonBar = ({
  label,
  yourValue,
  industryAvg,
  topPerformer,
  unit = "%",
  inverse = false, // For metrics where lower is better
  delay = 0
}: {
  label: string;
  yourValue: number;
  industryAvg: number;
  topPerformer: number;
  unit?: string;
  inverse?: boolean;
  delay?: number;
}) => {
  const maxValue = Math.max(yourValue, industryAvg, topPerformer) * 1.1;
  const yourPercent = (yourValue / maxValue) * 100;
  const avgPercent = (industryAvg / maxValue) * 100;
  const topPercent = (topPerformer / maxValue) * 100;

  const isBetter = inverse ? yourValue < industryAvg : yourValue > industryAvg;
  const isTopTier = inverse
    ? yourValue <= topPerformer * 1.1
    : yourValue >= topPerformer * 0.9;

  const gap = inverse
    ? ((industryAvg - yourValue) / industryAvg * 100).toFixed(1)
    : ((yourValue - industryAvg) / industryAvg * 100).toFixed(1);

  return (
    <motion.div
      className="mb-6"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-2">
          {isBetter ? (
            <motion.div
              className="flex items-center gap-1 text-neural-gold text-xs font-semibold"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <TrendingUp className="w-3 h-3" />
              <span>+{gap}% vs avg</span>
            </motion.div>
          ) : (
            <div className="flex items-center gap-1 text-signal-red text-xs font-semibold">
              <TrendingDown className="w-3 h-3" />
              <span>{gap}% behind</span>
            </div>
          )}
          {isTopTier && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: delay + 0.5 }}
            >
              <Trophy className="w-4 h-4 text-neural-gold" />
            </motion.div>
          )}
        </div>
      </div>

      <div className="relative h-10 rounded-lg bg-arc-black/60 border border-neural-gold/10 overflow-hidden">
        {/* Industry average marker */}
        <motion.div
          className="absolute top-0 bottom-0 w-0.5 bg-muted-foreground/50 z-20"
          style={{ left: `${avgPercent}%` }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.3 }}
        >
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground whitespace-nowrap">
            Avg: {industryAvg}{unit}
          </div>
        </motion.div>

        {/* Top performer marker */}
        <motion.div
          className="absolute top-0 bottom-0 w-0.5 bg-neural-gold/60 z-20"
          style={{ left: `${topPercent}%` }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.4 }}
        >
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-neural-gold whitespace-nowrap flex items-center gap-0.5">
            <Crown className="w-2 h-2" /> {topPerformer}{unit}
          </div>
        </motion.div>

        {/* Your value bar */}
        <motion.div
          className={`absolute left-0 top-0 bottom-0 rounded-lg ${isBetter
              ? "bg-gradient-to-r from-neural-gold/80 via-crown-gold to-neural-gold"
              : "bg-gradient-to-r from-signal-red/60 via-power-red to-signal-red/80"
            }`}
          initial={{ width: 0 }}
          whileInView={{ width: `${yourPercent}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: delay + 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 2, repeat: Infinity, delay: delay + 1 }}
          />
        </motion.div>

        {/* Your value label */}
        <motion.div
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30 flex items-center gap-2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.8 }}
        >
          <Factory className="w-4 h-4 text-background" />
          <span className="text-sm font-bold text-background drop-shadow-lg">
            Your Factory: {yourValue}{unit}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};

// Leaderboard position card
const LeaderboardPosition = ({
  category,
  position,
  change,
  icon,
  delay = 0
}: {
  category: string;
  position: number;
  change: number;
  icon: React.ReactNode;
  delay?: number;
}) => {
  const isTop = position <= 10;
  const isImproving = change > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      whileHover={{ scale: 1.03, y: -3 }}
    >
      <GlassCard variant={isTop ? "gold" : "default"} className="p-4 relative overflow-hidden">
        {isTop && (
          <motion.div
            className="absolute top-0 right-0 w-20 h-20 bg-neural-gold/10"
            style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
          />
        )}

        <div className="flex items-center justify-between mb-3">
          <div className="text-neural-gold">{icon}</div>
          <div className={`flex items-center gap-1 text-xs font-medium ${isImproving ? "text-neural-gold" : "text-signal-red"
            }`}>
            {isImproving ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>{Math.abs(change)} spots</span>
          </div>
        </div>

        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          {category}
        </div>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-black ${isTop ? "text-neural-gold" : "text-foreground"}`}>
            #{position}
          </span>
          <span className="text-xs text-muted-foreground">/500</span>
        </div>

        {isTop && (
          <motion.div
            className="absolute top-2 right-2"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Star className="w-4 h-4 text-neural-gold fill-neural-gold" />
          </motion.div>
        )}
      </GlassCard>
    </motion.div>
  );
};

// Competition streak indicator
const CompetitionStreak = ({ daysAhead }: { daysAhead: number }) => (
  <motion.div
    className="flex items-center gap-3 px-4 py-2 rounded-full glass-card border-neural-gold/30"
    initial={{ opacity: 0, scale: 0.8 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    whileHover={{ scale: 1.05 }}
  >
    <motion.div
      animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    >
      <Flame className="w-5 h-5 text-neural-gold" />
    </motion.div>
    <div>
      <span className="text-xs text-muted-foreground">Ahead of competitors for</span>
      <span className="text-sm font-bold text-neural-gold ml-2">{daysAhead} consecutive days</span>
    </div>
  </motion.div>
);

const IndustryBenchmarkComparison = () => {
  const [activeCategory, setActiveCategory] = useState<"all" | "corrugation" | "packaging" | "automotive">("all");

  // Benchmark data - designed to trigger competitive psychology
  const benchmarks = {
    oee: { yourValue: 87.3, industryAvg: 72.4, topPerformer: 94.1, label: "Overall Equipment Effectiveness (OEE)" },
    availability: { yourValue: 92.8, industryAvg: 84.2, topPerformer: 97.3, label: "Equipment Availability" },
    performance: { yourValue: 94.1, industryAvg: 85.7, topPerformer: 98.2, label: "Performance Rate" },
    quality: { yourValue: 99.2, industryAvg: 95.3, topPerformer: 99.8, label: "Quality Rate" },
    downtime: { yourValue: 3.2, industryAvg: 8.7, topPerformer: 1.8, label: "Unplanned Downtime", inverse: true, unit: "%" },
    changeover: { yourValue: 12, industryAvg: 28, topPerformer: 8, label: "Changeover Time", inverse: true, unit: " min" },
  };

  const leaderboardPositions = [
    { category: "OEE Excellence", position: 8, change: 12, icon: <Zap className="w-5 h-5" /> },
    { category: "Quality Control", position: 3, change: 5, icon: <Shield className="w-5 h-5" /> },
    { category: "Efficiency", position: 15, change: 8, icon: <BarChart3 className="w-5 h-5" /> },
    { category: "Innovation", position: 6, change: -2, icon: <Target className="w-5 h-5" /> },
  ];

  // Calculate overall competitive score
  const competitiveScore = 87;
  const percentile = 92;

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Premium background */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${neuralBrain})` }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.08 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,hsl(var(--arc-black)/0.95)_50%,hsl(var(--arc-black))_100%)]" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      <HUDOverlay variant="full" className="opacity-15" />
      <ScannerLine />
      <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" animated />

          <motion.div
            className="inline-flex items-center gap-3 px-5 py-2 mb-6 rounded-full glass-card border-neural-gold/30"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Trophy className="w-4 h-4 text-neural-gold" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Competitive Intelligence
            </span>
          </motion.div>

          <motion.h2
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            How You <span className="text-glow-gold">Outperform</span> The Industry
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Real-time benchmarking against 500+ manufacturing facilities worldwide
          </motion.p>
        </div>

        {/* Main comparison dashboard */}
        <motion.div
          className="max-w-6xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {/* Top stats row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* Overall rank */}
            <GlassCard variant="gold" className="p-6 text-center">
              <motion.div
                className="flex flex-col items-center"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
                  Your Global Ranking
                </span>
                <RankBadge rank={8} total={500} />
                <motion.p
                  className="text-sm text-neural-gold mt-4 font-medium"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Top 2% Worldwide
                </motion.p>
              </motion.div>
            </GlassCard>

            {/* Competitive score */}
            <GlassCard variant="gold" className="p-6 text-center">
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
                Competitive Score
              </span>
              <div className="relative">
                <motion.div
                  className="text-6xl font-black text-gradient-gold"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", damping: 10 }}
                >
                  <AnimatedNumber value={competitiveScore} suffix="" decimals={0} />
                </motion.div>
                <span className="text-lg text-muted-foreground">/100</span>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2">
                <motion.div
                  className="flex items-center gap-1 text-neural-gold text-sm font-medium"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>+12 pts this month</span>
                </motion.div>
              </div>
            </GlassCard>

            {/* Percentile */}
            <GlassCard variant="gold" className="p-6 text-center">
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
                Industry Percentile
              </span>
              <div className="relative inline-flex items-center justify-center">
                <motion.div
                  className="w-24 h-24 rounded-full border-4 border-neural-gold/30 flex items-center justify-center"
                  initial={{ rotate: -90 }}
                  whileInView={{ rotate: 0 }}
                  viewport={{ once: true }}
                >
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 96 96">
                    <motion.circle
                      cx="48"
                      cy="48"
                      r="42"
                      stroke="url(#percentileGradient)"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${percentile * 2.64} 264`}
                      initial={{ strokeDasharray: "0 264" }}
                      whileInView={{ strokeDasharray: `${percentile * 2.64} 264` }}
                      viewport={{ once: true }}
                      transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
                    />
                    <defs>
                      <linearGradient id="percentileGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FBCA03" />
                        <stop offset="100%" stopColor="#B97D10" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="text-3xl font-black text-neural-gold">
                    {percentile}%
                  </span>
                </motion.div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Outperforming <span className="text-neural-gold font-semibold">460</span> factories
              </p>
            </GlassCard>
          </div>

          {/* Streak indicator */}
          <div className="flex justify-center mb-10">
            <CompetitionStreak daysAhead={47} />
          </div>

          {/* Category filter */}
          <div className="flex justify-center gap-2 mb-8 flex-wrap">
            {[
              { key: "all", label: "All Industries", icon: <Globe className="w-4 h-4" /> },
              { key: "corrugation", label: "Corrugation", icon: <Factory className="w-4 h-4" /> },
              { key: "packaging", label: "Packaging", icon: <Factory className="w-4 h-4" /> },
              { key: "automotive", label: "Automotive", icon: <Factory className="w-4 h-4" /> },
            ].map((cat) => (
              <motion.button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeCategory === cat.key
                    ? "bg-neural-gold/20 text-neural-gold border border-neural-gold/40"
                    : "glass-card text-muted-foreground hover:text-foreground"
                  }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {cat.icon}
                <span className="hidden sm:inline">{cat.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Benchmark comparisons */}
          <div className="glass-panel rounded-2xl p-6 md:p-8 shadow-depth border border-neural-gold/10 mb-10">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="w-5 h-5 text-neural-gold" />
              <h3 className="text-lg font-semibold text-foreground">Performance vs Industry Benchmarks</h3>
            </div>

            <div className="space-y-8 pt-4">
              <ComparisonBar {...benchmarks.oee} delay={0} />
              <ComparisonBar {...benchmarks.availability} delay={0.1} />
              <ComparisonBar {...benchmarks.performance} delay={0.2} />
              <ComparisonBar {...benchmarks.quality} delay={0.3} />
              <ComparisonBar {...benchmarks.downtime} delay={0.4} />
              <ComparisonBar {...benchmarks.changeover} delay={0.5} />
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-neural-gold/10">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-neural-gold to-crown-gold" />
                <span className="text-xs text-muted-foreground">Your Factory</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-muted-foreground/50" />
                <span className="text-xs text-muted-foreground">Industry Average</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-neural-gold/60" />
                <span className="text-xs text-muted-foreground">Top Performer</span>
              </div>
            </div>
          </div>

          {/* Leaderboard positions */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <Award className="w-5 h-5 text-neural-gold" />
              <h3 className="text-lg font-semibold text-foreground">Category Rankings</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {leaderboardPositions.map((pos, i) => (
                <LeaderboardPosition key={i} {...pos} delay={i * 0.1} />
              ))}
            </div>
          </div>

          {/* Call to action - trigger action */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <GlassCard variant="gold" className="inline-block px-8 py-6">
              <div className="flex items-center gap-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Target className="w-8 h-8 text-neural-gold" />
                </motion.div>
                <div className="text-left">
                  <span className="text-sm text-muted-foreground block">Next milestone</span>
                  <span className="text-lg font-bold text-foreground">
                    Reach <span className="text-neural-gold">Top 5</span> in OEE Excellence
                  </span>
                </div>
                <motion.div
                  whileHover={{ x: 5 }}
                  className="text-neural-gold"
                >
                  <ArrowRight className="w-6 h-6" />
                </motion.div>
              </div>
              <div className="mt-4 pt-4 border-t border-neural-gold/20">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Progress to Top 5</span>
                  <span className="text-neural-gold font-semibold">78%</span>
                </div>
                <div className="h-2 rounded-full bg-arc-black/60 mt-2 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-neural-gold to-crown-gold rounded-full"
                    initial={{ width: 0 }}
                    whileInView={{ width: "78%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
                  />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default IndustryBenchmarkComparison;
