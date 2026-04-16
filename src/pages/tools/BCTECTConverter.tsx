import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  ArrowLeftRight,
  RefreshCw,
  Info,
  Boxes,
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const fluteTypes = [
  { type: "A", thickness: 4.8, takeUp: 1.55, name: "A-Flute (4.8mm)", constant: 5.87 },
  { type: "B", thickness: 3.0, takeUp: 1.35, name: "B-Flute (3.0mm)", constant: 5.41 },
  { type: "C", thickness: 4.0, takeUp: 1.45, name: "C-Flute (4.0mm)", constant: 5.68 },
  { type: "E", thickness: 1.5, takeUp: 1.27, name: "E-Flute (1.5mm)", constant: 4.85 },
  { type: "F", thickness: 0.8, takeUp: 1.22, name: "F-Flute (0.8mm)", constant: 4.52 },
  { type: "BC", thickness: 7.0, takeUp: 1.40, name: "BC-Flute (7.0mm)", constant: 5.55 },
  { type: "EB", thickness: 4.5, takeUp: 1.31, name: "EB-Flute (4.5mm)", constant: 5.15 },
];

type ConversionMode = "bct-to-ect" | "ect-to-bct";

const BCTECTConverter = () => {
  const [mode, setMode] = useState<ConversionMode>("bct-to-ect");
  const [inputValue, setInputValue] = useState<number>(300);
  const [boxLength, setBoxLength] = useState<number>(400);
  const [boxWidth, setBoxWidth] = useState<number>(300);
  const [selectedFlute, setSelectedFlute] = useState<string>("B");
  const [safetyFactor, setSafetyFactor] = useState<number>(1.05);
  
  const flute = fluteTypes.find(f => f.type === selectedFlute) || fluteTypes[1];
  const perimeter = 2 * (boxLength + boxWidth);
  
  // McKee Formula: BCT = k × ECT × √(P × h)
  // Where: k = constant (typically 5.87), P = perimeter, h = board thickness
  // Rearranged: ECT = BCT / (k × √(P × h))
  
  const result = useMemo(() => {
    const sqrtTerm = Math.sqrt(perimeter * flute.thickness);
    
    if (mode === "bct-to-ect") {
      // BCT to ECT conversion
      const ect = inputValue / (flute.constant * sqrtTerm);
      const ectWithSafety = ect * safetyFactor;
      return {
        primary: ectWithSafety,
        secondary: ect,
        unit: "kN/m",
        label: "Required ECT",
        formula: `ECT = BCT ÷ (k × √(P × h)) = ${inputValue} ÷ (${flute.constant} × √(${perimeter} × ${flute.thickness}))`,
      };
    } else {
      // ECT to BCT conversion
      const bct = flute.constant * inputValue * sqrtTerm;
      const bctWithSafety = bct / safetyFactor;
      return {
        primary: bctWithSafety,
        secondary: bct,
        unit: "kg",
        label: "Expected BCT",
        formula: `BCT = k × ECT × √(P × h) = ${flute.constant} × ${inputValue} × √(${perimeter} × ${flute.thickness})`,
      };
    }
  }, [mode, inputValue, perimeter, flute, safetyFactor]);
  
  const toggleMode = () => {
    setMode(m => m === "bct-to-ect" ? "ect-to-bct" : "bct-to-ect");
    setInputValue(mode === "bct-to-ect" ? 8 : 300);
  };
  
  return (
    <>
      <Helmet>
        <title>BCT & ECT Converter — Box Compression to Edge Crush Test Calculator</title>
        <meta 
          name="description" 
          content="Convert between Box Compression Test (BCT) and Edge Crush Test (ECT) values using the McKee formula. Industry-standard corrugated box strength calculations." 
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
                  <BarChart3 className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Corrugation</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">BCT & ECT Converter</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                Convert between Box Compression Test (BCT) and Edge Crush Test (ECT) values 
                using the industry-standard McKee formula with configurable safety factors.
              </p>
            </div>
          </section>

          {/* Converter Section */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8 max-w-4xl mx-auto">
              {/* Mode Toggle */}
              <div className="flex justify-center mb-8">
                <GlassCard variant="gold" className="p-2 inline-flex items-center gap-2">
                  <button
                    onClick={() => setMode("bct-to-ect")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      mode === "bct-to-ect"
                        ? "bg-neural-gold/20 text-neural-gold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    BCT → ECT
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleMode}
                    className="text-neural-gold hover:bg-neural-gold/20"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </Button>
                  <button
                    onClick={() => setMode("ect-to-bct")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      mode === "ect-to-bct"
                        ? "bg-neural-gold/20 text-neural-gold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    ECT → BCT
                  </button>
                </GlassCard>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Input Panel */}
                <GlassCard variant="gold" className="p-6 relative">
                  <GoldHalo size="sm" className="top-0 right-0" />
                  <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                    <Boxes className="w-5 h-5 text-neural-gold" />
                    Input Parameters
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Input Value */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                        {mode === "bct-to-ect" ? "BCT Value (kg)" : "ECT Value (kN/m)"}
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-3 h-3" />
                            </TooltipTrigger>
                            <TooltipContent>
                              {mode === "bct-to-ect" 
                                ? "Box Compression Test - Total stacking strength of the box"
                                : "Edge Crush Test - Paper liner strength per unit length"}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </Label>
                      <Input
                        type="number"
                        value={inputValue}
                        onChange={(e) => setInputValue(Number(e.target.value))}
                        className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold text-xl font-bold"
                      />
                    </div>
                    
                    {/* Box Dimensions */}
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                    
                    {/* Flute Type */}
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
                    
                    {/* Safety Factor */}
                    <div>
                      <Label className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                        Safety Factor
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-3 h-3" />
                            </TooltipTrigger>
                            <TooltipContent>
                              Additional safety margin applied to the calculation (5% = 1.05)
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </Label>
                      <Select 
                        value={safetyFactor.toString()} 
                        onValueChange={(v) => setSafetyFactor(Number(v))}
                      >
                        <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">No Safety Factor</SelectItem>
                          <SelectItem value="1.05">5% Safety (+5%)</SelectItem>
                          <SelectItem value="1.10">10% Safety (+10%)</SelectItem>
                          <SelectItem value="1.15">15% Safety (+15%)</SelectItem>
                          <SelectItem value="1.20">20% Safety (+20%)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </GlassCard>

                {/* Result Panel */}
                <GlassCard variant="gold" className="p-6 relative overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-neural-gold/5 via-transparent to-crown-gold/5"
                    animate={{
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  
                  <div className="relative z-10">
                    <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                      <RefreshCw className="w-5 h-5 text-neural-gold" />
                      Conversion Result
                    </h2>
                    
                    {/* Main Result */}
                    <div className="text-center py-8">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">
                        {result.label}
                      </span>
                      <motion.div
                        key={result.primary}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-5xl md:text-6xl font-bold text-neural-gold mb-2"
                      >
                        {result.primary.toFixed(2)}
                        <span className="text-2xl ml-2 text-neural-gold/70">{result.unit}</span>
                      </motion.div>
                      <span className="text-sm text-muted-foreground">
                        (Base value: {result.secondary.toFixed(2)} {result.unit})
                      </span>
                    </div>
                    
                    {/* Formula Display */}
                    <div className="p-4 rounded-xl bg-arc-black/50 border border-neural-gold/10">
                      <span className="text-xs uppercase tracking-wider text-muted-foreground block mb-2">
                        McKee Formula Applied
                      </span>
                      <code className="text-sm text-foreground/80 font-mono break-all">
                        {result.formula}
                      </code>
                    </div>
                    
                    {/* Calculated Parameters */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="p-3 rounded-lg bg-arc-black/30 border border-neural-gold/10">
                        <span className="text-xs text-muted-foreground block">Perimeter (P)</span>
                        <span className="text-lg font-bold text-foreground">{perimeter} mm</span>
                      </div>
                      <div className="p-3 rounded-lg bg-arc-black/30 border border-neural-gold/10">
                        <span className="text-xs text-muted-foreground block">Board Thickness (h)</span>
                        <span className="text-lg font-bold text-foreground">{flute.thickness} mm</span>
                      </div>
                      <div className="p-3 rounded-lg bg-arc-black/30 border border-neural-gold/10">
                        <span className="text-xs text-muted-foreground block">McKee Constant (k)</span>
                        <span className="text-lg font-bold text-foreground">{flute.constant}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-arc-black/30 border border-neural-gold/10">
                        <span className="text-xs text-muted-foreground block">Safety Factor</span>
                        <span className="text-lg font-bold text-green-400">×{safetyFactor.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </div>

              {/* Info Section */}
              <GlassCard variant="default" className="mt-8 p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Understanding BCT & ECT</h3>
                <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
                  <div>
                    <h4 className="text-foreground font-medium mb-2">Box Compression Test (BCT)</h4>
                    <p>
                      BCT measures the maximum compressive force a corrugated box can withstand before 
                      failure. It's the total stacking strength measured in kilograms (kg) or pounds.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-foreground font-medium mb-2">Edge Crush Test (ECT)</h4>
                    <p>
                      ECT measures the edgewise compressive strength of corrugated board. 
                      It's measured in kN/m or lbs/inch and indicates the paper's resistance to crushing.
                    </p>
                  </div>
                </div>
              </GlassCard>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BCTECTConverter;
