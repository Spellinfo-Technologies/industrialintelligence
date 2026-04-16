import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Timer,
  AlertTriangle,
  TrendingUp,
  Zap,
  Target,
  Clock,
  Activity,
  ChevronRight,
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

interface ProcessStep {
  id: string;
  name: string;
  cycleTime: number; // seconds
  setupTime: number; // minutes
  operatorCount: number;
  machineEfficiency: number; // percentage
}

const defaultSteps: ProcessStep[] = [
  { id: "1", name: "Material Loading", cycleTime: 15, setupTime: 5, operatorCount: 1, machineEfficiency: 95 },
  { id: "2", name: "Extrusion", cycleTime: 45, setupTime: 15, operatorCount: 1, machineEfficiency: 88 },
  { id: "3", name: "Cooling", cycleTime: 30, setupTime: 0, operatorCount: 0, machineEfficiency: 100 },
  { id: "4", name: "Cutting/Sealing", cycleTime: 20, setupTime: 10, operatorCount: 1, machineEfficiency: 92 },
  { id: "5", name: "Quality Check", cycleTime: 25, setupTime: 5, operatorCount: 1, machineEfficiency: 100 },
  { id: "6", name: "Packing", cycleTime: 35, setupTime: 5, operatorCount: 2, machineEfficiency: 90 },
];

