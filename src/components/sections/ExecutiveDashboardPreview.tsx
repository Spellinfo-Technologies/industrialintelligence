import { motion } from "framer-motion";
import ScrollReveal from "@/components/animations/ScrollReveal";
import GlassCard from "@/components/animations/GlassCard";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";

const ExecutiveDashboardPreview = () => {
  const metrics = [
    { 
      label: "OEE", 
      value: 87.4, 
      target: 85, 
      unit: "%", 
      status: "exceeding",
      ring: true,
    },
    { 
      label: "Scrap Rate", 
      value: 2.1, 
      target: 3, 
      unit: "%", 
      status: "optimal",
      ring: true,
    },
    { 
      label: "Throughput", 
      value: 12847, 
      target: 12000, 
      unit: "units/hr", 
      status: "exceeding",
      ring: false,
    },
    { 
      label: "Downtime", 
      value: 4.2, 
      target: 5, 
      unit: "%", 
      status: "optimal",
      ring: true,
    },
  ];

  const riskItems = [
    { zone: "Line A", risk: "high", issue: "Motor vibration anomaly" },
    { zone: "Line C", risk: "medium", issue: "Scheduled maintenance due" },
    { zone: "Line B", risk: "low", issue: "Operating within parameters" },
  ];

  const compliance = [
    { standard: "ISO 9001:2015", status: "compliant", lastAudit: "2024-11" },
    { standard: "IATF 16949", status: "compliant", lastAudit: "2024-10" },
    { standard: "21 CFR Part 11", status: "pending", lastAudit: "2024-09" },
  ];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      {/* Deep background */}
      <div className="absolute inset-0 bg-gradient-to-b from-carbon-dark via-background to-carbon-dark" />
      
      {/* Cinematic lighting */}
      <CinematicLight variant="dual" intensity="low" className="inset-0" />
      
      {/* HUD pattern */}
      <motion.div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--neural-gold) / 0.06) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--neural-gold) / 0.06) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      <div className="container relative z-10 px-4 md:px-6 lg:px-8">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16 relative">
          <GoldHalo size="md" className="top-0 left-1/2 -translate-x-1/2" />
          
          <motion.div 
            className="inline-flex items-center gap-3 px-5 py-2 mb-8 rounded-full glass-card border-neural-gold/20"
          >
            <motion.span 
              className="w-2 h-2 rounded-full bg-neural-gold"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neural-gold">
              Executive Command Center
            </span>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
            Real-Time Factory Intelligence
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
            CEO-grade visibility into every metric that matters. Precision dashboards designed for strategic decision-making.
          </p>
        </ScrollReveal>

        {/* Dashboard Preview */}
        <ScrollReveal delay={0.2}>
          <div className="max-w-6xl mx-auto">
            <GlassCard variant="gold" className="p-8 md:p-10">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-neural-gold/10">
                <div className="flex items-center gap-4">
                  <motion.div 
                    className="w-3 h-3 rounded-full bg-neural-gold"
                    animate={{ boxShadow: ['0 0 10px hsl(47 98% 50% / 0.5)', '0 0 20px hsl(47 98% 50% / 0.8)', '0 0 10px hsl(47 98% 50% / 0.5)'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-sm font-medium text-foreground">Live Operations Dashboard</span>
                </div>
                <span className="text-xs text-muted-foreground font-mono">
                  Last updated: {new Date().toLocaleTimeString()}
                </span>
              </div>

              {/* Metrics Grid */}
              <div className="grid md:grid-cols-4 gap-6 mb-10">
                {metrics.map((metric, index) => (
                  <motion.div 
                    key={index}
                    className="relative p-5 rounded-lg bg-arc-black/50 border border-border/30"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {/* Ring chart for percentage metrics */}
                    {metric.ring && (
                      <div className="absolute top-4 right-4 w-12 h-12">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="stroke-current text-border/30"
                            fill="none"
                            strokeWidth="3"
                            d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <motion.path
                            className={`stroke-current ${metric.status === 'exceeding' ? 'text-neural-gold' : 'text-neural-gold/70'}`}
                            fill="none"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray={`${(metric.value / 100) * 100}, 100`}
                            d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                            initial={{ strokeDasharray: "0, 100" }}
                            whileInView={{ strokeDasharray: `${(metric.value / 100) * 100}, 100` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.5, delay: index * 0.1 }}
                          />
                        </svg>
                      </div>
                    )}

                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
                      {metric.label}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <motion.span 
                        className="text-3xl font-bold text-foreground"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                      >
                        {typeof metric.value === 'number' && metric.value > 1000 
                          ? metric.value.toLocaleString() 
                          : metric.value}
                      </motion.span>
                      <span className="text-sm text-muted-foreground">{metric.unit}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${metric.status === 'exceeding' ? 'bg-neural-gold' : 'bg-neural-gold/60'}`} />
                      <span className="text-[10px] text-muted-foreground capitalize">{metric.status}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Lower section - Risk Heatmap & Compliance */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Risk Heatmap */}
                <div className="p-5 rounded-lg bg-arc-black/50 border border-border/30">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-signal-red animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-foreground">
                      Risk Heatmap
                    </span>
                  </div>
                  <div className="space-y-3">
                    {riskItems.map((item, index) => (
                      <motion.div 
                        key={index}
                        className="flex items-center justify-between p-3 rounded bg-carbon-dark/50"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${
                            item.risk === 'high' ? 'bg-signal-red' : 
                            item.risk === 'medium' ? 'bg-warm-gold' : 'bg-neural-gold/50'
                          }`} />
                          <span className="text-sm font-medium text-foreground">{item.zone}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{item.issue}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Compliance Status */}
                <div className="p-5 rounded-lg bg-arc-black/50 border border-border/30">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-neural-gold" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-foreground">
                      Compliance Status
                    </span>
                  </div>
                  <div className="space-y-3">
                    {compliance.map((item, index) => (
                      <motion.div 
                        key={index}
                        className="flex items-center justify-between p-3 rounded bg-carbon-dark/50"
                        initial={{ opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <span className="text-sm font-medium text-foreground">{item.standard}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">{item.lastAudit}</span>
                          <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                            item.status === 'compliant' 
                              ? 'bg-neural-gold/10 text-neural-gold' 
                              : 'bg-warm-gold/10 text-warm-gold'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ExecutiveDashboardPreview;
