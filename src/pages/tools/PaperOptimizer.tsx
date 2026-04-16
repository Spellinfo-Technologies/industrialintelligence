import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Boxes,
  TrendingDown,
  Award,
  Check,
  AlertTriangle,
  Crown,
  Zap,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import HUDOverlay from "@/components/animations/HUDOverlay";
import ScannerLine from "@/components/animations/ScannerLine";
import CinematicLight from "@/components/animations/CinematicLight";
import GoldHalo from "@/components/animations/GoldHalo";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Paper grades with ECT values and costs
const paperGrades = {
  outer: [
    { name: "125 GSM Kraft", gsm: 125, ect: 2.8, cost: 42 },
    { name: "150 GSM Kraft", gsm: 150, ect: 3.4, cost: 48 },
    { name: "180 GSM Kraft", gsm: 180, ect: 4.2, cost: 55 },
    { name: "200 GSM Kraft", gsm: 200, ect: 4.8, cost: 62 },
    { name: "150 GSM Duplex", gsm: 150, ect: 2.9, cost: 38 },
    { name: "180 GSM Duplex", gsm: 180, ect: 3.6, cost: 44 },
    { name: "200 GSM Duplex", gsm: 200, ect: 4.1, cost: 52 },
  ],
  fluting: [
    { name: "100 GSM Fluting", gsm: 100, ect: 2.0, cost: 32, factor: 1.45 },
    { name: "120 GSM Fluting", gsm: 120, ect: 2.5, cost: 36, factor: 1.45 },
    { name: "150 GSM Fluting", gsm: 150, ect: 3.2, cost: 42, factor: 1.45 },
    { name: "180 GSM Fluting", gsm: 180, ect: 4.0, cost: 48, factor: 1.45 },
  ],
  inner: [
    { name: "100 GSM Test", gsm: 100, ect: 2.2, cost: 30 },
    { name: "120 GSM Test", gsm: 120, ect: 2.7, cost: 34 },
    { name: "150 GSM Test", gsm: 150, ect: 3.3, cost: 40 },
    { name: "180 GSM Test", gsm: 180, ect: 4.0, cost: 47 },
    { name: "150 GSM Kraft", gsm: 150, ect: 3.4, cost: 48 },
  ],
};

const fluteTypes = [
  { type: "A", thickness: 4.8, takeUp: 1.55, name: "A-Flute (4.8mm)" },
  { type: "B", thickness: 3.0, takeUp: 1.35, name: "B-Flute (3.0mm)" },
  { type: "C", thickness: 4.0, takeUp: 1.45, name: "C-Flute (4.0mm)" },
  { type: "E", thickness: 1.5, takeUp: 1.27, name: "E-Flute (1.5mm)" },
  { type: "F", thickness: 0.8, takeUp: 1.22, name: "F-Flute (0.8mm)" },
];

interface PaperCombination {
  outer: typeof paperGrades.outer[0];
  fluting: typeof paperGrades.fluting[0];
  inner: typeof paperGrades.inner[0];
  flute: typeof fluteTypes[0];
  plyCount: number;
  totalECT: number;
  estimatedBCT: number;
  totalCost: number;
  score: number;
  savings: number;
}

