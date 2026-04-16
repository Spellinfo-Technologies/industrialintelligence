import { Helmet } from "react-helmet-async";
import { motion, animate } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Gauge,
  Clock,
  Zap,
  Award,
  ArrowLeft,
  Info,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  Factory,
  RotateCcw,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Animated gauge component
const OEEGauge = ({ value, label, color }: { value: number; label: string; color: string }) => {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  
  const getColorClass = () => {
    if (value >= 85) return "text-green-400";
    if (value >= 65) return "text-neural-gold";
    if (value >= 40) return "text-orange-400";
    return "text-signal-red";
  };

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="hsl(var(--graphite))"
          strokeWidth="8"
          fill="none"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          className={`text-2xl font-bold ${getColorClass()}`}
          key={value}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {value.toFixed(1)}%
        </motion.span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
    </div>
  );
};

// World-class benchmark indicator
const BenchmarkIndicator = ({ value }: { value: number }) => {
  const benchmarks = [
    { threshold: 85, label: "World Class", color: "text-green-400", bg: "bg-green-500/20" },
    { threshold: 65, label: "Good", color: "text-neural-gold", bg: "bg-neural-gold/20" },
    { threshold: 40, label: "Average", color: "text-orange-400", bg: "bg-orange-500/20" },
    { threshold: 0, label: "Below Average", color: "text-signal-red", bg: "bg-signal-red/20" },
  ];

  const benchmark = benchmarks.find(b => value >= b.threshold) || benchmarks[3];

  return (
    <motion.div
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${benchmark.bg} border border-current/20`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      key={benchmark.label}
    >
      {value >= 85 ? <CheckCircle2 className={`w-4 h-4 ${benchmark.color}`} /> : 
       value >= 40 ? <Target className={`w-4 h-4 ${benchmark.color}`} /> :
       <AlertTriangle className={`w-4 h-4 ${benchmark.color}`} />}
      <span className={`text-sm font-semibold ${benchmark.color}`}>{benchmark.label}</span>
    </motion.div>
  );
};

const OEECalculator = () => {
  // Time inputs (in minutes)
  const [plannedProductionTime, setPlannedProductionTime] = useState(480); // 8 hours
  const [runTime, setRunTime] = useState(420);
  const [idealCycleTime, setIdealCycleTime] = useState(1); // 1 minute per unit
  const [totalCount, setTotalCount] = useState(400);
  const [goodCount, setGoodCount] = useState(380);

  // Calculate OEE components
  const availability = plannedProductionTime > 0 
    ? (runTime / plannedProductionTime) * 100 
    : 0;
  
  const performance = runTime > 0 
    ? ((idealCycleTime * totalCount) / runTime) * 100 
    : 0;
  
  const quality = totalCount > 0 
    ? (goodCount / totalCount) * 100 
    : 0;
  
  const oee = (availability * performance * quality) / 10000;

  // Loss calculations
  const downtimeLoss = plannedProductionTime - runTime;
  const speedLoss = runTime - (idealCycleTime * totalCount);
  const qualityLoss = totalCount - goodCount;

  const resetToDefaults = () => {
    setPlannedProductionTime(480);
    setRunTime(420);
    setIdealCycleTime(1);
    setTotalCount(400);
    setGoodCount(380);
  };

  return (
    <>
      <Helmet>
        <title>OEE Calculator — Industrial Intelligence™ Equipment Effectiveness Tool</title>
        <meta 
          name="description" 
          content="Free OEE (Overall Equipment Effectiveness) calculator. Calculate Availability, Performance, and Quality to optimize your manufacturing efficiency." 
        />
        <meta name="keywords" content="OEE calculator, Overall Equipment Effectiveness, manufacturing efficiency, availability, performance, quality, production optimization" />
        <link rel="canonical" href="https://industrialintelligence.com/tools/oee-calculator" />
      </Helmet>

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />
        
        <main className="pt-24 md:pt-28">
          {/* Header */}
          <section className="relative py-12 md:py-16 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-carbon-dark to-arc-black" />
            <HUDOverlay variant="full" className="opacity-15" />
            <ScannerLine />
            <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
            
            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <Link 
                to="/tools" 
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-neural-gold transition-colors mb-6"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Tools
              </Link>
              
              <div className="max-w-4xl">
                <GoldHalo size="sm" className="top-0 left-0" animated />
                
                <motion.div
                  className="inline-flex items-center gap-3 px-4 py-2 mb-4 rounded-full glass-card border-neural-gold/30"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Gauge className="w-4 h-4 text-neural-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    Industry Standard Formula
                  </span>
                </motion.div>
                
                <motion.h1
                  className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  OEE <span className="text-glow-gold">Calculator</span>
                </motion.h1>
                
                <motion.p
                  className="text-lg text-muted-foreground max-w-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Overall Equipment Effectiveness — the gold standard for measuring manufacturing productivity.
                  OEE = Availability × Performance × Quality
                </motion.p>
              </div>
            </div>
          </section>

          {/* Calculator Section */}
          <section className="relative py-12 md:py-16">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
                {/* Input Panel */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <GlassCard variant="gold" className="p-6 md:p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Factory className="w-5 h-5 text-neural-gold" />
                        <h2 className="text-lg font-semibold text-foreground">Production Data</h2>
                      </div>
                      <motion.button
                        onClick={resetToDefaults}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-neural-gold transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </motion.button>
                    </div>
                    
                    {/* Availability Section */}
                    <div className="mb-8 pb-6 border-b border-neural-gold/10">
                      <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4 text-neural-gold" />
                        <span className="text-sm font-medium text-foreground uppercase tracking-wider">
                          Availability
                        </span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-3 h-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs max-w-xs">
                              Availability = Run Time ÷ Planned Production Time. 
                              Accounts for downtime losses like equipment failures and changeovers.
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <Label className="text-muted-foreground">Planned Production Time (min)</Label>
                            <span className="text-neural-gold font-semibold">{plannedProductionTime}</span>
                          </div>
                          <Slider
                            value={[plannedProductionTime]}
                            onValueChange={([v]) => setPlannedProductionTime(v)}
                            min={60}
                            max={1440}
                            step={10}
                          />
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <Label className="text-muted-foreground">Actual Run Time (min)</Label>
                            <span className="text-neural-gold font-semibold">{runTime}</span>
                          </div>
                          <Slider
                            value={[runTime]}
                            onValueChange={([v]) => setRunTime(Math.min(v, plannedProductionTime))}
                            min={0}
                            max={plannedProductionTime}
                            step={5}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Performance Section */}
                    <div className="mb-8 pb-6 border-b border-neural-gold/10">
                      <div className="flex items-center gap-2 mb-4">
                        <Zap className="w-4 h-4 text-neural-gold" />
                        <span className="text-sm font-medium text-foreground uppercase tracking-wider">
                          Performance
                        </span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-3 h-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs max-w-xs">
                              Performance = (Ideal Cycle Time × Total Count) ÷ Run Time. 
                              Accounts for speed losses like slow cycles and minor stops.
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <Label className="text-muted-foreground">Ideal Cycle Time (min/unit)</Label>
                            <span className="text-neural-gold font-semibold">{idealCycleTime}</span>
                          </div>
                          <Slider
                            value={[idealCycleTime]}
                            onValueChange={([v]) => setIdealCycleTime(v)}
                            min={0.1}
                            max={10}
                            step={0.1}
                          />
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <Label className="text-muted-foreground">Total Units Produced</Label>
                            <span className="text-neural-gold font-semibold">{totalCount}</span>
                          </div>
                          <Slider
                            value={[totalCount]}
                            onValueChange={([v]) => {
                              setTotalCount(v);
                              if (goodCount > v) setGoodCount(v);
                            }}
                            min={0}
                            max={1000}
                            step={10}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Quality Section */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Award className="w-4 h-4 text-neural-gold" />
                        <span className="text-sm font-medium text-foreground uppercase tracking-wider">
                          Quality
                        </span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-3 h-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs max-w-xs">
                              Quality = Good Count ÷ Total Count. 
                              Accounts for defect losses including scrap and rework.
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Good Units (First Pass)</Label>
                          <span className="text-neural-gold font-semibold">{goodCount}</span>
                        </div>
                        <Slider
                          value={[goodCount]}
                          onValueChange={([v]) => setGoodCount(Math.min(v, totalCount))}
                          min={0}
                          max={totalCount}
                          step={5}
                        />
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
                
                {/* Results Panel */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* OEE Score */}
                  <GlassCard variant="gold" className="p-6 md:p-8 text-center">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
                      Overall Equipment Effectiveness
                    </span>
                    
                    <motion.div
                      className="text-6xl md:text-7xl font-black text-gradient-gold mb-4"
                      key={oee}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", damping: 15 }}
                    >
                      {oee.toFixed(1)}%
                    </motion.div>
                    
                    <BenchmarkIndicator value={oee} />
                    
                    {/* Component gauges */}
                    <div className="flex justify-center gap-6 mt-8">
                      <OEEGauge value={availability} label="Availability" color="#22c55e" />
                      <OEEGauge value={Math.min(performance, 100)} label="Performance" color="#FBCA03" />
                      <OEEGauge value={quality} label="Quality" color="#3b82f6" />
                    </div>
                  </GlassCard>
                  
                  {/* Loss Analysis */}
                  <GlassCard variant="default" className="p-6">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-neural-gold" />
                      Loss Analysis
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-signal-red/10 border border-signal-red/20">
                        <div>
                          <span className="text-xs text-muted-foreground block">Downtime Loss</span>
                          <span className="text-lg font-bold text-signal-red">{downtimeLoss} min</span>
                        </div>
                        <span className="text-xs text-signal-red/70">
                          {((downtimeLoss / plannedProductionTime) * 100).toFixed(1)}% of planned time
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <div>
                          <span className="text-xs text-muted-foreground block">Speed Loss</span>
                          <span className="text-lg font-bold text-orange-400">{Math.max(0, speedLoss).toFixed(1)} min</span>
                        </div>
                        <span className="text-xs text-orange-400/70">
                          {runTime > 0 ? ((Math.max(0, speedLoss) / runTime) * 100).toFixed(1) : 0}% of run time
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <div>
                          <span className="text-xs text-muted-foreground block">Quality Loss</span>
                          <span className="text-lg font-bold text-blue-400">{qualityLoss} units</span>
                        </div>
                        <span className="text-xs text-blue-400/70">
                          {totalCount > 0 ? ((qualityLoss / totalCount) * 100).toFixed(1) : 0}% defect rate
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Formula Reference */}
                  <GlassCard variant="default" className="p-4">
                    <div className="text-xs text-muted-foreground">
                      <strong className="text-neural-gold">Formula:</strong>
                      <div className="mt-2 font-mono bg-arc-black/50 p-3 rounded-lg">
                        OEE = Availability × Performance × Quality
                        <br />
                        OEE = {availability.toFixed(1)}% × {Math.min(performance, 100).toFixed(1)}% × {quality.toFixed(1)}%
                        <br />
                        OEE = <span className="text-neural-gold font-bold">{oee.toFixed(1)}%</span>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              </div>
            </div>
          </section>

          {/* World-Class Benchmarks */}
          <section className="relative py-12">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto">
                <GlassCard variant="default" className="p-6 md:p-8">
                  <h3 className="text-lg font-semibold text-foreground mb-6">Industry Benchmarks</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { range: "85-100%", label: "World Class", color: "text-green-400", bg: "bg-green-500/10" },
                      { range: "65-84%", label: "Good", color: "text-neural-gold", bg: "bg-neural-gold/10" },
                      { range: "40-64%", label: "Average", color: "text-orange-400", bg: "bg-orange-500/10" },
                      { range: "0-39%", label: "Below Avg", color: "text-signal-red", bg: "bg-signal-red/10" },
                    ].map((benchmark, i) => (
                      <div key={i} className={`p-4 rounded-lg ${benchmark.bg} text-center`}>
                        <span className={`text-xl font-bold ${benchmark.color}`}>{benchmark.range}</span>
                        <span className="text-xs text-muted-foreground block mt-1">{benchmark.label}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default OEECalculator;
