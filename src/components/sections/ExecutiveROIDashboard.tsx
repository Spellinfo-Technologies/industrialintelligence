import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  DollarSign,
  Zap,
  Target,
  Award,
  Crown,
  Rocket,
  Shield,
  BarChart3,
  ArrowUpRight,
  Clock,
  Users,
  Factory,
  Sparkles,
  ChevronRight,
  Play,
  X,
} from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import controlCenterHud from "@/assets/control-center-hud.jpg";

// Animated counter component for satisfying number animations
const AnimatedCounter = ({
  value,
  prefix = "",
  suffix = "",
  duration = 2,
  decimals = 0
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (v) => setDisplayValue(v),
    });
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span ref={nodeRef} className="tabular-nums">
      {prefix}{displayValue.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}{suffix}
    </span>
  );
};

// Pulsing ring animation for achievements
const PulsingRing = ({ size = 100, color = "neural-gold", delay = 0 }: { size?: number; color?: string; delay?: number }) => (
  <motion.div
    className={`absolute rounded-full border-2 border-${color}/30`}
    style={{ width: size, height: size }}
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{
      scale: [0.8, 1.2, 0.8],
      opacity: [0.3, 0.6, 0.3],
    }}
    transition={{ duration: 3, repeat: Infinity, delay, ease: [0.25, 0.1, 0.25, 1] }}
  />
);