const CycleAnalyzer = () => {
  const [steps, setSteps] = useState<ProcessStep[]>(defaultSteps);
  const [shiftHours, setShiftHours] = useState<number>(8);
  const [targetOutput, setTargetOutput] = useState<number>(1000);
  const [breakTime, setBreakTime] = useState<number>(30); // minutes
  
  const updateStep = (id: string, field: keyof ProcessStep, value: number | string) => {
    setSteps(prev => prev.map(step => 
      step.id === id ? { ...step, [field]: value } : step
    ));
  };
  
  const addStep = () => {
    const newId = (steps.length + 1).toString();
    setSteps([...steps, {
      id: newId,
      name: `Process Step ${newId}`,
      cycleTime: 20,
      setupTime: 5,
      operatorCount: 1,
      machineEfficiency: 90,
    }]);
  };
  
  const removeStep = (id: string) => {
    if (steps.length > 1) {
      setSteps(steps.filter(s => s.id !== id));
    }
  };
  
  const analysis = useMemo(() => {
    const availableTime = (shiftHours * 60 - breakTime) * 60; // seconds
    
    // Find bottleneck (longest effective cycle time)
    const effectiveCycles = steps.map(step => ({
      ...step,
      effectiveCycle: step.cycleTime / (step.machineEfficiency / 100),
    }));
    
    const bottleneck = effectiveCycles.reduce((max, step) => 
      step.effectiveCycle > max.effectiveCycle ? step : max
    );
    
    // Total cycle time (if serial process)
    const totalCycleTime = effectiveCycles.reduce((sum, s) => sum + s.effectiveCycle, 0);
    
    // Takt time (required cycle time to meet target)
    const taktTime = availableTime / targetOutput;
    
    // Theoretical max output (based on bottleneck)
    const maxOutput = Math.floor(availableTime / bottleneck.effectiveCycle);
    
    // Current theoretical output (based on total cycle if serial)
    const currentOutput = Math.floor(availableTime / totalCycleTime);
    
    // Line balance efficiency
    const lineBalance = (steps.reduce((sum, s) => sum + s.cycleTime, 0) / 
      (bottleneck.cycleTime * steps.length)) * 100;
    
    // Total setup time
    const totalSetup = steps.reduce((sum, s) => sum + s.setupTime, 0);
    
    // Total operators
    const totalOperators = steps.reduce((sum, s) => sum + s.operatorCount, 0);
    
    // Recommendations
    const recommendations: string[] = [];
    
    if (bottleneck.effectiveCycle > taktTime) {
      recommendations.push(`Bottleneck "${bottleneck.name}" exceeds Takt time. Consider parallel processing or capacity increase.`);
    }
    
    if (lineBalance < 75) {
      recommendations.push(`Line balance (${lineBalance.toFixed(1)}%) is low. Consider redistributing work between stations.`);
    }
    
    steps.forEach(step => {
      if (step.machineEfficiency < 85) {
        recommendations.push(`"${step.name}" has low efficiency (${step.machineEfficiency}%). Investigate maintenance or upgrade.`);
      }
    });
    
    if (totalSetup > shiftHours * 60 * 0.15) {
      recommendations.push(`Setup time (${totalSetup}min) exceeds 15% of shift. Implement SMED techniques.`);
    }
    
    return {
      bottleneck,
      totalCycleTime,
      taktTime,
      maxOutput,
      currentOutput,
      lineBalance,
      totalSetup,
      totalOperators,
      recommendations,
      effectiveCycles,
      canMeetTarget: maxOutput >= targetOutput,
    };
  }, [steps, shiftHours, targetOutput, breakTime]);
  
  return (
    <>
      <Helmet>
        <title>Cycle Time Analyzer — Production Bottleneck & Throughput Optimization</title>
        <meta 
          name="description" 
          content="Analyze production cycle times, identify bottlenecks, and optimize throughput. Calculate Takt time, line balance efficiency, and get AI recommendations." 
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
                  <Timer className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Polybag / Manufacturing</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">Cycle Time Analyzer</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                Analyze production cycle times, identify bottlenecks, calculate Takt time, 
                and optimize line balance for maximum throughput efficiency.
              </p>
            </div>
          </section>

          {/* Main Content */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              {/* Parameters Row */}
              <GlassCard variant="gold" className="p-6 mb-8">
                <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-neural-gold" />
                  Shift Parameters
                </h2>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground mb-2 block">Shift Hours</Label>
                    <Input
                      type="number"
                      value={shiftHours}
                      onChange={(e) => setShiftHours(Number(e.target.value))}
                      className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground mb-2 block">Break Time (min)</Label>
                    <Input
                      type="number"
                      value={breakTime}
                      onChange={(e) => setBreakTime(Number(e.target.value))}
                      className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground mb-2 block">Target Output (units)</Label>
                    <Input
                      type="number"
                      value={targetOutput}
                      onChange={(e) => setTargetOutput(Number(e.target.value))}
                      className="bg-arc-black/50 border-neural-gold/20 focus:border-neural-gold"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addStep} className="w-full bg-neural-gold/20 text-neural-gold hover:bg-neural-gold/30">
                      + Add Process Step
                    </Button>
                  </div>
                </div>
              </GlassCard>

              <div className="grid lg:grid-cols-3 gap-8">
                {/* Process Steps */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Activity className="w-5 h-5 text-neural-gold" />
                    Process Steps
                  </h3>
                  
                  {steps.map((step, index) => {
                    const isBottleneck = step.id === analysis.bottleneck.id;
                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <GlassCard 
                          variant={isBottleneck ? "gold" : "default"} 
                          className={`p-4 ${isBottleneck ? 'ring-2 ring-signal-red/50' : ''}`}
                        >
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-8 h-8 rounded-full bg-neural-gold/20 flex items-center justify-center text-neural-gold font-bold text-sm">
                              {index + 1}
                            </div>
                            <Input
                              value={step.name}
                              onChange={(e) => updateStep(step.id, 'name', e.target.value)}
                              className="bg-transparent border-none text-lg font-medium focus:ring-0 p-0"
                            />
                            {isBottleneck && (
                              <span className="px-2 py-1 rounded text-xs font-bold bg-signal-red/20 text-signal-red border border-signal-red/30">
                                BOTTLENECK
                              </span>
                            )}
                            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                          </div>
                          
                          <div className="grid grid-cols-4 gap-3">
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Cycle Time (sec)</Label>
                              <Input
                                type="number"
                                value={step.cycleTime}
                                onChange={(e) => updateStep(step.id, 'cycleTime', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Setup (min)</Label>
                              <Input
                                type="number"
                                value={step.setupTime}
                                onChange={(e) => updateStep(step.id, 'setupTime', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Operators</Label>
                              <Input
                                type="number"
                                value={step.operatorCount}
                                onChange={(e) => updateStep(step.id, 'operatorCount', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Efficiency %</Label>
                              <Input
                                type="number"
                                value={step.machineEfficiency}
                                onChange={(e) => updateStep(step.id, 'machineEfficiency', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8 text-sm"
                              />
                            </div>
                          </div>
                          
                          {steps.length > 1 && (
                            <button
                              onClick={() => removeStep(step.id)}
                              className="mt-3 text-xs text-signal-red hover:text-signal-red/80"
                            >
                              Remove Step
                            </button>
                          )}
                        </GlassCard>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Analysis Panel */}
                <div className="space-y-4">
                  <GlassCard variant="gold" className="p-6 relative">
                    <GoldHalo size="sm" className="top-0 right-0" />
                    <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-neural-gold" />
                      Analysis Results
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Target Status */}
                      <div className={`p-4 rounded-xl ${
                        analysis.canMeetTarget 
                          ? 'bg-green-500/10 border border-green-500/30' 
                          : 'bg-signal-red/10 border border-signal-red/30'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          {analysis.canMeetTarget ? (
                            <Target className="w-4 h-4 text-green-400" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-signal-red" />
                          )}
                          <span className={`text-sm font-medium ${
                            analysis.canMeetTarget ? 'text-green-400' : 'text-signal-red'
                          }`}>
                            {analysis.canMeetTarget ? 'Target Achievable' : 'Target at Risk'}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Max Output: {analysis.maxOutput} vs Target: {targetOutput}
                        </p>
                      </div>
                      
                      {/* Key Metrics */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                          <span className="text-xs text-muted-foreground block">Takt Time</span>
                          <span className="text-lg font-bold text-neural-gold">{analysis.taktTime.toFixed(1)}s</span>
                        </div>
                        <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                          <span className="text-xs text-muted-foreground block">Total Cycle</span>
                          <span className="text-lg font-bold text-foreground">{analysis.totalCycleTime.toFixed(1)}s</span>
                        </div>
                        <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                          <span className="text-xs text-muted-foreground block">Line Balance</span>
                          <span className={`text-lg font-bold ${
                            analysis.lineBalance >= 85 ? 'text-green-400' : 
                            analysis.lineBalance >= 70 ? 'text-yellow-400' : 'text-signal-red'
                          }`}>{analysis.lineBalance.toFixed(1)}%</span>
                        </div>
                        <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                          <span className="text-xs text-muted-foreground block">Max Output</span>
                          <span className="text-lg font-bold text-crown-gold">{analysis.maxOutput}</span>
                        </div>
                      </div>
                      
                      {/* Bottleneck */}
                      <div className="p-4 rounded-xl bg-signal-red/10 border border-signal-red/20">
                        <span className="text-xs text-signal-red block mb-1">Bottleneck Identified</span>
                        <span className="text-foreground font-bold">{analysis.bottleneck.name}</span>
                        <span className="text-xs text-muted-foreground block mt-1">
                          Effective cycle: {analysis.bottleneck.effectiveCycle.toFixed(1)}s
                        </span>
                      </div>
                      
                      {/* Summary */}
                      <div className="space-y-2 pt-4 border-t border-neural-gold/10">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Total Setup Time</span>
                          <span className="text-foreground">{analysis.totalSetup} min</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Total Operators</span>
                          <span className="text-foreground">{analysis.totalOperators}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Process Steps</span>
                          <span className="text-foreground">{steps.length}</span>
                        </div>
                      </div>
                    </div>
                  </GlassCard>

                  {/* Recommendations */}
                  {analysis.recommendations.length > 0 && (
                    <GlassCard variant="default" className="p-6">
                      <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-neural-gold" />
                        AI Recommendations
                      </h3>
                      <ul className="space-y-3">
                        {analysis.recommendations.map((rec, i) => (
                          <li key={i} className="flex gap-3 text-sm">
                            <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </GlassCard>
                  )}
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

export default CycleAnalyzer;
