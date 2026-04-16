import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Target,
  Package,
  Zap,
  TrendingDown,
  Award,
  AlertTriangle,
  Crown,
  Check,
  Info,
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
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Film material properties
const filmMaterials = {
  LDPE: {
    name: "LDPE (Low Density PE)",
    density: 0.92,
    tensileStrength: 10, // MPa
    sealTemp: 120,
    dartImpact: 150, // g/micron
    clarity: "Good",
    costPerKg: 95,
    description: "Most common, flexible, good seal strength",
  },
  HDPE: {
    name: "HDPE (High Density PE)",
    density: 0.95,
    tensileStrength: 25,
    sealTemp: 140,
    dartImpact: 100,
    clarity: "Hazy",
    costPerKg: 88,
    description: "Stiffer, better moisture barrier, crinkly feel",
  },
  LLDPE: {
    name: "LLDPE (Linear Low Density PE)",
    density: 0.92,
    tensileStrength: 15,
    sealTemp: 115,
    dartImpact: 200,
    clarity: "Good",
    costPerKg: 92,
    description: "Enhanced puncture & tear resistance",
  },
  PP: {
    name: "PP (Polypropylene)",
    density: 0.90,
    tensileStrength: 35,
    sealTemp: 150,
    dartImpact: 80,
    clarity: "Excellent",
    costPerKg: 98,
    description: "Best clarity, higher stiffness, heat resistant",
  },
  CPP: {
    name: "CPP (Cast Polypropylene)",
    density: 0.90,
    tensileStrength: 30,
    sealTemp: 145,
    dartImpact: 90,
    clarity: "Excellent",
    costPerKg: 105,
    description: "Good clarity & seal strength, food grade",
  },
};

type MaterialKey = keyof typeof filmMaterials;

interface FilmRecommendation {
  material: MaterialKey;
  gauge: number;
  sealStrength: number;
  dartDrop: number;
  costPerBag: number;
  score: number;
  warnings: string[];
}

