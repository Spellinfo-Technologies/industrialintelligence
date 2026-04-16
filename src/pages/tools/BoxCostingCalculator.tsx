import { Helmet } from "react-helmet-async";
import { motion, animate } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Calculator,
  ArrowLeft,
  Package,
  Layers,
  Users,
  Building2,
  TrendingUp,
  PieChart,
  IndianRupee,
  RotateCcw,
  Download,
  Printer,
} from "lucide-react";
import { PieChart as RechartsPC, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Animated number
const AnimatedNumber = ({ value, prefix = "₹", decimals = 2 }: { value: number; prefix?: string; decimals?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);
  
  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration: 0.8,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (v) => setDisplayValue(v),
    });
    prevValue.current = value;
    return () => controls.stop();
  }, [value]);

  return (
    <span className="tabular-nums">
      {prefix}{displayValue.toFixed(decimals)}
    </span>
  );
};

// Paper grades with costs
const paperGrades = {
  kraft_120: { name: "Kraft 120 GSM", cost: 42, gsm: 120 },
  kraft_150: { name: "Kraft 150 GSM", cost: 48, gsm: 150 },
  kraft_180: { name: "Kraft 180 GSM", cost: 54, gsm: 180 },
  testliner_140: { name: "Test Liner 140 GSM", cost: 38, gsm: 140 },
  testliner_180: { name: "Test Liner 180 GSM", cost: 44, gsm: 180 },
  fluting_100: { name: "Fluting 100 GSM", cost: 32, gsm: 100 },
  fluting_120: { name: "Fluting 120 GSM", cost: 36, gsm: 120 },
  fluting_150: { name: "Fluting 150 GSM", cost: 40, gsm: 150 },
  duplex_230: { name: "Duplex 230 GSM", cost: 52, gsm: 230 },
  duplex_300: { name: "Duplex 300 GSM", cost: 62, gsm: 300 },
};

