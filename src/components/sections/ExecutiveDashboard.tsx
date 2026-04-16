import { motion } from "framer-motion";
import { TrendingUp, Activity, Zap, AlertTriangle, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import GoldHalo from "@/components/animations/GoldHalo";
import ScannerLine from "@/components/animations/ScannerLine";

const ExecutiveDashboard = () => {
  const metrics = [
    { label: "OEE", value: "87.4%", change: "+2.3%", trend: "up", status: "optimal" },
    { label: "Output", value: "12,847", change: "+156", trend: "up", status: "optimal" },
    { label: "Quality Rate", value: "99.2%", change: "+0.1%", trend: "up", status: "optimal" },
    { label: "Downtime", value: "1.2h", change: "-0.4h", trend: "down", status: "warning" },
  ];

  const factories = [
    { name: "Plant Alpha", oee: 89.2, status: "optimal", trend: "+1.8%" },
    { name: "Plant Beta", oee: 84.7, status: "attention", trend: "-0.5%" },
    { name: "Plant Gamma", oee: 91.1, status: "optimal", trend: "+2.1%" },
  ];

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
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Platform Preview
            </span>
          </motion.div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground gold-halo mb-4">
            Executive Intelligence Dashboard
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Real-time operational clarity for manufacturing leadership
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
                <div className="w-3 h-3 rounded-full bg-neural-gold shadow-[0_0_10px_hsl(47_98%_50%/0.5)]" />
                <span className="text-sm font-medium text-foreground uppercase tracking-wider">Live Operations</span>
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                Last updated: <span className="text-neural-gold">2 sec ago</span>
              </div>
            </div>

            {/* Metrics row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {metrics.map((metric, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <GlassCard variant="gold" className="p-5 text-center">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">{metric.label}</span>
                    <motion.span 
                      className="text-2xl md:text-3xl font-bold text-foreground block mb-1"
                      animate={{ opacity: [0.9, 1, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    >
                      {metric.value}
                    </motion.span>
                    <div className={`flex items-center justify-center gap-1 text-xs ${metric.trend === 'up' ? 'text-neural-gold' : 'text-signal-red'}`}>
                      {metric.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {metric.change}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Factory comparison */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {factories.map((factory, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                >
                  <GlassCard variant={factory.status === 'optimal' ? 'gold' : 'red'} className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-foreground">{factory.name}</span>
                      {factory.status === 'optimal' ? (
                        <CheckCircle2 className="w-4 h-4 text-neural-gold" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-signal-red" />
                      )}
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">OEE</span>
                        <span className="text-xl font-bold text-foreground block">{factory.oee}%</span>
                      </div>
                      <span className={`text-xs ${factory.trend.startsWith('+') ? 'text-neural-gold' : 'text-signal-red'}`}>
                        {factory.trend}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-4 h-1 bg-graphite rounded-full overflow-hidden">
                      <motion.div 
                        className={`h-full rounded-full ${factory.status === 'optimal' ? 'bg-neural-gold' : 'bg-signal-red'}`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${factory.oee}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, delay: 0.6 + i * 0.1 }}
                      />
                    </div>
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
                  <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="text-neural-gold">{item.icon}</span>
                    <span>{item.label}:</span>
                    <span className="text-foreground font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
                Industrial Intelligence™
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ExecutiveDashboard;