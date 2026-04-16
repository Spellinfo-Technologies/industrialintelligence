import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Wrench,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Clock,
  DollarSign,
  Activity,
  Plus,
  Trash2,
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
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from "recharts";

interface Equipment {
  id: string;
  name: string;
  age: number; // months
  mtbf: number; // Mean Time Between Failures (hours)
  mttr: number; // Mean Time To Repair (hours)
  criticality: "high" | "medium" | "low";
  lastMaintenance: number; // days ago
  operatingHours: number;
  conditionScore: number; // 0-100
  hourlyDowntimeCost: number;
}

const defaultEquipment: Equipment[] = [
  { id: "1", name: "CNC Machine #1", age: 36, mtbf: 2000, mttr: 8, criticality: "high", lastMaintenance: 45, operatingHours: 1800, conditionScore: 72, hourlyDowntimeCost: 5000 },
  { id: "2", name: "Hydraulic Press", age: 24, mtbf: 3000, mttr: 4, criticality: "medium", lastMaintenance: 30, operatingHours: 2500, conditionScore: 85, hourlyDowntimeCost: 3500 },
  { id: "3", name: "Conveyor System", age: 48, mtbf: 5000, mttr: 2, criticality: "low", lastMaintenance: 60, operatingHours: 4200, conditionScore: 65, hourlyDowntimeCost: 1500 },
];

// Weibull distribution failure probability
const calculateFailureProbability = (operatingHours: number, mtbf: number, age: number): number => {
  // Simplified Weibull with shape parameter based on age
  const beta = 1.5 + (age / 120); // Older equipment has steeper failure curve
  const eta = mtbf;
  const t = operatingHours;
  
  // F(t) = 1 - exp(-(t/eta)^beta)
  const probability = 1 - Math.exp(-Math.pow(t / eta, beta));
  return Math.min(0.99, Math.max(0.01, probability)) * 100;
};

const getHealthColor = (score: number) => {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-signal-red";
};

const getHealthBg = (score: number) => {
  if (score >= 80) return "bg-green-500/20 border-green-500/30";
  if (score >= 60) return "bg-yellow-500/20 border-yellow-500/30";
  if (score >= 40) return "bg-orange-500/20 border-orange-500/30";
  return "bg-signal-red/20 border-signal-red/30";
};