const BoxCostingCalculator = () => {
  // Box dimensions (mm)
  const [length, setLength] = useState(400);
  const [width, setWidth] = useState(300);
  const [height, setHeight] = useState(250);
  
  // Paper selection
  const [outerLiner, setOuterLiner] = useState<keyof typeof paperGrades>("kraft_150");
  const [innerLiner, setInnerLiner] = useState<keyof typeof paperGrades>("testliner_140");
  const [fluting, setFluting] = useState<keyof typeof paperGrades>("fluting_120");
  const [plyCount, setPlyCount] = useState<3 | 5 | 7>(3);
  
  // Costs
  const [laborRatePerHour, setLaborRatePerHour] = useState(150);
  const [productionTimeMin, setProductionTimeMin] = useState(2);
  const [electricityCostPerUnit, setElectricityCostPerUnit] = useState(8);
  const [powerConsumption, setPowerConsumption] = useState(0.5);
  const [overheadPercent, setOverheadPercent] = useState(15);
  const [profitMargin, setProfitMargin] = useState(20);
  
  // Quantity
  const [quantity, setQuantity] = useState(1000);
  const [wastagePercent, setWastagePercent] = useState(5);

  // Calculate board area (in m²)
  // RSC box deckle formula: 2*(L+W)+40mm tolerance
  const deckle = 2 * (length + width) + 40;
  // RSC box sheet size formula
  const sheetLength = height + width + height + 20; // 20mm flap
  const sheetWidth = deckle;
  const boardArea = (sheetLength * sheetWidth) / 1000000; // m²
  
  // Calculate paper consumption based on ply count
  const getPaperLayers = () => {
    switch(plyCount) {
      case 3: return [{ type: 'outer', grade: outerLiner }, { type: 'flute', grade: fluting }, { type: 'inner', grade: innerLiner }];
      case 5: return [
        { type: 'outer', grade: outerLiner },
        { type: 'flute', grade: fluting },
        { type: 'middle', grade: innerLiner },
        { type: 'flute', grade: fluting },
        { type: 'inner', grade: innerLiner }
      ];
      case 7: return [
        { type: 'outer', grade: outerLiner },
        { type: 'flute', grade: fluting },
        { type: 'middle', grade: innerLiner },
        { type: 'flute', grade: fluting },
        { type: 'middle', grade: innerLiner },
        { type: 'flute', grade: fluting },
        { type: 'inner', grade: innerLiner }
      ];
    }
  };
  
  const layers = getPaperLayers();
  
  // Material cost calculation
  const calculateMaterialCost = () => {
    let totalCost = 0;
    
    layers.forEach(layer => {
      const paper = paperGrades[layer.grade];
      // Cost per m² = (GSM × Cost per kg) / 1000
      const costPerM2 = (paper.gsm * paper.cost) / 1000;
      // Fluting takes factor for take-up
      const takeUpFactor = layer.type === 'flute' ? 1.4 : 1.0;
      totalCost += costPerM2 * boardArea * takeUpFactor;
    });
    
    // Add wastage
    totalCost *= (1 + wastagePercent / 100);
    
    return totalCost;
  };
  
  const materialCostPerBox = calculateMaterialCost();
  
  // Labor cost
  const laborCostPerBox = (laborRatePerHour / 60) * productionTimeMin;
  
  // Electricity cost
  const electricityCostPerBox = powerConsumption * (productionTimeMin / 60) * electricityCostPerUnit;
  
  // Direct cost
  const directCost = materialCostPerBox + laborCostPerBox + electricityCostPerBox;
  
  // Overhead
  const overheadCost = directCost * (overheadPercent / 100);
  
  // Total manufacturing cost
  const manufacturingCost = directCost + overheadCost;
  
  // Profit
  const profit = manufacturingCost * (profitMargin / 100);
  
  // Selling price
  const sellingPrice = manufacturingCost + profit;
  
  // Bulk pricing
  const totalCost = sellingPrice * quantity;
  
  // Cost breakdown for pie chart
  const costBreakdown = [
    { name: "Materials", value: materialCostPerBox, color: "#FBCA03" },
    { name: "Labor", value: laborCostPerBox, color: "#22c55e" },
    { name: "Electricity", value: electricityCostPerBox, color: "#3b82f6" },
    { name: "Overhead", value: overheadCost, color: "#a855f7" },
    { name: "Profit", value: profit, color: "#ef4444" },
  ];

  const resetToDefaults = () => {
    setLength(400);
    setWidth(300);
    setHeight(250);
    setOuterLiner("kraft_150");
    setInnerLiner("testliner_140");
    setFluting("fluting_120");
    setPlyCount(3);
    setLaborRatePerHour(150);
    setProductionTimeMin(2);
    setElectricityCostPerUnit(8);
    setPowerConsumption(0.5);
    setOverheadPercent(15);
    setProfitMargin(20);
    setQuantity(1000);
    setWastagePercent(5);
  };

  return (
    <>
      <Helmet>
        <title>Box Costing Calculator — Complete Manufacturing Cost Analysis | Industrial Intelligence™</title>
        <meta 
          name="description" 
          content="Free box costing calculator for corrugated packaging. Calculate material, labor, overhead costs with profit margin. Complete manufacturing cost breakdown." 
        />
        <meta name="keywords" content="box costing calculator, corrugated box cost, packaging cost calculator, manufacturing cost, material cost, labor cost, profit margin" />
        <link rel="canonical" href="https://industrialintelligence.com/tools/box-costing" />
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
                  <Calculator className="w-4 h-4 text-neural-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    Complete Cost Analysis
                  </span>
                </motion.div>
                
                <motion.h1
                  className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Box Costing <span className="text-glow-gold">Matrix</span>
                </motion.h1>
                
                <motion.p
                  className="text-lg text-muted-foreground max-w-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Complete manufacturing cost calculator with materials, labor, overhead, 
                  and profit margin analysis for corrugated boxes.
                </motion.p>
              </div>
            </div>
          </section>

          {/* Calculator Section */}
          <section className="relative py-12 md:py-16">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                {/* Box Specs & Materials */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Box Dimensions */}
                  <GlassCard variant="gold" className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <Package className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Box Specifications</h2>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">L (mm)</Label>
                        <Input
                          type="number"
                          value={length}
                          onChange={(e) => setLength(Number(e.target.value))}
                          className="text-center text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">W (mm)</Label>
                        <Input
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          className="text-center text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">H (mm)</Label>
                        <Input
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          className="text-center text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mb-4">
                      {[3, 5, 7].map((ply) => (
                        <motion.button
                          key={ply}
                          onClick={() => setPlyCount(ply as 3 | 5 | 7)}
                          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                            plyCount === ply
                              ? "bg-neural-gold text-arc-black"
                              : "glass-card text-muted-foreground hover:text-foreground"
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {ply}-Ply
                        </motion.button>
                      ))}
                    </div>
                    
                    <div className="p-3 rounded-lg bg-arc-black/50 text-xs">
                      <div className="flex justify-between mb-1">
                        <span className="text-muted-foreground">Board Area:</span>
                        <span className="text-neural-gold font-semibold">{(boardArea * 10000).toFixed(0)} cm²</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Sheet Size:</span>
                        <span className="text-foreground">{sheetLength}×{sheetWidth} mm</span>
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Paper Selection */}
                  <GlassCard variant="gold" className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <Layers className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Paper Selection</h2>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Outer Liner</Label>
                        <Select value={outerLiner} onValueChange={(v: keyof typeof paperGrades) => setOuterLiner(v)}>
                          <SelectTrigger className="text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(paperGrades).filter(([k]) => !k.includes('fluting')).map(([key, value]) => (
                              <SelectItem key={key} value={key} className="text-sm">
                                {value.name} - ₹{value.cost}/kg
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Fluting Medium</Label>
                        <Select value={fluting} onValueChange={(v: keyof typeof paperGrades) => setFluting(v)}>
                          <SelectTrigger className="text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(paperGrades).filter(([k]) => k.includes('fluting')).map(([key, value]) => (
                              <SelectItem key={key} value={key} className="text-sm">
                                {value.name} - ₹{value.cost}/kg
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Inner Liner</Label>
                        <Select value={innerLiner} onValueChange={(v: keyof typeof paperGrades) => setInnerLiner(v)}>
                          <SelectTrigger className="text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(paperGrades).filter(([k]) => !k.includes('fluting')).map(([key, value]) => (
                              <SelectItem key={key} value={key} className="text-sm">
                                {value.name} - ₹{value.cost}/kg
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Wastage</Label>
                          <span className="text-neural-gold font-semibold">{wastagePercent}%</span>
                        </div>
                        <Slider
                          value={[wastagePercent]}
                          onValueChange={([v]) => setWastagePercent(v)}
                          min={1}
                          max={15}
                          step={0.5}
                        />
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
                
                {/* Labor & Overhead */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Labor Costs */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-neural-gold" />
                        <h2 className="text-lg font-semibold text-foreground">Labor & Power</h2>
                      </div>
                      <motion.button
                        onClick={resetToDefaults}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-neural-gold"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </motion.button>
                    </div>
                    
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Labor Rate (₹/hour)</Label>
                          <span className="text-neural-gold font-semibold">₹{laborRatePerHour}</span>
                        </div>
                        <Slider
                          value={[laborRatePerHour]}
                          onValueChange={([v]) => setLaborRatePerHour(v)}
                          min={50}
                          max={500}
                          step={10}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Production Time (min/box)</Label>
                          <span className="text-neural-gold font-semibold">{productionTimeMin} min</span>
                        </div>
                        <Slider
                          value={[productionTimeMin]}
                          onValueChange={([v]) => setProductionTimeMin(v)}
                          min={0.5}
                          max={10}
                          step={0.5}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Electricity (₹/unit)</Label>
                          <span className="text-neural-gold font-semibold">₹{electricityCostPerUnit}</span>
                        </div>
                        <Slider
                          value={[electricityCostPerUnit]}
                          onValueChange={([v]) => setElectricityCostPerUnit(v)}
                          min={4}
                          max={15}
                          step={0.5}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Power (kWh/box)</Label>
                          <span className="text-neural-gold font-semibold">{powerConsumption} kWh</span>
                        </div>
                        <Slider
                          value={[powerConsumption]}
                          onValueChange={([v]) => setPowerConsumption(v)}
                          min={0.1}
                          max={2}
                          step={0.1}
                        />
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Overhead & Profit */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <Building2 className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Overhead & Profit</h2>
                    </div>
                    
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Overhead (%)</Label>
                          <span className="text-neural-gold font-semibold">{overheadPercent}%</span>
                        </div>
                        <Slider
                          value={[overheadPercent]}
                          onValueChange={([v]) => setOverheadPercent(v)}
                          min={5}
                          max={40}
                          step={1}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Profit Margin (%)</Label>
                          <span className="text-neural-gold font-semibold">{profitMargin}%</span>
                        </div>
                        <Slider
                          value={[profitMargin]}
                          onValueChange={([v]) => setProfitMargin(v)}
                          min={5}
                          max={50}
                          step={1}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <Label className="text-muted-foreground">Order Quantity</Label>
                          <span className="text-neural-gold font-semibold">{quantity.toLocaleString()}</span>
                        </div>
                        <Slider
                          value={[quantity]}
                          onValueChange={([v]) => setQuantity(v)}
                          min={100}
                          max={100000}
                          step={100}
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
                  {/* Final Price */}
                  <GlassCard variant="gold" className="p-6 text-center">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                      Selling Price Per Box
                    </span>
                    
                    <motion.div
                      className="text-4xl md:text-5xl font-black text-gradient-gold mb-1"
                      key={sellingPrice}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", damping: 15 }}
                    >
                      <AnimatedNumber value={sellingPrice} />
                    </motion.div>
                    
                    <div className="mt-4 pt-4 border-t border-neural-gold/20">
                      <div className="flex justify-between items-center text-sm mb-2">
                        <span className="text-muted-foreground">Order Total ({quantity.toLocaleString()} pcs)</span>
                        <span className="text-lg font-bold text-foreground">
                          <AnimatedNumber value={totalCost} />
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Total Profit</span>
                        <span className="text-green-400 font-semibold">
                          <AnimatedNumber value={profit * quantity} />
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Cost Breakdown Pie */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <PieChart className="w-5 h-5 text-neural-gold" />
                      <h3 className="text-lg font-semibold text-foreground">Cost Breakdown</h3>
                    </div>
                    
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPC>
                          <Pie
                            data={costBreakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={70}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {costBreakdown.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [`₹${value.toFixed(2)}`, ""]}
                            contentStyle={{
                              backgroundColor: "hsl(var(--arc-black))",
                              border: "1px solid hsl(var(--neural-gold) / 0.3)",
                              borderRadius: "8px",
                            }}
                          />
                        </RechartsPC>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {costBreakdown.map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{item.name}</span>
                          <span className="ml-auto text-foreground font-semibold">₹{item.value.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                  
                  {/* Detailed Breakdown */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-5 h-5 text-neural-gold" />
                      <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Detailed Cost</h3>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between p-2 rounded bg-arc-black/50">
                        <span className="text-muted-foreground">Material Cost</span>
                        <span className="text-foreground font-semibold">₹{materialCostPerBox.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-arc-black/50">
                        <span className="text-muted-foreground">Labor Cost</span>
                        <span className="text-foreground font-semibold">₹{laborCostPerBox.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-arc-black/50">
                        <span className="text-muted-foreground">Electricity</span>
                        <span className="text-foreground font-semibold">₹{electricityCostPerBox.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-arc-black/30 border-t border-neural-gold/10">
                        <span className="text-muted-foreground">Direct Cost</span>
                        <span className="text-neural-gold font-semibold">₹{directCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-arc-black/50">
                        <span className="text-muted-foreground">Overhead ({overheadPercent}%)</span>
                        <span className="text-foreground font-semibold">₹{overheadCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-arc-black/30 border-t border-neural-gold/10">
                        <span className="text-muted-foreground">Manufacturing Cost</span>
                        <span className="text-neural-gold font-semibold">₹{manufacturingCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded bg-green-500/10">
                        <span className="text-muted-foreground">Profit ({profitMargin}%)</span>
                        <span className="text-green-400 font-semibold">₹{profit.toFixed(2)}</span>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BoxCostingCalculator;
