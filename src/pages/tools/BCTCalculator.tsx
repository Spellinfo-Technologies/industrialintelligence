import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  ArrowLeft,
  Info,
  Ruler,
  Weight,
  Layers,
  Thermometer,
  Droplets,
  Package,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Flute types with ECT multipliers
const fluteTypes = {
  A: { name: "A Flute", thickness: 4.8, multiplier: 5.87 },
  B: { name: "B Flute", thickness: 3.0, multiplier: 5.90 },
  C: { name: "C Flute", thickness: 4.0, multiplier: 5.70 },
  E: { name: "E Flute", thickness: 1.6, multiplier: 5.30 },
  F: { name: "F Flute", thickness: 0.8, multiplier: 4.80 },
  BC: { name: "BC Double Wall", thickness: 7.0, multiplier: 6.20 },
  EB: { name: "EB Double Wall", thickness: 4.6, multiplier: 5.95 },
};

// Safety factors for different conditions
const safetyFactors = {
  standard: 1.0,
  humidity: 0.85,
  highStack: 0.70,
  longTerm: 0.60,
  dynamic: 0.50,
};

const BCTCalculator = () => {
  // Box dimensions (mm)
  const [length, setLength] = useState(400);
  const [width, setWidth] = useState(300);
  const [height, setHeight] = useState(250);
  
  // Board properties
  const [ect, setEct] = useState(32); // Edge Crush Test value (kN/m)
  const [fluteType, setFluteType] = useState<keyof typeof fluteTypes>("B");
  const [boardThickness, setBoardThickness] = useState(3.0);
  
  // Environmental factors
  const [humidity, setHumidity] = useState(65);
  const [temperature, setTemperature] = useState(25);
  const [stackingDays, setStackingDays] = useState(30);
  const [dynamicLoad, setDynamicLoad] = useState(false);
  
  // Unit system
  const [units, setUnits] = useState<"metric" | "imperial">("metric");

  // McKee Formula: BCT = k × ECT × √(h × Z)
  // where k is a constant (~5.87 for standard), h is caliper, Z is perimeter
  
  const perimeter = 2 * (length + width); // mm
  const perimeterM = perimeter / 1000; // convert to meters
  const thicknessMM = boardThickness || fluteTypes[fluteType].thickness;
  const thicknessM = thicknessMM / 1000; // convert to meters
  
  // Base BCT using McKee formula
  const k = fluteTypes[fluteType].multiplier;
  const baseBCT = k * ect * Math.sqrt(thicknessM * perimeterM); // in kN
  
  // Apply safety factors
  let humidityFactor = 1.0;
  if (humidity > 80) humidityFactor = 0.65;
  else if (humidity > 70) humidityFactor = 0.75;
  else if (humidity > 60) humidityFactor = 0.85;
  
  let temperatureFactor = 1.0;
  if (temperature > 40) temperatureFactor = 0.85;
  else if (temperature > 35) temperatureFactor = 0.90;
  
  let stackingFactor = 1.0;
  if (stackingDays > 180) stackingFactor = 0.50;
  else if (stackingDays > 90) stackingFactor = 0.60;
  else if (stackingDays > 30) stackingFactor = 0.70;
  else if (stackingDays > 7) stackingFactor = 0.80;
  
  const dynamicFactor = dynamicLoad ? 0.70 : 1.0;
  
  const totalSafetyFactor = humidityFactor * temperatureFactor * stackingFactor * dynamicFactor;
  const adjustedBCT = baseBCT * totalSafetyFactor;
  
  // Convert to different units
  const bctKN = adjustedBCT;
  const bctKgf = adjustedBCT * 101.97; // 1 kN = 101.97 kgf
  const bctLbf = adjustedBCT * 224.81; // 1 kN = 224.81 lbf
  
  // Safe stacking weight (with 3:1 safety margin)
  const safeStackWeight = (bctKgf / 3);
  
  // Recommendations based on BCT
  const getRecommendation = () => {
    if (adjustedBCT > 10) return { status: "excellent", message: "Excellent strength for heavy-duty applications" };
    if (adjustedBCT > 5) return { status: "good", message: "Good for standard shipping and stacking" };
    if (adjustedBCT > 2) return { status: "moderate", message: "Suitable for light to medium loads" };
    return { status: "low", message: "Consider upgrading board grade or flute type" };
  };
  
  const recommendation = getRecommendation();

  const resetToDefaults = () => {
    setLength(400);
    setWidth(300);
    setHeight(250);
    setEct(32);
    setFluteType("B");
    setBoardThickness(3.0);
    setHumidity(65);
    setTemperature(25);
    setStackingDays(30);
    setDynamicLoad(false);
  };

  return (
    <>
      <Helmet>
        <title>BCT Calculator — Box Compression Test | McKee Formula | Industrial Intelligence™</title>
        <meta 
          name="description" 
          content="Free Box Compression Test (BCT) calculator using McKee-Gander formula. Calculate box strength with environmental factors, humidity, temperature, and stacking conditions." 
        />
        <meta name="keywords" content="BCT calculator, Box Compression Test, McKee formula, corrugated box strength, ECT, Edge Crush Test, packaging calculator" />
        <link rel="canonical" href="https://industrialintelligence.com/tools/bct-calculator" />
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
                  <Box className="w-4 h-4 text-neural-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neural-gold">
                    McKee-Gander Formula
                  </span>
                </motion.div>
                
                <motion.h1
                  className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  BCT <span className="text-glow-gold">Calculator</span>
                </motion.h1>
                
                <motion.p
                  className="text-lg text-muted-foreground max-w-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Box Compression Test calculator with advanced environmental factors. 
                  Industry-standard McKee formula with 10+ adjustment parameters.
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
                  className="space-y-6"
                >
                  {/* Box Dimensions */}
                  <GlassCard variant="gold" className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Ruler className="w-5 h-5 text-neural-gold" />
                        <h2 className="text-lg font-semibold text-foreground">Box Dimensions</h2>
                      </div>
                      <Select value={units} onValueChange={(v: "metric" | "imperial") => setUnits(v)}>
                        <SelectTrigger className="w-28 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="metric">Metric (mm)</SelectItem>
                          <SelectItem value="imperial">Imperial (in)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Length</Label>
                        <Input
                          type="number"
                          value={length}
                          onChange={(e) => setLength(Number(e.target.value))}
                          className="text-center"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Width</Label>
                        <Input
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          className="text-center"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-2 block">Height</Label>
                        <Input
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          className="text-center"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4 text-xs text-muted-foreground">
                      Perimeter: <span className="text-neural-gold font-semibold">{perimeter} mm</span>
                    </div>
                  </GlassCard>
                  
                  {/* Board Properties */}
                  <GlassCard variant="gold" className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <Layers className="w-5 h-5 text-neural-gold" />
                      <h2 className="text-lg font-semibold text-foreground">Board Properties</h2>
                    </div>
                    
                    <div className="space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label className="text-sm text-muted-foreground flex items-center gap-1">
                            ECT Value (kN/m)
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="w-3 h-3" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs max-w-xs">
                                  Edge Crush Test value from your board supplier. 
                                  Typical range: 20-60 kN/m
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </Label>
                          <span className="text-neural-gold font-semibold">{ect} kN/m</span>
                        </div>
                        <Slider
                          value={[ect]}
                          onValueChange={([v]) => setEct(v)}
                          min={10}
                          max={80}
                          step={1}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Flute Type</Label>
                        <Select value={fluteType} onValueChange={(v: keyof typeof fluteTypes) => {
                          setFluteType(v);
                          setBoardThickness(fluteTypes[v].thickness);
                        }}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(fluteTypes).map(([key, value]) => (
                              <SelectItem key={key} value={key}>
                                {value.name} ({value.thickness}mm)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <div className="flex justify-between mb-2">
                          <Label className="text-sm text-muted-foreground">Board Thickness (mm)</Label>
                          <span className="text-neural-gold font-semibold">{boardThickness.toFixed(1)} mm</span>
                        </div>
                        <Slider
                          value={[boardThickness]}
                          onValueChange={([v]) => setBoardThickness(v)}
                          min={0.5}
                          max={10}
                          step={0.1}
                        />
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Environmental Factors */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-5 h-5 text-neural-gold" />
                        <h2 className="text-lg font-semibold text-foreground">Environmental Factors</h2>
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
                    
                    <div className="space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label className="text-sm text-muted-foreground flex items-center gap-1">
                            <Droplets className="w-3 h-3" />
                            Relative Humidity (%)
                          </Label>
                          <span className={`font-semibold ${humidity > 70 ? "text-signal-red" : "text-neural-gold"}`}>
                            {humidity}%
                          </span>
                        </div>
                        <Slider
                          value={[humidity]}
                          onValueChange={([v]) => setHumidity(v)}
                          min={30}
                          max={95}
                          step={1}
                        />
                        {humidity > 70 && (
                          <p className="text-xs text-signal-red mt-1">High humidity reduces box strength</p>
                        )}
                      </div>
                      
                      <div>
                        <div className="flex justify-between mb-2">
                          <Label className="text-sm text-muted-foreground">Temperature (°C)</Label>
                          <span className={`font-semibold ${temperature > 35 ? "text-orange-400" : "text-neural-gold"}`}>
                            {temperature}°C
                          </span>
                        </div>
                        <Slider
                          value={[temperature]}
                          onValueChange={([v]) => setTemperature(v)}
                          min={5}
                          max={50}
                          step={1}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between mb-2">
                          <Label className="text-sm text-muted-foreground">Stacking Duration (days)</Label>
                          <span className="text-neural-gold font-semibold">{stackingDays} days</span>
                        </div>
                        <Slider
                          value={[stackingDays]}
                          onValueChange={([v]) => setStackingDays(v)}
                          min={1}
                          max={365}
                          step={1}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between p-3 rounded-lg bg-arc-black/50">
                        <Label className="text-sm text-muted-foreground">Dynamic Loading (Transport)</Label>
                        <motion.button
                          onClick={() => setDynamicLoad(!dynamicLoad)}
                          className={`w-12 h-6 rounded-full transition-colors ${
                            dynamicLoad ? "bg-neural-gold" : "bg-graphite"
                          }`}
                          whileTap={{ scale: 0.95 }}
                        >
                          <motion.div
                            className="w-5 h-5 rounded-full bg-foreground"
                            animate={{ x: dynamicLoad ? 24 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          />
                        </motion.button>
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
                  {/* BCT Result */}
                  <GlassCard variant="gold" className="p-6 md:p-8 text-center">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
                      Box Compression Strength
                    </span>
                    
                    <motion.div
                      className="text-5xl md:text-6xl font-black text-gradient-gold mb-2"
                      key={bctKgf}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", damping: 15 }}
                    >
                      {bctKgf.toFixed(0)}
                    </motion.div>
                    <span className="text-lg text-muted-foreground">kgf</span>
                    
                    <div className="flex justify-center gap-6 mt-6 text-sm">
                      <div>
                        <span className="text-muted-foreground block">kN</span>
                        <span className="text-foreground font-semibold">{bctKN.toFixed(2)}</span>
                      </div>
                      <div className="w-px bg-neural-gold/20" />
                      <div>
                        <span className="text-muted-foreground block">lbf</span>
                        <span className="text-foreground font-semibold">{bctLbf.toFixed(0)}</span>
                      </div>
                    </div>
                    
                    {/* Recommendation */}
                    <div className={`mt-6 p-4 rounded-lg ${
                      recommendation.status === "excellent" ? "bg-green-500/10 border border-green-500/20" :
                      recommendation.status === "good" ? "bg-neural-gold/10 border border-neural-gold/20" :
                      recommendation.status === "moderate" ? "bg-orange-500/10 border border-orange-500/20" :
                      "bg-signal-red/10 border border-signal-red/20"
                    }`}>
                      <div className="flex items-center justify-center gap-2">
                        {recommendation.status === "excellent" || recommendation.status === "good" ? 
                          <CheckCircle2 className="w-4 h-4 text-green-400" /> :
                          <AlertTriangle className="w-4 h-4 text-orange-400" />
                        }
                        <span className="text-sm font-medium text-foreground">{recommendation.message}</span>
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Safe Stacking */}
                  <GlassCard variant="default" className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-5 h-5 text-neural-gold" />
                      <h3 className="text-lg font-semibold text-foreground">Safe Stacking Weight</h3>
                    </div>
                    
                    <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                      <span className="text-3xl font-bold text-green-400">{safeStackWeight.toFixed(0)} kg</span>
                      <p className="text-xs text-muted-foreground mt-1">With 3:1 safety factor</p>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mt-4">
                      This is the maximum weight that can be safely stacked on top of the box 
                      under the specified environmental conditions.
                    </p>
                  </GlassCard>
                  
                  {/* Applied Factors */}
                  <GlassCard variant="default" className="p-6">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                      Applied Safety Factors
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Humidity Factor</span>
                        <span className={humidityFactor < 1 ? "text-signal-red" : "text-foreground"}>
                          ×{humidityFactor.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Temperature Factor</span>
                        <span className={temperatureFactor < 1 ? "text-orange-400" : "text-foreground"}>
                          ×{temperatureFactor.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Stacking Factor</span>
                        <span className={stackingFactor < 1 ? "text-orange-400" : "text-foreground"}>
                          ×{stackingFactor.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Dynamic Factor</span>
                        <span className={dynamicFactor < 1 ? "text-signal-red" : "text-foreground"}>
                          ×{dynamicFactor.toFixed(2)}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-neural-gold/10">
                        <div className="flex justify-between items-center text-sm font-semibold">
                          <span className="text-foreground">Total Factor</span>
                          <span className="text-neural-gold">×{totalSafetyFactor.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                  
                  {/* Formula Reference */}
                  <GlassCard variant="default" className="p-4">
                    <div className="text-xs text-muted-foreground">
                      <strong className="text-neural-gold">McKee Formula:</strong>
                      <div className="mt-2 font-mono bg-arc-black/50 p-3 rounded-lg">
                        BCT = k × ECT × √(h × Z)
                        <br />
                        BCT = {k} × {ect} × √({thicknessM.toFixed(4)} × {perimeterM.toFixed(3)})
                        <br />
                        Base BCT = <span className="text-neural-gold">{baseBCT.toFixed(2)} kN</span>
                        <br />
                        Adjusted = {baseBCT.toFixed(2)} × {totalSafetyFactor.toFixed(2)} = <span className="text-neural-gold font-bold">{adjustedBCT.toFixed(2)} kN</span>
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

export default BCTCalculator;
