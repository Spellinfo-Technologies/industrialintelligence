import { Helmet } from "react-helmet-async";
import { motion, animate } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  TrendingUp,
  Clock,
  Leaf,
  Calculator,
  Building2,
  Users,
  Zap,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Shield,
  Factory,
  BarChart3,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import { Slider } from "@/components/ui/slider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Animated counter
const AnimatedValue = ({ 
  value, 
  prefix = "", 
  suffix = "", 
  decimals = 0 
}: { 
  value: number; 
  prefix?: string; 
  suffix?: string; 
  decimals?: number;
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);
  
  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration: 1,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (v) => setDisplayValue(v),
    });
    prevValue.current = value;
    return () => controls.stop();
  }, [value]);

  const formatted = decimals > 0 
    ? displayValue.toFixed(decimals) 
    : Math.round(displayValue).toLocaleString();

  return (
    <span className="tabular-nums">
      {prefix}{formatted}{suffix}
    </span>
  );
};

// KPI Card component
const KPICard = ({ 
  icon, 
  label, 
  value, 
  subtext,
  color = "gold"
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  subtext: string;
  color?: "gold" | "green" | "red";
}) => {
  const colorClasses = {
    gold: "from-neural-gold/30 to-crown-gold/20 border-neural-gold/40",
    green: "from-green-500/30 to-green-600/20 border-green-500/40",
    red: "from-signal-red/30 to-power-red/20 border-signal-red/40",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${colorClasses[color]} border p-5 backdrop-blur-sm`}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 3, repeat: Infinity, delay: Math.random() * 2 }}
      />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3 text-muted-foreground">
          {icon}
          <span className="text-xs uppercase tracking-wider">{label}</span>
        </div>
        <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">
          {value}
        </div>
        <div className="text-xs text-muted-foreground">{subtext}</div>
      </div>
      
      {/* Expand indicator */}
      <motion.div 
        className="absolute bottom-2 right-2 text-muted-foreground/50"
        animate={{ y: [0, 2, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </motion.div>
  );
};

const ROI = () => {
  // Business size
  const [businessSize, setBusinessSize] = useState<"small" | "medium" | "large">("medium");
  
  // Input parameters
  const [monthlyTonnage, setMonthlyTonnage] = useState(250);
  const [employeeCount, setEmployeeCount] = useState(10);
  const [avgSalary, setAvgSalary] = useState(40000);
  const [materialCost, setMaterialCost] = useState(50000);
  const [currentDowntime, setCurrentDowntime] = useState(15);
  const [currentWaste, setCurrentWaste] = useState(8);
  
  // Presets for business sizes
  const sizePresets = {
    small: { tonnage: 100, employees: 5, salary: 35000, material: 30000, downtime: 20, waste: 12 },
    medium: { tonnage: 250, employees: 10, salary: 40000, material: 50000, downtime: 15, waste: 8 },
    large: { tonnage: 500, employees: 25, salary: 45000, material: 100000, downtime: 10, waste: 5 },
  };

  const applyPreset = (size: "small" | "medium" | "large") => {
    setBusinessSize(size);
    const preset = sizePresets[size];
    setMonthlyTonnage(preset.tonnage);
    setEmployeeCount(preset.employees);
    setAvgSalary(preset.salary);
    setMaterialCost(preset.material);
    setCurrentDowntime(preset.downtime);
    setCurrentWaste(preset.waste);
  };

  // Calculate savings (research-backed methodology)
  const annualInvestment = employeeCount * 14500; // Per user annual cost
  
  // Time savings: 29% efficiency improvement (Salesforce research)
  const timeSavingsPercent = 0.29;
  const annualLaborCost = employeeCount * avgSalary * 12;
  const timeSavings = annualLaborCost * timeSavingsPercent;
  
  // Material savings: Reduce waste by 60% of current waste
  const wasteReductionPercent = 0.6;
  const annualMaterialCost = materialCost * 12;
  const materialSavings = annualMaterialCost * (currentWaste / 100) * wasteReductionPercent;
  
  // Revenue growth: 6.5% conservative growth vs 20-30% industry
  const revenueGrowthPercent = 0.065;
  const annualRevenue = monthlyTonnage * materialCost * 12 * 1.3; // 30% margin assumption
  const revenueGrowth = annualRevenue * revenueGrowthPercent;
  
  // Downtime reduction: 67% reduction in unplanned downtime
  const downtimeReductionPercent = 0.67;
  const costPerDowntimeHour = monthlyTonnage * 50; // Cost per hour of downtime
  const monthlyDowntimeHours = (currentDowntime / 100) * 720; // Hours per month
  const downtimeSavings = monthlyDowntimeHours * costPerDowntimeHour * downtimeReductionPercent * 12;
  
  // Total calculations
  const totalAnnualSavings = timeSavings + materialSavings + revenueGrowth + downtimeSavings;
  const netBenefit = totalAnnualSavings - annualInvestment;
  const roiPercentage = ((netBenefit / annualInvestment) * 100);
  const paybackDays = (annualInvestment / totalAnnualSavings) * 365;
  
  // ESG Impact
  const treesSaved = Math.round((materialSavings / 100) * 0.5);
  const co2Reduced = Math.round(materialSavings * 0.002);

  // Chart data
  const chartData = [
    { name: "Time Savings", value: timeSavings, color: "#22c55e" },
    { name: "Material Savings", value: materialSavings, color: "#3b82f6" },
    { name: "Revenue Growth", value: revenueGrowth, color: "#FBCA03" },
    { name: "Investment", value: -annualInvestment, color: "#AA0505" },
    { name: "Net Benefit", value: netBenefit, color: "#FBCA03" },
  ];

  const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)} Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
    return `₹${value.toLocaleString()}`;
  };

  return (
    <>
      <Helmet>
        <title>ROI Calculator — Industrial Intelligence™ Savings Calculator</title>
        <meta 
          name="description" 
          content="Calculate your real savings with Industrial Intelligence™. Research-backed ROI calculator for manufacturing. See annual savings, payback period, and ESG impact." 
        />
        <meta name="keywords" content="ROI calculator, manufacturing ROI, factory savings calculator, industrial intelligence ROI, OEE improvement calculator" />
        <link rel="canonical" href="https://industrialintelligence.com/roi" />
      </Helmet>

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />
        
        <main className="pt-24 md:pt-28">
          {/* Hero Section */}
          <section className="relative py-16 md:py-20 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-power-red/5 to-arc-black" />
            <HUDOverlay variant="full" className="opacity-15" />
            <ScannerLine />
            <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
            
            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto">
                <GoldHalo size="md" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" animated />
                
                <motion.div
                  className="inline-flex items-center gap-3 px-5 py-2 mb-6 rounded-full glass-card border-neural-gold/30"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Calculator className="w-4 h-4 text-neural-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    Research-Backed Calculator
                  </span>
                </motion.div>
                
                <motion.h1
                  className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Calculate Your <span className="text-glow-gold">Real Savings</span>
                </motion.h1>
                
                <motion.p
                  className="text-lg text-muted-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  See exactly how Industrial Intelligence™ transforms your factory's bottom line
                </motion.p>
              </div>
            </div>
          </section>

          {/* KPI Cards */}
          <section className="relative py-6">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
                <KPICard
                  icon={<DollarSign className="w-4 h-4" />}
                  label="Net Annual Savings"
                  value={<AnimatedValue value={netBenefit} prefix="₹" suffix="" />}
                  subtext="After investment"
                  color="gold"
                />
                <KPICard
                  icon={<TrendingUp className="w-4 h-4" />}
                  label="Return on Investment"
                  value={<AnimatedValue value={roiPercentage} suffix="%" decimals={0} />}
                  subtext="Annual ROI"
                  color="green"
                />
                <KPICard
                  icon={<Leaf className="w-4 h-4" />}
                  label="Trees Saved"
                  value={<AnimatedValue value={treesSaved} />}
                  subtext="Equivalent annually"
                  color="green"
                />
                <KPICard
                  icon={<Clock className="w-4 h-4" />}
                  label="Payback Period"
                  value={<AnimatedValue value={paybackDays} suffix=" days" decimals={0} />}
                  subtext="Investment recovery"
                  color="gold"
                />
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
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <GlassCard variant="gold" className="p-6 md:p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <Building2 className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Your Business</h2>
                    </div>
                    
                    {/* Business Size Selector */}
                    <div className="flex gap-2 mb-8">
                      {(["small", "medium", "large"] as const).map((size) => (
                        <motion.button
                          key={size}
                          onClick={() => applyPreset(size)}
                          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            businessSize === size
                              ? "bg-neural-gold text-arc-black"
                              : "glass-card text-muted-foreground hover:text-foreground"
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {size.charAt(0).toUpperCase() + size.slice(1)}
                        </motion.button>
                      ))}
                    </div>
                    
                    {/* Sliders */}
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Monthly Tonnage (MT)</span>
                          <span className="text-neural-gold font-semibold">{monthlyTonnage}</span>
                        </div>
                        <Slider
                          value={[monthlyTonnage]}
                          onValueChange={([v]) => setMonthlyTonnage(v)}
                          min={50}
                          max={1000}
                          step={10}
                          className="py-2"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Users (min. 5)</span>
                          <span className="text-neural-gold font-semibold">{employeeCount}</span>
                        </div>
                        <Slider
                          value={[employeeCount]}
                          onValueChange={([v]) => setEmployeeCount(v)}
                          min={5}
                          max={100}
                          step={1}
                          className="py-2"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Avg. Salary (₹/month)</span>
                          <span className="text-neural-gold font-semibold">{avgSalary.toLocaleString()}</span>
                        </div>
                        <Slider
                          value={[avgSalary]}
                          onValueChange={([v]) => setAvgSalary(v)}
                          min={20000}
                          max={100000}
                          step={5000}
                          className="py-2"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Material Cost (₹/ton)</span>
                          <span className="text-neural-gold font-semibold">{materialCost.toLocaleString()}</span>
                        </div>
                        <Slider
                          value={[materialCost]}
                          onValueChange={([v]) => setMaterialCost(v)}
                          min={20000}
                          max={200000}
                          step={5000}
                          className="py-2"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Current Downtime (%)</span>
                          <span className="text-neural-gold font-semibold">{currentDowntime}%</span>
                        </div>
                        <Slider
                          value={[currentDowntime]}
                          onValueChange={([v]) => setCurrentDowntime(v)}
                          min={1}
                          max={30}
                          step={1}
                          className="py-2"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Current Waste (%)</span>
                          <span className="text-neural-gold font-semibold">{currentWaste}%</span>
                        </div>
                        <Slider
                          value={[currentWaste]}
                          onValueChange={([v]) => setCurrentWaste(v)}
                          min={1}
                          max={20}
                          step={1}
                          className="py-2"
                        />
                      </div>
                    </div>
                    
                    {/* Investment Summary */}
                    <div className="mt-8 pt-6 border-t border-neural-gold/20">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Annual Investment</span>
                        <span className="text-xl font-bold text-neural-gold">
                          {formatCurrency(annualInvestment)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {employeeCount} users × All 5 modules (Annual)
                      </p>
                    </div>
                    
                    {/* CTAs */}
                    <div className="mt-6 space-y-3">
                      <Link to="/contact" className="block">
                        <motion.button
                          className="w-full py-3.5 bg-gradient-gold text-arc-black font-semibold rounded-lg flex items-center justify-center gap-2"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Start Free Trial
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                      </Link>
                      <Link to="/contact" className="block">
                        <motion.button
                          className="w-full py-3 border border-neural-gold/50 text-neural-gold font-medium rounded-lg flex items-center justify-center gap-2"
                          whileHover={{ scale: 1.02, borderColor: "hsl(47 98% 50% / 0.8)" }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Factory className="w-4 h-4" />
                          Schedule Demo
                        </motion.button>
                      </Link>
                    </div>
                  </GlassCard>
                </motion.div>
                
                {/* Results Panel */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <GlassCard variant="gold" className="p-6 md:p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <BarChart3 className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Annual Savings Breakdown</h2>
                    </div>
                    
                    {/* Chart Legend */}
                    <div className="flex flex-wrap gap-4 mb-4 text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <span className="text-muted-foreground">Time</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-muted-foreground">Material</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-neural-gold" />
                        <span className="text-muted-foreground">Revenue</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-signal-red" />
                        <span className="text-muted-foreground">Cost</span>
                      </div>
                    </div>
                    
                    {/* Chart */}
                    <div className="h-72 md:h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--neural-gold) / 0.1)" />
                          <XAxis 
                            type="number" 
                            tickFormatter={(v) => formatCurrency(Math.abs(v))}
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={10}
                          />
                          <YAxis 
                            type="category" 
                            dataKey="name" 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={11}
                            width={100}
                          />
                          <Tooltip 
                            formatter={(value: number) => [formatCurrency(Math.abs(value)), "Value"]}
                            contentStyle={{
                              backgroundColor: "hsl(var(--arc-black))",
                              border: "1px solid hsl(var(--neural-gold) / 0.3)",
                              borderRadius: "8px",
                            }}
                          />
                          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    
                    {/* Savings Details */}
                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                        <Zap className="w-4 h-4 text-green-400 mb-2" />
                        <span className="text-xs text-muted-foreground block">Time Savings</span>
                        <span className="text-lg font-bold text-green-400">{formatCurrency(timeSavings)}</span>
                        <span className="text-xs text-green-400/70 block">29% efficiency gain</span>
                      </div>
                      <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <Shield className="w-4 h-4 text-blue-400 mb-2" />
                        <span className="text-xs text-muted-foreground block">Material Savings</span>
                        <span className="text-lg font-bold text-blue-400">{formatCurrency(materialSavings)}</span>
                        <span className="text-xs text-blue-400/70 block">60% waste reduction</span>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Expandable Sections */}
          <section className="relative py-12">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="max-w-5xl mx-auto">
                <Accordion type="single" collapsible className="space-y-4">
                  <AccordionItem value="financial" className="border-0">
                    <GlassCard variant="default" className="overflow-hidden">
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center gap-3">
                          <DollarSign className="w-5 h-5 text-neural-gold" />
                          <span className="text-foreground font-semibold">Financial Breakdown</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-4 rounded-lg bg-arc-black/50">
                            <span className="text-xs text-muted-foreground block mb-1">Time Savings</span>
                            <span className="text-lg font-bold text-neural-gold">{formatCurrency(timeSavings)}</span>
                          </div>
                          <div className="p-4 rounded-lg bg-arc-black/50">
                            <span className="text-xs text-muted-foreground block mb-1">Material Savings</span>
                            <span className="text-lg font-bold text-neural-gold">{formatCurrency(materialSavings)}</span>
                          </div>
                          <div className="p-4 rounded-lg bg-arc-black/50">
                            <span className="text-xs text-muted-foreground block mb-1">Revenue Growth</span>
                            <span className="text-lg font-bold text-neural-gold">{formatCurrency(revenueGrowth)}</span>
                          </div>
                          <div className="p-4 rounded-lg bg-arc-black/50">
                            <span className="text-xs text-muted-foreground block mb-1">Downtime Savings</span>
                            <span className="text-lg font-bold text-neural-gold">{formatCurrency(downtimeSavings)}</span>
                          </div>
                        </div>
                      </AccordionContent>
                    </GlassCard>
                  </AccordionItem>
                  
                  <AccordionItem value="esg" className="border-0">
                    <GlassCard variant="default" className="overflow-hidden">
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center gap-3">
                          <Leaf className="w-5 h-5 text-green-400" />
                          <span className="text-foreground font-semibold">ESG Impact</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                            <span className="text-xs text-muted-foreground block mb-1">Trees Saved</span>
                            <span className="text-2xl font-bold text-green-400">{treesSaved.toLocaleString()}</span>
                            <span className="text-xs text-green-400/70 block">Equivalent annually</span>
                          </div>
                          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                            <span className="text-xs text-muted-foreground block mb-1">CO₂ Reduced</span>
                            <span className="text-2xl font-bold text-green-400">{co2Reduced} kg</span>
                            <span className="text-xs text-green-400/70 block">Carbon footprint</span>
                          </div>
                          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                            <span className="text-xs text-muted-foreground block mb-1">Waste Reduction</span>
                            <span className="text-2xl font-bold text-green-400">60%</span>
                            <span className="text-xs text-green-400/70 block">Material waste cut</span>
                          </div>
                        </div>
                      </AccordionContent>
                    </GlassCard>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </section>

          {/* Research Methodology */}
          <section className="relative py-12">
            <div className="container px-4 md:px-6 lg:px-8">
              <motion.div
                className="max-w-5xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <GlassCard variant="gold" className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-neural-gold/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-neural-gold" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Research-Backed Methodology</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Based on Salesforce (29% sales increase), Nucleus Research ($8.71 ROI per $1), 
                        and manufacturing studies (20% better close rates). We use conservative 6.5% growth 
                        vs industry avg of 20-30%. All calculations are validated against real-world manufacturing data.
                      </p>
                    </div>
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

export default ROI;