const AnimatedValue = ({ value, suffix = "", prefix = "" }: { value: number; suffix?: string; prefix?: string }) => {
  const [display, setDisplay] = useState(0);
  
  React.useEffect(() => {
    const duration = 800;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(current);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return (
    <span className="font-mono">
      {prefix}{display.toFixed(value % 1 !== 0 ? 1 : 0)}{suffix}
    </span>
  );
};

const PaperOptimizer = () => {
  // Input states
  const [targetBCT, setTargetBCT] = useState<number>(300);
  const [boxLength, setBoxLength] = useState<number>(400);
  const [boxWidth, setBoxWidth] = useState<number>(300);
  const [boxHeight, setBoxHeight] = useState<number>(250);
  const [plyCount, setPlyCount] = useState<string>("3");
  const [selectedFlute, setSelectedFlute] = useState<string>("B");
  const [quantity, setQuantity] = useState<number>(1000);
  
  // Calculate all possible combinations and rank them
  const recommendations = useMemo(() => {
    const flute = fluteTypes.find(f => f.type === selectedFlute) || fluteTypes[1];
    const perimeter = 2 * (boxLength + boxWidth);
    const plyNum = parseInt(plyCount);
    
    // McKee formula: BCT = 5.87 × ECT × √(P × h)
    // Where P = perimeter, h = board thickness
    const mcKeeConstant = 5.87;
    
    const combinations: PaperCombination[] = [];
    
    for (const outer of paperGrades.outer) {
      for (const fluting of paperGrades.fluting) {
        for (const inner of paperGrades.inner) {
          // Calculate combined ECT based on ply
          let totalECT = outer.ect + inner.ect;
          let totalCost = outer.cost + inner.cost;
          
          if (plyNum >= 3) {
            totalECT += fluting.ect * flute.takeUp;
            totalCost += fluting.cost * flute.takeUp;
          }
          if (plyNum >= 5) {
            totalECT += fluting.ect * flute.takeUp + 2;
            totalCost += fluting.cost * flute.takeUp + 35;
          }
          if (plyNum >= 7) {
            totalECT += fluting.ect * flute.takeUp + 2.5;
            totalCost += fluting.cost * flute.takeUp + 40;
          }
          
          // Calculate board thickness
          const boardThickness = flute.thickness * (plyNum === 3 ? 1 : plyNum === 5 ? 2 : 3);
          
          // McKee BCT calculation
          const estimatedBCT = mcKeeConstant * totalECT * Math.sqrt(perimeter * boardThickness);
          
          // Calculate cost per box (simplified)
          const boxArea = 2 * (boxLength * boxWidth + boxWidth * boxHeight + boxHeight * boxLength) / 10000; // m²
          const costPerBox = (totalCost * boxArea) / 1000;
          
          // Only include if meets target BCT
          if (estimatedBCT >= targetBCT * 0.95) {
            // Calculate score (higher is better) - balance of BCT margin and cost
            const bctMargin = (estimatedBCT - targetBCT) / targetBCT;
            const score = (100 - (bctMargin * 50)) - (costPerBox * 10);
            
            combinations.push({
              outer,
              fluting,
              inner,
              flute,
              plyCount: plyNum,
              totalECT,
              estimatedBCT,
              totalCost: costPerBox * quantity,
              score,
              savings: 0,
            });
          }
        }
      }
    }
    
    // Sort by score and take top recommendations
    combinations.sort((a, b) => b.score - a.score);
    
    // Calculate savings relative to most expensive option
    const maxCost = Math.max(...combinations.map(c => c.totalCost));
    combinations.forEach(c => {
      c.savings = maxCost - c.totalCost;
    });
    
    return combinations.slice(0, 6);
  }, [targetBCT, boxLength, boxWidth, boxHeight, plyCount, selectedFlute, quantity]);
  
  return (
    <>
      <Helmet>
        <title>Paper Optimization Engine — AI-Powered Corrugated Paper Selection</title>
        <meta 
          name="description" 
          content="AI-powered optimal paper combinations for corrugated boxes based on BCT requirements and volume. Find the perfect balance of strength and cost." 
        />
      </Helmet>

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />
        
        <main className="pt-24 md:pt-28 pb-20">
          {/* Header */}
          <section className="relative py-12 md:py-16 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-arc-black via-carbon-dark to-arc-black" />
            <HUDOverlay variant="circles" className="opacity-30" />
            <ScannerLine />
            <CinematicLight variant="gold-radial" intensity="low" className="inset-0" />
            
            <div className="container relative z-10 px-4 md:px-6 lg:px-8">
              <Link 
                to="/tools" 
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-neural-gold transition-colors mb-6"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm">Back to Tools</span>
              </Link>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-neural-gold/20 to-crown-gold/10 flex items-center justify-center border border-neural-gold/30">
                  <Sparkles className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Corrugation</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">Paper Optimization Engine</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                AI-powered optimal paper combinations for corrugated boxes based on BCT requirements, 
                box dimensions, and production volume. Find the perfect balance of strength and cost.
              </p>
            </div>
          </section>

          {/* Calculator Section */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Input Panel */}
                <GlassCard variant="gold" className="p-6 relative">
                  <GoldHalo size="sm" className="top-0 right-0" />
                  <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                    <Boxes className="w-5 h-5 text-neural-gold" />
                    Box Specifications
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Target BCT */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 block">
                        Target BCT (kg)
                      </Label>
                      <Input
                        type="number"
                        value={targetBCT}
                        onChange={(e) => setTargetBCT(Number(e.target.value))}
                        className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Minimum box compression strength required</p>
                    </div>
                    
                    {/* Box Dimensions */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Length (mm)</Label>
                        <Input
                          type="number"
                          value={boxLength}
                          onChange={(e) => setBoxLength(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Width (mm)</Label>
                        <Input
                          type="number"
                          value={boxWidth}
                          onChange={(e) => setBoxWidth(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Height (mm)</Label>
                        <Input
                          type="number"
                          value={boxHeight}
                          onChange={(e) => setBoxHeight(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                    </div>
                    
                    {/* Ply Count & Flute */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Ply Count</Label>
                        <Select value={plyCount} onValueChange={setPlyCount}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3">3-Ply</SelectItem>
                            <SelectItem value="5">5-Ply</SelectItem>
                            <SelectItem value="7">7-Ply</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Flute Type</Label>
                        <Select value={selectedFlute} onValueChange={setSelectedFlute}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {fluteTypes.map(f => (
                              <SelectItem key={f.type} value={f.type}>{f.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {/* Quantity */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 block">Production Quantity</Label>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                      />
                    </div>
                  </div>
                </GlassCard>

                {/* AI Summary Panel */}
                <GlassCard variant="gold" className="p-6 relative">
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neural-gold/20 text-neural-gold border border-neural-gold/30">
                      AI Analysis
                    </span>
                  </div>
                  
                  <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-neural-gold" />
                    Optimization Summary
                  </h2>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Combinations Analyzed</span>
                      <span className="text-2xl font-bold text-neural-gold">
                        <AnimatedValue value={paperGrades.outer.length * paperGrades.fluting.length * paperGrades.inner.length} />
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Meeting Target</span>
                      <span className="text-2xl font-bold text-green-400">
                        <AnimatedValue value={recommendations.length} />
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Max Savings</span>
                      <span className="text-2xl font-bold text-crown-gold">
                        ₹<AnimatedValue value={recommendations[0]?.savings || 0} />
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Best BCT</span>
                      <span className="text-2xl font-bold text-foreground">
                        <AnimatedValue value={Math.max(...recommendations.map(r => r.estimatedBCT))} suffix=" kg" />
                      </span>
                    </div>
                  </div>
                  
                  {recommendations.length > 0 && recommendations[0] && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-neural-gold/10 to-crown-gold/5 border border-neural-gold/30"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Crown className="w-5 h-5 text-crown-gold" />
                        <span className="font-bold text-crown-gold">Top Recommendation</span>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p><span className="text-foreground">Outer:</span> {recommendations[0].outer.name}</p>
                        <p><span className="text-foreground">Fluting:</span> {recommendations[0].fluting.name}</p>
                        <p><span className="text-foreground">Inner:</span> {recommendations[0].inner.name}</p>
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-neural-gold/10">
                          <span className="text-neural-gold font-medium">
                            BCT: {recommendations[0].estimatedBCT.toFixed(0)} kg
                          </span>
                          <span className="text-green-400 font-medium">
                            Cost: ₹{recommendations[0].totalCost.toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </GlassCard>
              </div>

              {/* Recommendations Grid */}
              <div className="mt-8">
                <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <Award className="w-5 h-5 text-neural-gold" />
                  Ranked Paper Combinations
                </h3>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recommendations.map((rec, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <GlassCard 
                        variant={index === 0 ? "gold" : "default"} 
                        className={`p-5 relative ${index === 0 ? 'ring-2 ring-crown-gold/50' : ''}`}
                      >
                        {index === 0 && (
                          <div className="absolute -top-3 left-4">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-crown-gold text-arc-black">
                              BEST VALUE
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-2xl font-bold text-neural-gold">#{index + 1}</span>
                          <span className={`text-sm font-medium ${
                            rec.estimatedBCT >= targetBCT ? 'text-green-400' : 'text-yellow-400'
                          }`}>
                            {rec.estimatedBCT >= targetBCT ? (
                              <span className="flex items-center gap-1"><Check className="w-4 h-4" /> Meets Target</span>
                            ) : (
                              <span className="flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Near Target</span>
                            )}
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Outer</span>
                            <span className="text-foreground font-medium">{rec.outer.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fluting</span>
                            <span className="text-foreground font-medium">{rec.fluting.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Inner</span>
                            <span className="text-foreground font-medium">{rec.inner.name}</span>
                          </div>
                        </div>
                        
                        <div className="pt-4 border-t border-neural-gold/10 grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-xs text-muted-foreground block">Est. BCT</span>
                            <span className="text-lg font-bold text-neural-gold">{rec.estimatedBCT.toFixed(0)} kg</span>
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground block">Total Cost</span>
                            <span className="text-lg font-bold text-foreground">₹{rec.totalCost.toFixed(0)}</span>
                          </div>
                        </div>
                        
                        {rec.savings > 0 && (
                          <div className="mt-3 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                            <span className="text-xs text-green-400 flex items-center gap-1">
                              <TrendingDown className="w-3 h-3" />
                              Save ₹{rec.savings.toFixed(0)} vs highest cost option
                            </span>
                          </div>
                        )}
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PaperOptimizer;