const MaintenancePlanner = () => {
  const [equipment, setEquipment] = useState<Equipment[]>(defaultEquipment);
  const [planningHorizon, setPlanningHorizon] = useState<number>(30); // days
  const [laborCostPerHour, setLaborCostPerHour] = useState<number>(75);
  
  const updateEquipment = (id: string, field: keyof Equipment, value: number | string) => {
    setEquipment(equipment.map(eq => 
      eq.id === id ? { ...eq, [field]: value } : eq
    ));
  };
  
  const addEquipment = () => {
    const newId = Date.now().toString();
    setEquipment([...equipment, {
      id: newId,
      name: `Equipment ${equipment.length + 1}`,
      age: 12,
      mtbf: 2500,
      mttr: 4,
      criticality: "medium",
      lastMaintenance: 30,
      operatingHours: 1000,
      conditionScore: 75,
      hourlyDowntimeCost: 2500,
    }]);
  };
  
  const removeEquipment = (id: string) => {
    if (equipment.length > 1) {
      setEquipment(equipment.filter(eq => eq.id !== id));
    }
  };
  
  const analysis = useMemo(() => {
    const predictions = equipment.map(eq => {
      const failureProbability = calculateFailureProbability(eq.operatingHours, eq.mtbf, eq.age);
      
      // Risk score = probability × criticality weight × (100 - condition) / 100
      const criticalityWeight = eq.criticality === "high" ? 3 : eq.criticality === "medium" ? 2 : 1;
      const riskScore = failureProbability * criticalityWeight * (100 - eq.conditionScore) / 100;
      
      // Predicted failure window (days)
      const remainingLife = eq.mtbf - eq.operatingHours;
      const dailyOperatingHours = 16; // Assuming 2 shifts
      const daysUntilFailure = Math.max(1, remainingLife / dailyOperatingHours);
      
      // Maintenance recommendation
      let maintenanceAction = "Monitor";
      let urgency = "low";
      let scheduledDays = 30;
      
      if (failureProbability > 70 || eq.conditionScore < 50) {
        maintenanceAction = "Immediate Service Required";
        urgency = "critical";
        scheduledDays = 1;
      } else if (failureProbability > 50 || eq.conditionScore < 65) {
        maintenanceAction = "Schedule Preventive Maintenance";
        urgency = "high";
        scheduledDays = 7;
      } else if (failureProbability > 30 || eq.conditionScore < 75) {
        maintenanceAction = "Plan Inspection";
        urgency = "medium";
        scheduledDays = 14;
      }
      
      // Cost analysis
      const expectedDowntimeCost = (failureProbability / 100) * eq.mttr * eq.hourlyDowntimeCost;
      const preventiveMaintenanceCost = eq.mttr * 0.5 * laborCostPerHour; // PM takes half the time
      const costSavings = expectedDowntimeCost - preventiveMaintenanceCost;
      
      return {
        ...eq,
        failureProbability,
        riskScore,
        daysUntilFailure,
        maintenanceAction,
        urgency,
        scheduledDays,
        expectedDowntimeCost,
        preventiveMaintenanceCost,
        costSavings,
      };
    });
    
    // Sort by risk score descending
    predictions.sort((a, b) => b.riskScore - a.riskScore);
    
    // Overall metrics
    const totalRisk = predictions.reduce((sum, p) => sum + p.riskScore, 0) / predictions.length;
    const criticalCount = predictions.filter(p => p.urgency === "critical").length;
    const totalPotentialSavings = predictions.reduce((sum, p) => sum + Math.max(0, p.costSavings), 0);
    const avgHealth = equipment.reduce((sum, eq) => sum + eq.conditionScore, 0) / equipment.length;
    
    return { predictions, totalRisk, criticalCount, totalPotentialSavings, avgHealth };
  }, [equipment, laborCostPerHour]);
  
  // Generate failure probability curve data
  const failureCurveData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const data: { month: string; [key: string]: string | number } = { month: `M${month}` };
    
    equipment.forEach(eq => {
      const futureHours = eq.operatingHours + (month * 30 * 16); // 16 hrs/day
      data[eq.name] = calculateFailureProbability(futureHours, eq.mtbf, eq.age + month);
    });
    
    return data;
  });
  
  // Maintenance schedule data
  const scheduleData = analysis.predictions.slice(0, 6).map(p => ({
    name: p.name.substring(0, 12),
    "Risk Score": p.riskScore.toFixed(0),
    "Days Until Action": p.scheduledDays,
  }));
  
  return (
    <>
      <Helmet>
        <title>Predictive Maintenance Planner — AI-Powered Equipment Failure Prediction</title>
        <meta 
          name="description" 
          content="ML-powered maintenance scheduling based on equipment condition monitoring and failure prediction. Optimize spare parts, prevent downtime, and reduce costs." 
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
                  <Wrench className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Manufacturing</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">Predictive Maintenance Planner</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                AI-powered maintenance scheduling using Weibull distribution and condition monitoring. 
                Predict failures, optimize scheduling, and prevent costly downtime.
              </p>
            </div>
          </section>

          {/* Dashboard */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Equipment Health</span>
                  <motion.span 
                    className={`text-3xl font-bold ${getHealthColor(analysis.avgHealth)}`}
                    key={analysis.avgHealth}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                  >
                    {analysis.avgHealth.toFixed(0)}%
                  </motion.span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Critical Actions</span>
                  <span className={`text-3xl font-bold ${analysis.criticalCount > 0 ? 'text-signal-red' : 'text-green-400'}`}>
                    {analysis.criticalCount}
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Average Risk</span>
                  <span className={`text-3xl font-bold ${analysis.totalRisk > 50 ? 'text-signal-red' : analysis.totalRisk > 25 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {analysis.totalRisk.toFixed(0)}
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Potential Savings</span>
                  <span className="text-3xl font-bold text-crown-gold">
                    ₹{(analysis.totalPotentialSavings / 1000).toFixed(0)}K
                  </span>
                </GlassCard>
              </div>

              {/* Charts Row */}
              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <GlassCard variant="gold" className="p-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-neural-gold" />
                    Failure Probability Forecast
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={failureCurveData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(47 98% 50% / 0.1)" />
                      <XAxis 
                        dataKey="month" 
                        tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                      />
                      <YAxis 
                        tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        domain={[0, 100]}
                        label={{ value: 'Probability %', angle: -90, position: 'insideLeft', fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(220 20% 10%)', 
                          border: '1px solid hsl(47 98% 50% / 0.3)',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      {equipment.map((eq, i) => (
                        <Area
                          key={eq.id}
                          type="monotone"
                          dataKey={eq.name}
                          stroke={['#D4AF37', '#ef4444', '#22c55e', '#3b82f6'][i % 4]}
                          fill={['#D4AF37', '#ef4444', '#22c55e', '#3b82f6'][i % 4]}
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </GlassCard>

                <GlassCard variant="gold" className="p-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-neural-gold" />
                    Maintenance Priority
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={scheduleData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(47 98% 50% / 0.1)" />
                      <XAxis type="number" tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }} />
                      <YAxis 
                        type="category" 
                        dataKey="name" 
                        tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        width={100}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(220 20% 10%)', 
                          border: '1px solid hsl(47 98% 50% / 0.3)',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="Risk Score" fill="#ef4444" name="Risk Score" />
                    </BarChart>
                  </ResponsiveContainer>
                </GlassCard>
              </div>

              {/* Equipment List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Activity className="w-5 h-5 text-neural-gold" />
                    Equipment Health Monitor
                  </h3>
                  <Button onClick={addEquipment} className="bg-neural-gold/20 text-neural-gold hover:bg-neural-gold/30">
                    <Plus className="w-4 h-4 mr-2" /> Add Equipment
                  </Button>
                </div>

                {analysis.predictions.map((pred, index) => (
                  <motion.div
                    key={pred.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <GlassCard 
                      variant={pred.urgency === "critical" ? "gold" : "default"} 
                      className={`p-6 ${pred.urgency === "critical" ? 'ring-2 ring-signal-red/50' : ''}`}
                    >
                      <div className="grid lg:grid-cols-4 gap-6">
                        {/* Equipment Info */}
                        <div>
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${getHealthBg(pred.conditionScore)}`}>
                              <span className={`text-lg font-bold ${getHealthColor(pred.conditionScore)}`}>
                                {pred.conditionScore}
                              </span>
                            </div>
                            <div>
                              <Input
                                value={pred.name}
                                onChange={(e) => updateEquipment(pred.id, 'name', e.target.value)}
                                className="bg-transparent border-none text-lg font-medium p-0 h-auto focus:ring-0"
                              />
                              <span className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded ${
                                pred.criticality === 'high' ? 'bg-signal-red/20 text-signal-red' :
                                pred.criticality === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-green-500/20 text-green-400'
                              }`}>
                                {pred.criticality} criticality
                              </span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <Label className="text-xs text-muted-foreground">Age (months)</Label>
                              <Input
                                type="number"
                                value={pred.age}
                                onChange={(e) => updateEquipment(pred.id, 'age', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">MTBF (hrs)</Label>
                              <Input
                                type="number"
                                value={pred.mtbf}
                                onChange={(e) => updateEquipment(pred.id, 'mtbf', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                          </div>
                        </div>
                        
                        {/* Condition Inputs */}
                        <div className="space-y-3">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-2 block">
                              Condition Score: {pred.conditionScore}%
                            </Label>
                            <Slider
                              value={[pred.conditionScore]}
                              onValueChange={([v]) => updateEquipment(pred.id, 'conditionScore', v)}
                              max={100}
                              step={1}
                              className="[&_[role=slider]]:bg-neural-gold"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-muted-foreground">Operating Hours</Label>
                              <Input
                                type="number"
                                value={pred.operatingHours}
                                onChange={(e) => updateEquipment(pred.id, 'operatingHours', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Last PM (days)</Label>
                              <Input
                                type="number"
                                value={pred.lastMaintenance}
                                onChange={(e) => updateEquipment(pred.id, 'lastMaintenance', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                          </div>
                        </div>
                        
                        {/* Prediction */}
                        <div className="space-y-2">
                          <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                            <span className="text-xs text-muted-foreground block">Failure Probability</span>
                            <span className={`text-2xl font-bold ${pred.failureProbability > 50 ? 'text-signal-red' : pred.failureProbability > 25 ? 'text-yellow-400' : 'text-green-400'}`}>
                              {pred.failureProbability.toFixed(1)}%
                            </span>
                          </div>
                          <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                            <span className="text-xs text-muted-foreground block">Est. Days to Failure</span>
                            <span className="text-xl font-bold text-foreground">{pred.daysUntilFailure.toFixed(0)}</span>
                          </div>
                        </div>
                        
                        {/* Recommendation */}
                        <div>
                          <div className={`p-4 rounded-xl border ${
                            pred.urgency === 'critical' ? 'bg-signal-red/10 border-signal-red/30' :
                            pred.urgency === 'high' ? 'bg-orange-500/10 border-orange-500/30' :
                            pred.urgency === 'medium' ? 'bg-yellow-500/10 border-yellow-500/30' :
                            'bg-green-500/10 border-green-500/30'
                          }`}>
                            <div className="flex items-center gap-2 mb-2">
                              {pred.urgency === 'critical' && <AlertTriangle className="w-4 h-4 text-signal-red" />}
                              <span className={`text-sm font-bold ${
                                pred.urgency === 'critical' ? 'text-signal-red' :
                                pred.urgency === 'high' ? 'text-orange-400' :
                                pred.urgency === 'medium' ? 'text-yellow-400' :
                                'text-green-400'
                              }`}>
                                {pred.maintenanceAction}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Schedule within: <span className="text-foreground font-medium">{pred.scheduledDays} days</span>
                            </p>
                            <div className="mt-3 pt-3 border-t border-current/10">
                              <div className="flex items-center gap-2 text-xs">
                                <DollarSign className="w-3 h-3 text-crown-gold" />
                                <span className="text-muted-foreground">Potential savings:</span>
                                <span className="text-crown-gold font-medium">₹{pred.costSavings.toFixed(0)}</span>
                              </div>
                            </div>
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeEquipment(pred.id)}
                            className="mt-2 text-signal-red hover:bg-signal-red/20 w-full"
                            disabled={equipment.length <= 1}
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Remove
                          </Button>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default MaintenancePlanner;