const FilmOptimizer = () => {
  // Product requirements
  const [productWeight, setProductWeight] = useState<number>(500); // grams
  const [bagLength, setBagLength] = useState<number>(300); // mm
  const [bagWidth, setBagWidth] = useState<number>(200); // mm
  const [sharpEdges, setSharpEdges] = useState<string>("none");
  const [dropHeight, setDropHeight] = useState<number>(1.0); // meters
  const [quantity, setQuantity] = useState<number>(10000);
  const [priorityCost, setPriorityCost] = useState<number[]>([50]);
  const [requireClarity, setRequireClarity] = useState<string>("no");
  
  // Calculate recommendations for each material
  const recommendations = useMemo(() => {
    const results: FilmRecommendation[] = [];
    const bagArea = (bagLength * bagWidth * 2) / 1000000; // m²
    
    Object.entries(filmMaterials).forEach(([key, material]) => {
      const matKey = key as MaterialKey;
      const warnings: string[] = [];
      
      // Base gauge calculation (microns)
      // Based on product weight and sharp edges
      let baseGauge = 25; // minimum
      
      // Weight factor: +5 microns per 250g
      baseGauge += Math.ceil(productWeight / 250) * 5;
      
      // Sharp edges factor
      if (sharpEdges === "mild") baseGauge += 10;
      if (sharpEdges === "severe") baseGauge += 25;
      
      // Drop height factor: +5 microns per 0.5m above 0.5m
      if (dropHeight > 0.5) {
        baseGauge += Math.ceil((dropHeight - 0.5) / 0.5) * 5;
      }
      
      // Adjust for material properties
      // Higher dart impact = can use thinner film
      const dartFactor = 150 / material.dartImpact;
      let optimizedGauge = Math.ceil(baseGauge * dartFactor);
      
      // Minimum gauge constraints
      optimizedGauge = Math.max(20, Math.min(150, optimizedGauge));
      
      // Round to standard gauges
      const standardGauges = [20, 25, 30, 37.5, 40, 50, 60, 75, 100, 125, 150];
      optimizedGauge = standardGauges.reduce((prev, curr) => 
        Math.abs(curr - optimizedGauge) < Math.abs(prev - optimizedGauge) ? curr : prev
      );
      
      // Calculate seal strength (N/15mm)
      // Higher gauge and seal temp = better seal
      const sealStrength = (optimizedGauge * material.tensileStrength * 0.1) / 
        (material.sealTemp / 100);
      
      // Calculate dart drop impact (grams)
      const dartDrop = material.dartImpact * (optimizedGauge / 25);
      
      // Required dart drop based on product weight and drop height
      const requiredDartDrop = productWeight * dropHeight * 0.5;
      
      if (dartDrop < requiredDartDrop) {
        warnings.push(`Dart drop (${dartDrop.toFixed(0)}g) may be insufficient for ${productWeight}g product`);
      }
      
      // Cost calculation
      const filmWeight = bagArea * (optimizedGauge / 1000) * material.density; // kg per bag
      const costPerBag = filmWeight * material.costPerKg;
      
      // Clarity warning
      if (requireClarity === "yes" && material.clarity !== "Excellent") {
        warnings.push("May not meet clarity requirements");
      }
      
      // Calculate score (0-100)
      // Higher is better - balances cost and performance
      const costWeight = priorityCost[0] / 100;
      const performanceWeight = 1 - costWeight;
      
      const maxCost = 5; // ₹ per bag baseline
      const costScore = Math.max(0, 100 - (costPerBag / maxCost * 100));
      
      const performanceScore = 
        (dartDrop / requiredDartDrop * 40) + 
        (sealStrength / 10 * 30) +
        (material.clarity === "Excellent" ? 30 : material.clarity === "Good" ? 20 : 10);
      
      const finalScore = costScore * costWeight + Math.min(100, performanceScore) * performanceWeight;
      
      results.push({
        material: matKey,
        gauge: optimizedGauge,
        sealStrength,
        dartDrop,
        costPerBag,
        score: finalScore,
        warnings,
      });
    });
    
    // Sort by score
    results.sort((a, b) => b.score - a.score);
    
    return results;
  }, [productWeight, bagLength, bagWidth, sharpEdges, dropHeight, quantity, priorityCost, requireClarity]);
  
  const topRec = recommendations[0];
  const totalCost = topRec ? topRec.costPerBag * quantity : 0;
  
  return (
    <>
      <Helmet>
        <title>Film Gauge Optimizer — AI-Powered Polybag Film Selection</title>
        <meta 
          name="description" 
          content="Optimize polybag film thickness for the perfect strength-to-cost ratio. AI-powered material science algorithms for LDPE, HDPE, PP film selection." 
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
                  <Target className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Polybag</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">Film Gauge Optimizer</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                AI-powered film thickness optimization based on product weight, handling requirements, 
                and drop testing standards. Find the perfect balance of protection and cost.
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
                    <Package className="w-5 h-5 text-neural-gold" />
                    Product Requirements
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Product Weight */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                        Product Weight (grams)
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger><Info className="w-3 h-3" /></TooltipTrigger>
                            <TooltipContent>Total weight of product being packed</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </Label>
                      <Input
                        type="number"
                        value={productWeight}
                        onChange={(e) => setProductWeight(Number(e.target.value))}
                        className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                      />
                    </div>
                    
                    {/* Bag Dimensions */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Bag Length (mm)</Label>
                        <Input
                          type="number"
                          value={bagLength}
                          onChange={(e) => setBagLength(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Bag Width (mm)</Label>
                        <Input
                          type="number"
                          value={bagWidth}
                          onChange={(e) => setBagWidth(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                    </div>
                    
                    {/* Sharp Edges & Drop Height */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Sharp Edges</Label>
                        <Select value={sharpEdges} onValueChange={setSharpEdges}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="mild">Mild (rounded corners)</SelectItem>
                            <SelectItem value="severe">Severe (pointed/sharp)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Drop Height (m)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={dropHeight}
                          onChange={(e) => setDropHeight(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                        />
                      </div>
                    </div>
                    
                    {/* Clarity Requirement */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 block">Require High Clarity?</Label>
                      <Select value={requireClarity} onValueChange={setRequireClarity}>
                        <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no">No (standard clarity OK)</SelectItem>
                          <SelectItem value="yes">Yes (product visibility critical)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Priority Slider */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-3 block">
                        Optimization Priority
                      </Label>
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>Performance</span>
                        <span>Cost</span>
                      </div>
                      <Slider
                        value={priorityCost}
                        onValueChange={setPriorityCost}
                        max={100}
                        step={10}
                        className="[&_[role=slider]]:bg-neural-gold"
                      />
                    </div>
                    
                    {/* Quantity */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 block">Order Quantity</Label>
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
                      AI Optimized
                    </span>
                  </div>
                  
                  <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-neural-gold" />
                    Optimization Results
                  </h2>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Best Material</span>
                      <span className="text-xl font-bold text-neural-gold">{topRec?.material}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Optimal Gauge</span>
                      <span className="text-xl font-bold text-foreground">{topRec?.gauge} μm</span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Cost/Bag</span>
                      <span className="text-xl font-bold text-green-400">₹{topRec?.costPerBag.toFixed(2)}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs text-muted-foreground block mb-1">Total Cost</span>
                      <span className="text-xl font-bold text-crown-gold">₹{totalCost.toFixed(0)}</span>
                    </div>
                  </div>
                  
                  {topRec && (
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
                        <p><span className="text-foreground">{filmMaterials[topRec.material].name}</span></p>
                        <p className="text-xs">{filmMaterials[topRec.material].description}</p>
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-neural-gold/10">
                          <span className="text-neural-gold font-medium">
                            Seal: {topRec.sealStrength.toFixed(1)} N/15mm
                          </span>
                          <span className="text-green-400 font-medium">
                            Dart: {topRec.dartDrop.toFixed(0)}g
                          </span>
                        </div>
                        {topRec.warnings.length > 0 && (
                          <div className="mt-3 space-y-1">
                            {topRec.warnings.map((w, i) => (
                              <div key={i} className="flex items-center gap-2 text-yellow-400 text-xs">
                                <AlertTriangle className="w-3 h-3" />
                                {w}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </GlassCard>
              </div>

              {/* All Recommendations */}
              <div className="mt-8">
                <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <Award className="w-5 h-5 text-neural-gold" />
                  All Film Options Ranked
                </h3>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recommendations.map((rec, index) => (
                    <motion.div
                      key={rec.material}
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
                              RECOMMENDED
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-2xl font-bold text-neural-gold">#{index + 1}</span>
                          <span className="text-sm font-medium text-muted-foreground">
                            Score: {rec.score.toFixed(0)}
                          </span>
                        </div>
                        
                        <h4 className="text-lg font-bold text-foreground mb-2">{rec.material}</h4>
                        <p className="text-xs text-muted-foreground mb-4">
                          {filmMaterials[rec.material].description}
                        </p>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Gauge</span>
                            <span className="text-foreground font-medium">{rec.gauge} μm</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Seal Strength</span>
                            <span className="text-foreground font-medium">{rec.sealStrength.toFixed(1)} N/15mm</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Dart Drop</span>
                            <span className="text-foreground font-medium">{rec.dartDrop.toFixed(0)}g</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Clarity</span>
                            <span className="text-foreground font-medium">{filmMaterials[rec.material].clarity}</span>
                          </div>
                        </div>
                        
                        <div className="pt-4 border-t border-neural-gold/10">
                          <div className="flex justify-between items-end">
                            <div>
                              <span className="text-xs text-muted-foreground block">Cost/Bag</span>
                              <span className="text-lg font-bold text-green-400">₹{rec.costPerBag.toFixed(2)}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-xs text-muted-foreground block">Total</span>
                              <span className="text-lg font-bold text-crown-gold">₹{(rec.costPerBag * quantity).toFixed(0)}</span>
                            </div>
                          </div>
                        </div>
                        
                        {rec.warnings.length > 0 && (
                          <div className="mt-3 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                            {rec.warnings.map((w, i) => (
                              <span key={i} className="text-xs text-yellow-400 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                {w}
                              </span>
                            ))}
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

export default FilmOptimizer;