// ROI Gauge component
const ROIGauge = ({ value, maxValue = 500 }: { value: number; maxValue?: number }) => {
  const percentage = Math.min((value / maxValue) * 100, 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="hsl(var(--graphite))"
          strokeWidth="8"
          fill="none"
        />
        {/* Progress circle */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          stroke="url(#goldGradient)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 2.5, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <defs>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FBCA03" />
            <stop offset="100%" stopColor="#B97D10" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-2xl font-bold text-neural-gold"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          {value}%
        </motion.span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">ROI</span>
      </div>
    </div>
  );
};

// Live savings ticker - optimized for performance
const SavingsTicker = ({ dailySavings }: { dailySavings: number }) => {
  const [currentSavings, setCurrentSavings] = useState(0);

  useEffect(() => {
    const perSecond = dailySavings / 86400;
    const interval = setInterval(() => {
      setCurrentSavings(prev => prev + perSecond);
    }, 1000); // Changed from 100ms to 1000ms for performance
    return () => clearInterval(interval);
  }, [dailySavings]);

  return (
    <motion.div
      className="relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        animate={{
          textShadow: [
            "0 0 20px hsl(47 98% 50% / 0.3)",
            "0 0 40px hsl(47 98% 50% / 0.5)",
            "0 0 20px hsl(47 98% 50% / 0.3)",
          ]
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-4xl md:text-5xl font-bold text-gradient-gold">
          $<AnimatedCounter value={currentSavings} duration={0.1} decimals={2} />
        </span>
      </motion.div>
      <motion.div
        className="text-xs text-neural-gold mt-1 flex items-center gap-1"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Sparkles className="w-3 h-3" />
        <span>Savings accumulating in real-time</span>
      </motion.div>
    </motion.div>
  );
};

const ExecutiveROIDashboard = () => {
  const [activeView, setActiveView] = useState<"overview" | "roi" | "performance">("overview");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<number | null>(null);

  // Key metrics that appeal to owner psychology
  const keyMetrics = {
    annualSavings: 2847000,
    roiPercentage: 347,
    paybackMonths: 4.2,
    efficiencyGain: 23.4,
    downtimeReduction: 67,
    qualityImprovement: 12.8,
    dailySavings: 7800,
    weeklyRevenue: 1247000,
  };

  // Achievement milestones - gamification psychology
  const milestones = [
    {
      icon: <Target className="w-5 h-5" />,
      title: "First Month ROI",
      value: "$237K",
      achieved: true,
      description: "Recovered 35% of implementation cost"
    },
    {
      icon: <Rocket className="w-5 h-5" />,
      title: "Efficiency Peak",
      value: "94.2%",
      achieved: true,
      description: "Highest OEE in company history"
    },
    {
      icon: <Award className="w-5 h-5" />,
      title: "Zero Defects Day",
      value: "18 Days",
      achieved: true,
      description: "Consecutive days with 100% quality"
    },
    {
      icon: <Crown className="w-5 h-5" />,
      title: "Industry Leader",
      value: "Top 5%",
      achieved: false,
      description: "Manufacturing excellence ranking"
    },
  ];

  // Performance comparison data
  const performanceData = [
    { label: "Before", value: 72, color: "signal-red" },
    { label: "After", value: 94, color: "neural-gold" },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Premium background imagery */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${controlCenterHud})` }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.12 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--arc-black)/0.9)_50%,hsl(var(--arc-black))_100%)]" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
      <HUDOverlay variant="full" className="opacity-20" />
      <ScannerLine />
      <CinematicLight variant="gold-radial" intensity="medium" className="inset-0" />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Header with live indicator */}
        <div className="text-center mb-12 relative">
          <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" animated />

          <motion.div
            className="inline-flex items-center gap-3 px-5 py-2 mb-8 rounded-full glass-card border-neural-gold/30"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.02, borderColor: "hsl(var(--neural-gold) / 0.5)" }}
          >
            <motion.div
              className="w-2.5 h-2.5 rounded-full bg-neural-gold shadow-[0_0_12px_hsl(47_98%_50%/0.8)]"
              animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Live Executive Dashboard
            </span>
            <motion.div
              className="flex items-center gap-1 text-[10px] text-muted-foreground"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Clock className="w-3 h-3" />
              <span>Real-time</span>
            </motion.div>
          </motion.div>

          <motion.h2
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-glow-gold">Command Center</span>
          </motion.h2>
          <motion.p
            className="text-lg text-gradient-gold font-light"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Your Factory's Financial Pulse
          </motion.p>
        </div>

        {/* Main Dashboard Container */}
        <motion.div
          className="max-w-6xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Navigation tabs */}
          <div className="flex justify-center gap-2 mb-8">
            {[
              { key: "overview", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
              { key: "roi", label: "ROI Analysis", icon: <TrendingUp className="w-4 h-4" /> },
              { key: "performance", label: "Performance", icon: <Zap className="w-4 h-4" /> },
            ].map((tab) => (
              <motion.button
                key={tab.key}
                onClick={() => setActiveView(tab.key as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${activeView === tab.key
                    ? "bg-neural-gold/20 text-neural-gold border border-neural-gold/40"
                    : "glass-card text-muted-foreground hover:text-foreground"
                  }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Dashboard Panel */}
          <div className="glass-panel rounded-2xl p-6 md:p-8 shadow-depth border border-neural-gold/10">
            {/* Live savings ticker - Always visible at top */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 pb-8 border-b border-neural-gold/10">
              <div className="text-center md:text-left">
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Today's Accumulated Savings
                </span>
                <SavingsTicker dailySavings={keyMetrics.dailySavings} />
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-1">Annual Savings</span>
                  <motion.span
                    className="text-2xl font-bold text-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    $<AnimatedCounter value={keyMetrics.annualSavings} prefix="" suffix="" duration={2.5} />
                  </motion.span>
                </div>
                <div className="w-px h-12 bg-neural-gold/20" />
                <ROIGauge value={keyMetrics.roiPercentage} />
              </div>
            </div>

            {/* View-specific content */}
            <AnimatePresence mode="wait">
              {activeView === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Key metrics grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                      {
                        label: "Payback Period",
                        value: keyMetrics.paybackMonths,
                        suffix: " mo",
                        icon: <Clock className="w-5 h-5" />,
                        subtext: "vs. 18 mo industry avg"
                      },
                      {
                        label: "Efficiency Gain",
                        value: keyMetrics.efficiencyGain,
                        suffix: "%",
                        icon: <TrendingUp className="w-5 h-5" />,
                        subtext: "OEE improvement"
                      },
                      {
                        label: "Downtime Cut",
                        value: keyMetrics.downtimeReduction,
                        suffix: "%",
                        icon: <Shield className="w-5 h-5" />,
                        subtext: "Less unplanned stops"
                      },
                      {
                        label: "Quality Boost",
                        value: keyMetrics.qualityImprovement,
                        suffix: "%",
                        icon: <Award className="w-5 h-5" />,
                        subtext: "Defect reduction"
                      },
                    ].map((metric, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        whileHover={{ scale: 1.03, y: -4 }}
                        className="cursor-pointer"
                        onClick={() => setShowDetailModal(true)}
                      >
                        <GlassCard variant="gold" className="p-5 text-center relative overflow-hidden group h-full">
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-b from-neural-gold/10 to-transparent opacity-0 group-hover:opacity-100"
                            transition={{ duration: 0.3 }}
                          />
                          <div className="text-neural-gold mb-3 flex justify-center">
                            {metric.icon}
                          </div>
                          <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                            {metric.label}
                          </span>
                          <motion.span
                            className="text-2xl md:text-3xl font-bold text-foreground block"
                            animate={{
                              textShadow: [
                                "0 0 0px transparent",
                                "0 0 10px hsl(47 98% 50% / 0.2)",
                                "0 0 0px transparent",
                              ]
                            }}
                            transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                          >
                            <AnimatedCounter value={metric.value} suffix={metric.suffix} duration={2} decimals={metric.suffix === " mo" ? 1 : 1} />
                          </motion.span>
                          <span className="text-[10px] text-neural-gold/70 block mt-1">
                            {metric.subtext}
                          </span>
                        </GlassCard>
                      </motion.div>
                    ))}
                  </div>

                  {/* Achievement milestones - Gamification */}
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      <Crown className="w-4 h-4 text-neural-gold" />
                      <span className="text-sm font-medium text-foreground uppercase tracking-wider">
                        Milestones Achieved
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {milestones.map((milestone, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + i * 0.1 }}
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedMilestone(i)}
                          className="cursor-pointer"
                        >
                          <div className={`relative p-4 rounded-xl border transition-all duration-300 ${milestone.achieved
                              ? "glass-card border-neural-gold/30 bg-neural-gold/5"
                              : "glass-card border-border/20 opacity-60"
                            }`}>
                            {milestone.achieved && (
                              <motion.div
                                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neural-gold flex items-center justify-center"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 1 + i * 0.2, type: "spring" }}
                              >
                                <span className="text-[8px] text-arc-black font-bold">✓</span>
                              </motion.div>
                            )}
                            <div className={`mb-2 ${milestone.achieved ? "text-neural-gold" : "text-muted-foreground"}`}>
                              {milestone.icon}
                            </div>
                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-1">
                              {milestone.title}
                            </span>
                            <span className={`text-lg font-bold block ${milestone.achieved ? "text-foreground" : "text-muted-foreground"}`}>
                              {milestone.value}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeView === "roi" && (
                <motion.div
                  key="roi"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* ROI Breakdown */}
                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Investment vs Returns */}
                    <div className="space-y-6">
                      <h4 className="text-sm font-medium text-foreground uppercase tracking-wider flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-neural-gold" />
                        Investment Analysis
                      </h4>

                      {[
                        { label: "Implementation Cost", value: 820000, isNegative: true },
                        { label: "Year 1 Savings", value: 2847000, isNegative: false },
                        { label: "Year 2 Projected", value: 3200000, isNegative: false },
                        { label: "Year 3 Projected", value: 3450000, isNegative: false },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          className="flex items-center justify-between p-4 glass-card rounded-lg"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <span className="text-sm text-muted-foreground">{item.label}</span>
                          <span className={`text-lg font-bold ${item.isNegative ? "text-signal-red" : "text-neural-gold"}`}>
                            {item.isNegative ? "-" : "+"}$<AnimatedCounter value={item.value} duration={1.5 + i * 0.3} />
                          </span>
                        </motion.div>
                      ))}

                      <div className="pt-4 border-t border-neural-gold/20">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">3-Year Net Benefit</span>
                          <motion.span
                            className="text-2xl font-bold text-gradient-gold"
                            animate={{
                              textShadow: [
                                "0 0 20px hsl(47 98% 50% / 0.3)",
                                "0 0 40px hsl(47 98% 50% / 0.5)",
                                "0 0 20px hsl(47 98% 50% / 0.3)",
                              ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            +$<AnimatedCounter value={8677000} duration={3} />
                          </motion.span>
                        </div>
                      </div>
                    </div>

                    {/* ROI Timeline Chart */}
                    <div>
                      <h4 className="text-sm font-medium text-foreground uppercase tracking-wider flex items-center gap-2 mb-6">
                        <BarChart3 className="w-4 h-4 text-neural-gold" />
                        ROI Timeline
                      </h4>

                      <div className="relative h-48 bg-graphite/30 rounded-lg p-4">
                        <svg className="w-full h-full" viewBox="0 0 400 150" preserveAspectRatio="none">
                          {/* Grid lines */}
                          {[0, 25, 50, 75, 100].map((y, i) => (
                            <line
                              key={i}
                              x1="0" y1={150 - y * 1.5}
                              x2="400" y2={150 - y * 1.5}
                              stroke="hsl(var(--neural-gold) / 0.1)"
                              strokeWidth="1"
                            />
                          ))}

                          {/* Break-even line */}
                          <line
                            x1="0" y1="110"
                            x2="400" y2="110"
                            stroke="hsl(var(--signal-red) / 0.5)"
                            strokeWidth="2"
                            strokeDasharray="5,5"
                          />

                          {/* ROI curve */}
                          <motion.path
                            d="M 0 140 Q 50 130, 100 110 Q 150 90, 200 60 Q 250 35, 300 20 Q 350 10, 400 5"
                            fill="none"
                            stroke="url(#roiGradient)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 2, ease: "easeOut" }}
                          />

                          {/* Area fill */}
                          <motion.path
                            d="M 0 140 Q 50 130, 100 110 Q 150 90, 200 60 Q 250 35, 300 20 Q 350 10, 400 5 L 400 150 L 0 150 Z"
                            fill="url(#areaGradient)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.3 }}
                            transition={{ delay: 1, duration: 1 }}
                          />

                          {/* Break-even marker */}
                          <motion.circle
                            cx="100" cy="110"
                            r="6"
                            fill="#FBCA03"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1.5, type: "spring" }}
                          />

                          <defs>
                            <linearGradient id="roiGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#AA0505" />
                              <stop offset="25%" stopColor="#FBCA03" />
                              <stop offset="100%" stopColor="#B97D10" />
                            </linearGradient>
                            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#FBCA03" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#FBCA03" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                        </svg>

                        {/* Break-even label */}
                        <motion.div
                          className="absolute left-[25%] top-[65%] transform -translate-x-1/2 px-2 py-1 bg-neural-gold/20 rounded text-[10px] text-neural-gold"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 2 }}
                        >
                          Break-even: 4.2 months
                        </motion.div>
                      </div>

                      {/* Timeline labels */}
                      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground px-4">
                        <span>Month 0</span>
                        <span>Month 6</span>
                        <span>Month 12</span>
                        <span>Month 18</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeView === "performance" && (
                <motion.div
                  key="performance"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Before/After Comparison */}
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="text-sm font-medium text-foreground uppercase tracking-wider">
                        OEE Transformation
                      </h4>

                      <div className="flex items-center gap-6">
                        {performanceData.map((data, i) => (
                          <div key={i} className="flex-1 text-center">
                            <div className="relative h-40 bg-graphite/30 rounded-lg overflow-hidden">
                              <motion.div
                                className={`absolute bottom-0 left-0 right-0 ${data.color === "neural-gold" ? "bg-gradient-to-t from-neural-gold to-crown-gold" : "bg-gradient-to-t from-signal-red to-power-red"
                                  }`}
                                initial={{ height: 0 }}
                                animate={{ height: `${data.value}%` }}
                                transition={{ duration: 1.5, delay: i * 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                              />
                              <motion.span
                                className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-foreground"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1 + i * 0.3 }}
                              >
                                {data.value}%
                              </motion.span>
                            </div>
                            <span className={`text-sm mt-2 block ${data.color === "neural-gold" ? "text-neural-gold" : "text-signal-red"
                              }`}>
                              {data.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <motion.div
                        className="flex items-center justify-center gap-2 p-3 bg-neural-gold/10 rounded-lg border border-neural-gold/20"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 2 }}
                      >
                        <ArrowUpRight className="w-5 h-5 text-neural-gold" />
                        <span className="text-lg font-bold text-neural-gold">+22% Improvement</span>
                      </motion.div>
                    </div>

                    {/* Live Factory Status */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-foreground uppercase tracking-wider flex items-center gap-2">
                        <Factory className="w-4 h-4 text-neural-gold" />
                        Live Plant Status
                      </h4>

                      {[
                        { name: "Plant Alpha", oee: 94.2, status: "optimal" },
                        { name: "Plant Beta", oee: 91.8, status: "optimal" },
                        { name: "Plant Gamma", oee: 89.5, status: "attention" },
                      ].map((plant, i) => (
                        <motion.div
                          key={i}
                          className="p-4 glass-card rounded-lg"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.15 }}
                          whileHover={{ scale: 1.02, x: 4 }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-foreground">{plant.name}</span>
                            <div className="flex items-center gap-2">
                              <motion.div
                                className={`w-2 h-2 rounded-full ${plant.status === "optimal" ? "bg-neural-gold" : "bg-signal-red"
                                  }`}
                                animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                              />
                              <span className="text-lg font-bold text-foreground">{plant.oee}%</span>
                            </div>
                          </div>
                          <div className="h-2 bg-graphite rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${plant.status === "optimal" ? "bg-gradient-to-r from-neural-gold to-crown-gold" : "bg-signal-red"
                                }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${plant.oee}%` }}
                              transition={{ duration: 1.5, delay: 0.5 + i * 0.1 }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom status bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-8 border-t border-neural-gold/10">
              <div className="flex items-center gap-6 text-xs">
                <motion.div
                  className="flex items-center gap-2 text-muted-foreground"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="w-2 h-2 rounded-full bg-neural-gold shadow-[0_0_8px_hsl(47_98%_50%/0.5)]" />
                  <span>All Systems Operational</span>
                </motion.div>
                <span className="text-muted-foreground hidden sm:inline">
                  <Users className="w-3 h-3 inline mr-1" />
                  247 Active Users
                </span>
              </div>
              <motion.div
                className="text-[10px] text-neural-gold uppercase tracking-[0.2em]"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Industrial Intelligence™ Command Center
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Milestone Detail Modal */}
        <AnimatePresence>
          {selectedMilestone !== null && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMilestone(null)}
            >
              <div className="absolute inset-0 bg-arc-black/90 backdrop-blur-sm" />
              <motion.div
                className="relative glass-panel rounded-2xl p-8 max-w-md w-full shadow-depth border border-neural-gold/30"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setSelectedMilestone(null)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="text-center">
                  <motion.div
                    className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neural-gold/20 mb-4"
                    animate={{
                      boxShadow: [
                        "0 0 0px hsl(47 98% 50% / 0)",
                        "0 0 30px hsl(47 98% 50% / 0.4)",
                        "0 0 0px hsl(47 98% 50% / 0)",
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <span className="text-neural-gold scale-150">{milestones[selectedMilestone].icon}</span>
                  </motion.div>

                  <h3 className="text-xl font-bold text-foreground mb-2">
                    {milestones[selectedMilestone].title}
                  </h3>
                  <motion.span
                    className="text-4xl font-bold text-gradient-gold block mb-4"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {milestones[selectedMilestone].value}
                  </motion.span>
                  <p className="text-muted-foreground">
                    {milestones[selectedMilestone].description}
                  </p>

                  {milestones[selectedMilestone].achieved && (
                    <motion.div
                      className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-neural-gold/10 rounded-full border border-neural-gold/30"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <Sparkles className="w-4 h-4 text-neural-gold" />
                      <span className="text-sm text-neural-gold font-medium">Achievement Unlocked!</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ExecutiveROIDashboard;