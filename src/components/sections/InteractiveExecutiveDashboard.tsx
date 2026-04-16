import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  TrendingUp,
  Activity,
  Zap,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Factory,
  Gauge,
  Timer,
  Target,
  X,
  BarChart3,
  LineChart,
} from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";
import ScannerLine from "@/components/animations/ScannerLine";

interface MetricData {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  status: "optimal" | "warning" | "critical";
  history: number[];
  description: string;
}

interface FactoryData {
  name: string;
  oee: number;
  status: "optimal" | "attention" | "critical";
  trend: string;
  metrics: {
    availability: number;
    performance: number;
    quality: number;
  };
  alerts: string[];
}

const InteractiveExecutiveDashboard = () => {
  const [selectedMetric, setSelectedMetric] = useState<MetricData | null>(null);
  const [selectedFactory, setSelectedFactory] = useState<FactoryData | null>(null);
  const [liveTime, setLiveTime] = useState(new Date());

  // Update time every second
  useState(() => {
    const interval = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(interval);
  });

  const metrics: MetricData[] = [
    {
      label: "OEE",
      value: "87.4%",
      change: "+2.3%",
      trend: "up",
      status: "optimal",
      history: [82, 84, 83, 85, 86, 87, 87.4],
      description: "Overall Equipment Effectiveness across all production lines",
    },
    {
      label: "Output",
      value: "12,847",
      change: "+156",
      trend: "up",
      status: "optimal",
      history: [11200, 11500, 11800, 12100, 12400, 12691, 12847],
      description: "Total units produced in current shift",
    },
    {
      label: "Quality Rate",
      value: "99.2%",
      change: "+0.1%",
      trend: "up",
      status: "optimal",
      history: [98.5, 98.7, 98.9, 99.0, 99.1, 99.1, 99.2],
      description: "First-pass yield percentage",
    },
    {
      label: "Downtime",
      value: "1.2h",
      change: "-0.4h",
      trend: "down",
      status: "warning",
      history: [2.1, 1.9, 1.8, 1.6, 1.5, 1.3, 1.2],
      description: "Unplanned downtime in current shift",
    },
  ];

  const factories: FactoryData[] = [
    {
      name: "Plant Alpha",
      oee: 89.2,
      status: "optimal",
      trend: "+1.8%",
      metrics: { availability: 94.2, performance: 96.1, quality: 98.5 },
      alerts: [],
    },
    {
      name: "Plant Beta",
      oee: 84.7,
      status: "attention",
      trend: "-0.5%",
      metrics: { availability: 91.8, performance: 93.2, quality: 99.1 },
      alerts: ["Line 3 maintenance scheduled", "Conveyor speed reduced"],
    },
    {
      name: "Plant Gamma",
      oee: 91.1,
      status: "optimal",
      trend: "+2.1%",
      metrics: { availability: 95.8, performance: 96.7, quality: 98.3 },
      alerts: [],
    },
  ];

  const renderMiniChart = (data: number[], color: string) => (
    <svg className="w-full h-12" viewBox="0 0 100 40" preserveAspectRatio="none">
      <motion.path
        d={`M 0 ${40 - (data[0] / Math.max(...data)) * 35} ${data
          .map((v, i) => `L ${(i / (data.length - 1)) * 100} ${40 - (v / Math.max(...data)) * 35}`)
          .join(" ")}`}
        fill="none"
        stroke={color}
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      <motion.path
        d={`M 0 ${40 - (data[0] / Math.max(...data)) * 35} ${data
          .map((v, i) => `L ${(i / (data.length - 1)) * 100} ${40 - (v / Math.max(...data)) * 35}`)
          .join(" ")} L 100 40 L 0 40 Z`}
        fill={`url(#gradient-${color.replace("#", "")})`}
        opacity="0.3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ duration: 1, delay: 0.5 }}
      />
      <defs>
        <linearGradient id={`gradient-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-arc-black to-background" />
      <HUDOverlay variant="full" className="opacity-30" />
      <ScannerLine />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        <div className="text-center mb-16 relative">
          <GoldHalo size="lg" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card border-neural-gold/20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.span
              className="w-2 h-2 rounded-full bg-neural-gold"
              animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Interactive Demo
            </span>
          </motion.div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground gold-halo mb-4">
            Executive Intelligence Dashboard
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Click any metric or factory card to explore detailed intelligence
          </p>
        </div>

        {/* Dashboard mockup */}
        <motion.div
          className="max-w-6xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="glass-panel rounded-2xl p-6 md:p-8 shadow-depth">
            {/* Dashboard header */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-neural-gold/10">
              <div className="flex items-center gap-4">
                <motion.div
                  className="w-3 h-3 rounded-full bg-neural-gold shadow-[0_0_10px_hsl(47_98%_50%/0.5)]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-sm font-medium text-foreground uppercase tracking-wider">
                  Live Operations
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
                <span>
                  Last updated: <span className="text-neural-gold">2 sec ago</span>
                </span>
                <span className="hidden sm:inline text-neural-gold">
                  {liveTime.toLocaleTimeString()}
                </span>
              </div>
            </div>

            {/* Metrics row - Interactive */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {metrics.map((metric, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedMetric(metric)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    variant={metric.status === "optimal" ? "gold" : "red"}
                    className="p-5 text-center relative overflow-hidden group"
                  >
                    {/* Hover indicator */}
                    <motion.div
                      className="absolute inset-0 bg-neural-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    <motion.div
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="w-4 h-4 text-neural-gold" />
                    </motion.div>

                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                      {metric.label}
                    </span>
                    <motion.span
                      className="text-2xl md:text-3xl font-bold text-foreground block mb-1"
                      animate={{ opacity: [0.9, 1, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    >
                      {metric.value}
                    </motion.span>
                    <div
                      className={`flex items-center justify-center gap-1 text-xs ${
                        metric.trend === "up" ? "text-neural-gold" : "text-signal-red"
                      }`}
                    >
                      {metric.trend === "up" ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {metric.change}
                    </div>

                    {/* Mini sparkline */}
                    <div className="mt-3 opacity-60">
                      {renderMiniChart(
                        metric.history,
                        metric.trend === "up" ? "#FBCA03" : "#AA0505"
                      )}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Factory comparison - Interactive */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {factories.map((factory, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedFactory(factory)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    variant={factory.status === "optimal" ? "gold" : "red"}
                    className="p-5 relative overflow-hidden group"
                  >
                    {/* Hover indicator */}
                    <motion.div
                      className="absolute inset-0 bg-neural-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"
                    />

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Factory className="w-4 h-4 text-neural-gold" />
                        <span className="text-sm font-medium text-foreground">{factory.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {factory.alerts.length > 0 && (
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            <AlertTriangle className="w-4 h-4 text-signal-red" />
                          </motion.div>
                        )}
                        {factory.status === "optimal" ? (
                          <CheckCircle2 className="w-4 h-4 text-neural-gold" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-signal-red" />
                        )}
                      </div>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                          OEE
                        </span>
                        <span className="text-xl font-bold text-foreground block">{factory.oee}%</span>
                      </div>
                      <span
                        className={`text-xs ${
                          factory.trend.startsWith("+") ? "text-neural-gold" : "text-signal-red"
                        }`}
                      >
                        {factory.trend}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-4 h-1 bg-graphite rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          factory.status === "optimal" ? "bg-neural-gold" : "bg-signal-red"
                        }`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${factory.oee}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, delay: 0.6 + i * 0.1 }}
                      />
                    </div>

                    {/* Click hint */}
                    <motion.div
                      className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-neural-gold flex items-center gap-1"
                    >
                      View Details <ChevronRight className="w-3 h-3" />
                    </motion.div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Bottom status bar */}
            <div className="flex items-center justify-between pt-6 border-t border-neural-gold/10">
              <div className="flex items-center gap-6">
                {[
                  { icon: <Activity className="w-4 h-4" />, label: "Systems Online", value: "12/12" },
                  { icon: <Zap className="w-4 h-4" />, label: "Alerts", value: "2" },
                  { icon: <TrendingUp className="w-4 h-4" />, label: "Efficiency", value: "+4.2%" },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                    whileHover={{ scale: 1.05 }}
                  >
                    <span className="text-neural-gold">{item.icon}</span>
                    <span>{item.label}:</span>
                    <span className="text-foreground font-medium">{item.value}</span>
                  </motion.div>
                ))}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
                Industrial Intelligence™
              </div>
            </div>
          </div>
        </motion.div>

        {/* Metric Detail Modal */}
        <AnimatePresence>
          {selectedMetric && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMetric(null)}
            >
              <div className="absolute inset-0 bg-arc-black/80 backdrop-blur-sm" />
              <motion.div
                className="relative glass-panel rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-depth border border-neural-gold/20"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setSelectedMetric(null)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-neural-gold/20 flex items-center justify-center">
                    {selectedMetric.label === "OEE" && <Gauge className="w-6 h-6 text-neural-gold" />}
                    {selectedMetric.label === "Output" && <BarChart3 className="w-6 h-6 text-neural-gold" />}
                    {selectedMetric.label === "Quality Rate" && <Target className="w-6 h-6 text-neural-gold" />}
                    {selectedMetric.label === "Downtime" && <Timer className="w-6 h-6 text-signal-red" />}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{selectedMetric.label}</h3>
                    <p className="text-sm text-muted-foreground">{selectedMetric.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-graphite/50 rounded-lg">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-1">
                      Current Value
                    </span>
                    <span className="text-2xl font-bold text-foreground">{selectedMetric.value}</span>
                  </div>
                  <div className="p-4 bg-graphite/50 rounded-lg">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-1">
                      Change
                    </span>
                    <span
                      className={`text-2xl font-bold ${
                        selectedMetric.trend === "up" ? "text-neural-gold" : "text-signal-red"
                      }`}
                    >
                      {selectedMetric.change}
                    </span>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-3">
                    7-Day Trend
                  </span>
                  <div className="h-24 bg-graphite/30 rounded-lg p-2">
                    {renderMiniChart(
                      selectedMetric.history,
                      selectedMetric.trend === "up" ? "#FBCA03" : "#AA0505"
                    )}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-lg flex items-center gap-3 ${
                    selectedMetric.status === "optimal" ? "bg-neural-gold/10" : "bg-signal-red/10"
                  }`}
                >
                  {selectedMetric.status === "optimal" ? (
                    <CheckCircle2 className="w-5 h-5 text-neural-gold" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-signal-red" />
                  )}
                  <span className="text-sm text-foreground">
                    Status:{" "}
                    <span
                      className={
                        selectedMetric.status === "optimal" ? "text-neural-gold" : "text-signal-red"
                      }
                    >
                      {selectedMetric.status.charAt(0).toUpperCase() + selectedMetric.status.slice(1)}
                    </span>
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Factory Detail Modal */}
        <AnimatePresence>
          {selectedFactory && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFactory(null)}
            >
              <div className="absolute inset-0 bg-arc-black/80 backdrop-blur-sm" />
              <motion.div
                className="relative glass-panel rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-depth border border-neural-gold/20"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setSelectedFactory(null)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-neural-gold/20 flex items-center justify-center">
                    <Factory className="w-6 h-6 text-neural-gold" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{selectedFactory.name}</h3>
                    <p className="text-sm text-muted-foreground">Detailed Performance Metrics</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: "Availability", value: selectedFactory.metrics.availability },
                    { label: "Performance", value: selectedFactory.metrics.performance },
                    { label: "Quality", value: selectedFactory.metrics.quality },
                  ].map((metric, i) => (
                    <div key={i} className="p-3 bg-graphite/50 rounded-lg text-center">
                      <span className="text-[9px] uppercase tracking-widest text-muted-foreground block mb-1">
                        {metric.label}
                      </span>
                      <span className="text-lg font-bold text-foreground">{metric.value}%</span>
                      <div className="mt-2 h-1 bg-arc-black rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-neural-gold rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${metric.value}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Overall OEE
                    </span>
                    <span
                      className={`text-xs ${
                        selectedFactory.trend.startsWith("+") ? "text-neural-gold" : "text-signal-red"
                      }`}
                    >
                      {selectedFactory.trend}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-bold text-foreground">{selectedFactory.oee}%</span>
                    <div className="flex-1 h-3 bg-arc-black rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          selectedFactory.status === "optimal" ? "bg-neural-gold" : "bg-signal-red"
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedFactory.oee}%` }}
                        transition={{ duration: 1.5 }}
                      />
                    </div>
                  </div>
                </div>

                {selectedFactory.alerts.length > 0 && (
                  <div className="p-4 bg-signal-red/10 rounded-lg border border-signal-red/20">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-signal-red" />
                      <span className="text-sm font-medium text-foreground">Active Alerts</span>
                    </div>
                    <ul className="space-y-1">
                      {selectedFactory.alerts.map((alert, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-signal-red" />
                          {alert}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedFactory.alerts.length === 0 && (
                  <div className="p-4 bg-neural-gold/10 rounded-lg border border-neural-gold/20 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-neural-gold" />
                    <span className="text-sm text-foreground">All systems operating optimally</span>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default InteractiveExecutiveDashboard;
