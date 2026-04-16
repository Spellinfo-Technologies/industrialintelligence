import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Factory,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Users,
  Clock,
  Target,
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
  ComposedChart,
  Area,
} from "recharts";

interface ProductLine {
  id: string;
  name: string;
  currentDemand: number; // units/month
  demandGrowth: number; // % per month
  cycleTime: number; // minutes
  setupTime: number; // minutes
  batchSize: number;
  machines: number;
  operators: number;
}

const defaultProducts: ProductLine[] = [
  { id: "1", name: "Product A", currentDemand: 5000, demandGrowth: 5, cycleTime: 2.5, setupTime: 30, batchSize: 100, machines: 2, operators: 2 },
  { id: "2", name: "Product B", currentDemand: 3000, demandGrowth: 8, cycleTime: 4.0, setupTime: 45, batchSize: 50, machines: 1, operators: 2 },
  { id: "3", name: "Product C", currentDemand: 8000, demandGrowth: 3, cycleTime: 1.5, setupTime: 20, batchSize: 200, machines: 3, operators: 3 },
];

const CapacityPlanner = () => {
  const [products, setProducts] = useState<ProductLine[]>(defaultProducts);
  const [workingDays, setWorkingDays] = useState<number>(25);
  const [shiftsPerDay, setShiftsPerDay] = useState<number>(2);
  const [hoursPerShift, setHoursPerShift] = useState<number>(8);
  const [machineEfficiency, setMachineEfficiency] = useState<number[]>([85]);
  const [planningMonths, setPlanningMonths] = useState<number>(12);
  
  const updateProduct = (id: string, field: keyof ProductLine, value: number | string) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };
  
  const addProduct = () => {
    const newId = Date.now().toString();
    setProducts([...products, {
      id: newId,
      name: `Product ${products.length + 1}`,
      currentDemand: 2000,
      demandGrowth: 5,
      cycleTime: 3,
      setupTime: 30,
      batchSize: 100,
      machines: 1,
      operators: 2,
    }]);
  };
  
  const removeProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };
  
  const analysis = useMemo(() => {
    const efficiency = machineEfficiency[0] / 100;
    const availableMinutesPerMonth = workingDays * shiftsPerDay * hoursPerShift * 60;
    
    // Calculate capacity for each product
    const productAnalysis = products.map(product => {
      // Time per batch = setup + (cycle × batch size)
      const timePerBatch = product.setupTime + (product.cycleTime * product.batchSize);
      
      // Batches per month per machine
      const batchesPerMachine = Math.floor((availableMinutesPerMonth * efficiency) / timePerBatch);
      
      // Total capacity
      const totalCapacity = batchesPerMachine * product.batchSize * product.machines;
      
      // Utilization
      const utilization = (product.currentDemand / totalCapacity) * 100;
      
      // Demand forecast for each month
      const forecast = Array.from({ length: planningMonths }, (_, i) => {
        const month = i + 1;
        const projectedDemand = product.currentDemand * Math.pow(1 + product.demandGrowth / 100, month);
        return {
          month,
          demand: projectedDemand,
          capacity: totalCapacity,
          gap: totalCapacity - projectedDemand,
        };
      });
      
      // Find month when capacity is exceeded
      const capacityExceededMonth = forecast.findIndex(f => f.gap < 0) + 1;
      
      return {
        ...product,
        totalCapacity,
        utilization,
        forecast,
        capacityExceededMonth: capacityExceededMonth || null,
        surplus: totalCapacity - product.currentDemand,
      };
    });
    
    // Aggregate metrics
    const totalDemand = products.reduce((sum, p) => sum + p.currentDemand, 0);
    const totalCapacity = productAnalysis.reduce((sum, p) => sum + p.totalCapacity, 0);
    const overallUtilization = (totalDemand / totalCapacity) * 100;
    const totalMachines = products.reduce((sum, p) => sum + p.machines, 0);
    const totalOperators = products.reduce((sum, p) => sum + p.operators, 0);
    
    // Aggregate forecast
    const aggregateForecast = Array.from({ length: planningMonths }, (_, i) => {
      const month = i + 1;
      let totalMonthDemand = 0;
      let totalMonthCapacity = 0;
      
      productAnalysis.forEach(p => {
        totalMonthDemand += p.forecast[i].demand;
        totalMonthCapacity += p.forecast[i].capacity;
      });
      
      return {
        month: `M${month}`,
        Demand: Math.round(totalMonthDemand),
        Capacity: Math.round(totalMonthCapacity),
        Utilization: (totalMonthDemand / totalMonthCapacity) * 100,
      };
    });
    
    // Find first month of capacity shortage
    const shortageMonth = aggregateForecast.findIndex(f => f.Demand > f.Capacity) + 1;
    
    // Recommendations
    const recommendations: string[] = [];
    
    if (overallUtilization > 90) {
      recommendations.push("Critical: Current utilization exceeds 90%. Consider immediate capacity expansion.");
    } else if (overallUtilization > 80) {
      recommendations.push("Warning: High utilization (>80%). Plan for capacity addition within 3-6 months.");
    }
    
    if (shortageMonth > 0 && shortageMonth <= 6) {
      recommendations.push(`Capacity shortage projected in ${shortageMonth} month(s). Prioritize expansion planning.`);
    }
    
    productAnalysis.forEach(p => {
      if (p.utilization > 95) {
        recommendations.push(`${p.name} is at critical capacity (${p.utilization.toFixed(0)}%). Add machines or shift.`);
      }
    });
    
    if (shiftsPerDay < 3 && overallUtilization > 75) {
      recommendations.push("Consider adding a third shift before investing in new equipment.");
    }
    
    return {
      productAnalysis,
      totalDemand,
      totalCapacity,
      overallUtilization,
      totalMachines,
      totalOperators,
      aggregateForecast,
      shortageMonth,
      recommendations,
    };
  }, [products, workingDays, shiftsPerDay, hoursPerShift, machineEfficiency, planningMonths]);
  
  const utilizationColor = (util: number) => {
    if (util >= 90) return "text-signal-red";
    if (util >= 75) return "text-yellow-400";
    return "text-green-400";
  };
  
  return (
    <>
      <Helmet>
        <title>Capacity Planning Matrix — Production Demand Forecasting & Resource Optimization</title>
        <meta 
          name="description" 
          content="Strategic production capacity analysis with demand forecasting and resource allocation optimization. Plan shifts, machines, and investments." 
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
                  <Factory className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Manufacturing</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">Capacity Planning Matrix</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                Strategic production capacity analysis with demand forecasting, resource allocation optimization, 
                and investment planning recommendations.
              </p>
            </div>
          </section>

          {/* Dashboard */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Utilization</span>
                  <motion.span 
                    className={`text-3xl font-bold ${utilizationColor(analysis.overallUtilization)}`}
                    key={analysis.overallUtilization}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                  >
                    {analysis.overallUtilization.toFixed(0)}%
                  </motion.span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Total Demand</span>
                  <span className="text-3xl font-bold text-neural-gold">
                    {(analysis.totalDemand / 1000).toFixed(1)}K
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Total Capacity</span>
                  <span className="text-3xl font-bold text-foreground">
                    {(analysis.totalCapacity / 1000).toFixed(1)}K
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Machines</span>
                  <span className="text-3xl font-bold text-crown-gold">
                    {analysis.totalMachines}
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Shortage In</span>
                  <span className={`text-3xl font-bold ${analysis.shortageMonth > 0 ? 'text-signal-red' : 'text-green-400'}`}>
                    {analysis.shortageMonth > 0 ? `${analysis.shortageMonth}M` : '—'}
                  </span>
                </GlassCard>
              </div>

              {/* Parameters & Chart Row */}
              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                {/* Parameters */}
                <GlassCard variant="gold" className="p-6">
                  <GoldHalo size="sm" className="top-0 right-0" />
                  <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-neural-gold" />
                    Production Parameters
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Working Days/Month</Label>
                        <Input
                          type="number"
                          value={workingDays}
                          onChange={(e) => setWorkingDays(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Shifts/Day</Label>
                        <Select value={shiftsPerDay.toString()} onValueChange={(v) => setShiftsPerDay(Number(v))}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20 h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Shift</SelectItem>
                            <SelectItem value="2">2 Shifts</SelectItem>
                            <SelectItem value="3">3 Shifts</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Hours/Shift</Label>
                        <Input
                          type="number"
                          value={hoursPerShift}
                          onChange={(e) => setHoursPerShift(Number(e.target.value))}
                          className="bg-arc-black/50 border-neural-gold/20 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Planning Horizon</Label>
                        <Select value={planningMonths.toString()} onValueChange={(v) => setPlanningMonths(Number(v))}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20 h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="6">6 Months</SelectItem>
                            <SelectItem value="12">12 Months</SelectItem>
                            <SelectItem value="18">18 Months</SelectItem>
                            <SelectItem value="24">24 Months</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground mb-2 block">
                        Machine Efficiency: {machineEfficiency[0]}%
                      </Label>
                      <Slider
                        value={machineEfficiency}
                        onValueChange={setMachineEfficiency}
                        min={50}
                        max={100}
                        step={5}
                        className="[&_[role=slider]]:bg-neural-gold"
                      />
                    </div>
                  </div>
                  
                  {/* Recommendations */}
                  {analysis.recommendations.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-neural-gold/10">
                      <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-neural-gold" />
                        AI Recommendations
                      </h4>
                      <ul className="space-y-2">
                        {analysis.recommendations.map((rec, i) => (
                          <li key={i} className="flex gap-2 text-xs">
                            <AlertTriangle className="w-3 h-3 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </GlassCard>

                {/* Demand vs Capacity Chart */}
                <div className="lg:col-span-2">
                  <GlassCard variant="gold" className="p-6 h-full">
                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-neural-gold" />
                      Demand vs Capacity Forecast
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <ComposedChart data={analysis.aggregateForecast}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(47 98% 50% / 0.1)" />
                        <XAxis 
                          dataKey="month" 
                          tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        />
                        <YAxis 
                          yAxisId="left"
                          tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                          label={{ value: 'Units', angle: -90, position: 'insideLeft', fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        />
                        <YAxis 
                          yAxisId="right"
                          orientation="right"
                          tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                          domain={[0, 120]}
                          label={{ value: 'Util %', angle: 90, position: 'insideRight', fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(220 20% 10%)', 
                            border: '1px solid hsl(47 98% 50% / 0.3)',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="Capacity"
                          fill="#22c55e"
                          fillOpacity={0.1}
                          stroke="#22c55e"
                          strokeWidth={2}
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="Demand"
                          stroke="#D4AF37"
                          strokeWidth={3}
                          dot={{ fill: '#D4AF37', strokeWidth: 0 }}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="Utilization"
                          stroke="#ef4444"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </GlassCard>
                </div>
              </div>

              {/* Product Lines */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-neural-gold" />
                    Product Line Capacity
                  </h3>
                  <Button onClick={addProduct} className="bg-neural-gold/20 text-neural-gold hover:bg-neural-gold/30">
                    <Plus className="w-4 h-4 mr-2" /> Add Product Line
                  </Button>
                </div>

                {analysis.productAnalysis.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <GlassCard 
                      variant={product.utilization > 90 ? "gold" : "default"} 
                      className={`p-6 ${product.utilization > 90 ? 'ring-2 ring-signal-red/50' : ''}`}
                    >
                      <div className="grid lg:grid-cols-5 gap-6">
                        {/* Product Info */}
                        <div>
                          <Input
                            value={product.name}
                            onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                            className="bg-transparent border-none text-lg font-bold p-0 h-auto focus:ring-0 mb-2"
                          />
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-muted-foreground">Demand/Month</Label>
                              <Input
                                type="number"
                                value={product.currentDemand}
                                onChange={(e) => updateProduct(product.id, 'currentDemand', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Growth %</Label>
                              <Input
                                type="number"
                                value={product.demandGrowth}
                                onChange={(e) => updateProduct(product.id, 'demandGrowth', Number(e.target.value))}
                                className="bg-arc-black/50 border-neural-gold/20 h-8"
                              />
                            </div>
                          </div>
                        </div>
                        
                        {/* Production Parameters */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs text-muted-foreground">Cycle Time (min)</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={product.cycleTime}
                              onChange={(e) => updateProduct(product.id, 'cycleTime', Number(e.target.value))}
                              className="bg-arc-black/50 border-neural-gold/20 h-8"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">Setup (min)</Label>
                            <Input
                              type="number"
                              value={product.setupTime}
                              onChange={(e) => updateProduct(product.id, 'setupTime', Number(e.target.value))}
                              className="bg-arc-black/50 border-neural-gold/20 h-8"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">Batch Size</Label>
                            <Input
                              type="number"
                              value={product.batchSize}
                              onChange={(e) => updateProduct(product.id, 'batchSize', Number(e.target.value))}
                              className="bg-arc-black/50 border-neural-gold/20 h-8"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">Machines</Label>
                            <Input
                              type="number"
                              value={product.machines}
                              onChange={(e) => updateProduct(product.id, 'machines', Number(e.target.value))}
                              className="bg-arc-black/50 border-neural-gold/20 h-8"
                            />
                          </div>
                        </div>
                        
                        {/* Capacity Metrics */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                            <span className="text-xs text-muted-foreground block">Capacity</span>
                            <span className="text-lg font-bold text-foreground">
                              {product.totalCapacity.toLocaleString()}
                            </span>
                          </div>
                          <div className="p-3 rounded-lg bg-arc-black/50 border border-neural-gold/10">
                            <span className="text-xs text-muted-foreground block">Utilization</span>
                            <span className={`text-lg font-bold ${utilizationColor(product.utilization)}`}>
                              {product.utilization.toFixed(0)}%
                            </span>
                          </div>
                        </div>
                        
                        {/* Mini Chart */}
                        <div>
                          <ResponsiveContainer width="100%" height={80}>
                            <LineChart data={product.forecast.slice(0, 6)}>
                              <Line 
                                type="monotone" 
                                dataKey="demand" 
                                stroke="#D4AF37" 
                                strokeWidth={2}
                                dot={false}
                              />
                              <Line 
                                type="monotone" 
                                dataKey="capacity" 
                                stroke="#22c55e" 
                                strokeWidth={1}
                                strokeDasharray="3 3"
                                dot={false}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Now</span>
                            <span>6 Months</span>
                          </div>
                        </div>
                        
                        {/* Status & Actions */}
                        <div>
                          <div className={`p-3 rounded-xl border ${
                            product.utilization > 90 ? 'bg-signal-red/10 border-signal-red/30' :
                            product.utilization > 75 ? 'bg-yellow-500/10 border-yellow-500/30' :
                            'bg-green-500/10 border-green-500/30'
                          }`}>
                            <span className={`text-sm font-bold ${
                              product.utilization > 90 ? 'text-signal-red' :
                              product.utilization > 75 ? 'text-yellow-400' :
                              'text-green-400'
                            }`}>
                              {product.utilization > 90 ? 'Critical Capacity' :
                               product.utilization > 75 ? 'High Utilization' :
                               'Healthy Capacity'}
                            </span>
                            <p className="text-xs text-muted-foreground mt-1">
                              {product.surplus > 0 
                                ? `Surplus: ${product.surplus.toLocaleString()} units`
                                : `Deficit: ${Math.abs(product.surplus).toLocaleString()} units`}
                            </p>
                            {product.capacityExceededMonth && (
                              <p className="text-xs text-signal-red mt-1">
                                Capacity exceeded in month {product.capacityExceededMonth}
                              </p>
                            )}
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeProduct(product.id)}
                            className="mt-2 text-signal-red hover:bg-signal-red/20 w-full"
                            disabled={products.length <= 1}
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

export default CapacityPlanner;
