import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Shield,
  AlertTriangle,
  Plus,
  Trash2,
  TrendingDown,
  Target,
  Zap,
  ChevronDown,
  ChevronUp,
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface FMEAItem {
  id: string;
  processStep: string;
  potentialFailure: string;
  potentialEffect: string;
  severity: number;
  potentialCause: string;
  occurrence: number;
  currentControls: string;
  detection: number;
  recommendedAction: string;
  responsibility: string;
  targetDate: string;
  actionsTaken: string;
  newSeverity: number;
  newOccurrence: number;
  newDetection: number;
}

const severityGuide = [
  { value: 1, label: "None", description: "No effect" },
  { value: 2, label: "Very Minor", description: "Slight inconvenience" },
  { value: 3, label: "Minor", description: "Minor nuisance" },
  { value: 4, label: "Low", description: "Slight degradation" },
  { value: 5, label: "Moderate", description: "100% product needs rework" },
  { value: 6, label: "Significant", description: "Portion scrapped" },
  { value: 7, label: "Major", description: "High disruption" },
  { value: 8, label: "Extreme", description: "Safety issue with warning" },
  { value: 9, label: "Critical", description: "Safety without warning" },
  { value: 10, label: "Hazardous", description: "Catastrophic failure" },
];

const occurrenceGuide = [
  { value: 1, label: "Almost Never", description: "<1 in 1,500,000" },
  { value: 2, label: "Remote", description: "1 in 150,000" },
  { value: 3, label: "Very Low", description: "1 in 15,000" },
  { value: 4, label: "Low", description: "1 in 2,000" },
  { value: 5, label: "Occasional", description: "1 in 400" },
  { value: 6, label: "Medium", description: "1 in 80" },
  { value: 7, label: "Moderately High", description: "1 in 20" },
  { value: 8, label: "High", description: "1 in 8" },
  { value: 9, label: "Very High", description: "1 in 3" },
  { value: 10, label: "Almost Certain", description: ">1 in 2" },
];

const detectionGuide = [
  { value: 1, label: "Almost Certain", description: "Controls will detect" },
  { value: 2, label: "Very High", description: "High probability" },
  { value: 3, label: "High", description: "Good chance" },
  { value: 4, label: "Moderately High", description: "Moderate chance" },
  { value: 5, label: "Medium", description: "50% chance" },
  { value: 6, label: "Low", description: "Low probability" },
  { value: 7, label: "Very Low", description: "Very low chance" },
  { value: 8, label: "Remote", description: "Remote chance" },
  { value: 9, label: "Very Remote", description: "Almost impossible" },
  { value: 10, label: "Impossible", description: "No controls" },
];

const defaultItem: Omit<FMEAItem, 'id'> = {
  processStep: "",
  potentialFailure: "",
  potentialEffect: "",
  severity: 5,
  potentialCause: "",
  occurrence: 5,
  currentControls: "",
  detection: 5,
  recommendedAction: "",
  responsibility: "",
  targetDate: "",
  actionsTaken: "",
  newSeverity: 5,
  newOccurrence: 5,
  newDetection: 5,
};

const getRPNColor = (rpn: number) => {
  if (rpn >= 200) return "text-signal-red";
  if (rpn >= 120) return "text-orange-400";
  if (rpn >= 80) return "text-yellow-400";
  return "text-green-400";
};

const getRPNBg = (rpn: number) => {
  if (rpn >= 200) return "bg-signal-red/20 border-signal-red/40";
  if (rpn >= 120) return "bg-orange-500/20 border-orange-500/40";
  if (rpn >= 80) return "bg-yellow-500/20 border-yellow-500/40";
  return "bg-green-500/20 border-green-500/40";
};

const FMEACalculator = () => {
  const [items, setItems] = useState<FMEAItem[]>([
    { id: "1", ...defaultItem, processStep: "Material Receiving", potentialFailure: "Wrong material delivered", potentialEffect: "Product defects", potentialCause: "Supplier error", currentControls: "Incoming inspection" },
    { id: "2", ...defaultItem, processStep: "Assembly", potentialFailure: "Misalignment", potentialEffect: "Poor fit", severity: 7, potentialCause: "Operator error", occurrence: 4, currentControls: "Visual check", detection: 6 },
  ]);
  const [expandedId, setExpandedId] = useState<string | null>("1");
  
  const addItem = () => {
    const newId = Date.now().toString();
    setItems([...items, { id: newId, ...defaultItem }]);
    setExpandedId(newId);
  };
  
  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(i => i.id !== id));
    }
  };
  
  const updateItem = (id: string, field: keyof FMEAItem, value: string | number) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };
  
  const analysis = useMemo(() => {
    const itemsWithRPN = items.map(item => ({
      ...item,
      rpn: item.severity * item.occurrence * item.detection,
      newRPN: item.newSeverity * item.newOccurrence * item.newDetection,
    }));
    
    // Sort by RPN descending
    const sorted = [...itemsWithRPN].sort((a, b) => b.rpn - a.rpn);
    
    // Risk distribution
    const riskDistribution = {
      critical: sorted.filter(i => i.rpn >= 200).length,
      high: sorted.filter(i => i.rpn >= 120 && i.rpn < 200).length,
      medium: sorted.filter(i => i.rpn >= 80 && i.rpn < 120).length,
      low: sorted.filter(i => i.rpn < 80).length,
    };
    
    const totalRPN = sorted.reduce((sum, i) => sum + i.rpn, 0);
    const totalNewRPN = sorted.reduce((sum, i) => sum + i.newRPN, 0);
    const avgRPN = totalRPN / sorted.length || 0;
    const riskReduction = totalRPN > 0 ? ((totalRPN - totalNewRPN) / totalRPN * 100) : 0;
    
    return { sorted, riskDistribution, totalRPN, totalNewRPN, avgRPN, riskReduction };
  }, [items]);
  
  const pieData = [
    { name: "Critical (≥200)", value: analysis.riskDistribution.critical, color: "#ef4444" },
    { name: "High (120-199)", value: analysis.riskDistribution.high, color: "#f97316" },
    { name: "Medium (80-119)", value: analysis.riskDistribution.medium, color: "#eab308" },
    { name: "Low (<80)", value: analysis.riskDistribution.low, color: "#22c55e" },
  ].filter(d => d.value > 0);
  
  const barData = analysis.sorted.slice(0, 8).map(item => ({
    name: item.processStep.substring(0, 15) || "Unnamed",
    RPN: item.rpn,
    "New RPN": item.newRPN,
  }));
  
  return (
    <>
      <Helmet>
        <title>FMEA Calculator — Failure Mode Effects Analysis with RPN Scoring</title>
        <meta 
          name="description" 
          content="Professional FMEA risk analysis tool with Severity, Occurrence, Detection scoring. Calculate RPN, prioritize risks, and track mitigation actions." 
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
                  <Shield className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Automotive</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">FMEA Risk Calculator</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                Failure Mode and Effects Analysis with Severity, Occurrence, and Detection scoring. 
                Calculate Risk Priority Numbers (RPN) and prioritize mitigation actions.
              </p>
            </div>
          </section>

          {/* Dashboard */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Total Failure Modes</span>
                  <motion.span 
                    className="text-3xl font-bold text-neural-gold"
                    key={items.length}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                  >
                    {items.length}
                  </motion.span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Average RPN</span>
                  <span className={`text-3xl font-bold ${getRPNColor(analysis.avgRPN)}`}>
                    {analysis.avgRPN.toFixed(0)}
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Critical Risks</span>
                  <span className="text-3xl font-bold text-signal-red">
                    {analysis.riskDistribution.critical}
                  </span>
                </GlassCard>
                <GlassCard variant="gold" className="p-4">
                  <span className="text-xs text-muted-foreground block mb-1">Risk Reduction</span>
                  <span className="text-3xl font-bold text-green-400">
                    {analysis.riskReduction.toFixed(0)}%
                  </span>
                </GlassCard>
              </div>

              {/* Charts Row */}
              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <GlassCard variant="gold" className="p-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Target className="w-5 h-5 text-neural-gold" />
                    Risk Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => `${value}`}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(220 20% 10%)', 
                          border: '1px solid hsl(47 98% 50% / 0.3)',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </GlassCard>

                <GlassCard variant="gold" className="p-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-neural-gold" />
                    RPN Before vs After Actions
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(47 98% 50% / 0.1)" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis tick={{ fill: 'hsl(47 98% 50% / 0.7)', fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(220 20% 10%)', 
                          border: '1px solid hsl(47 98% 50% / 0.3)',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="RPN" fill="#ef4444" name="Current RPN" />
                      <Bar dataKey="New RPN" fill="#22c55e" name="After Actions" />
                    </BarChart>
                  </ResponsiveContainer>
                </GlassCard>
              </div>

              {/* FMEA Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-neural-gold" />
                    Failure Mode Analysis
                  </h3>
                  <Button onClick={addItem} className="bg-neural-gold/20 text-neural-gold hover:bg-neural-gold/30">
                    <Plus className="w-4 h-4 mr-2" /> Add Failure Mode
                  </Button>
                </div>

                <AnimatePresence>
                  {analysis.sorted.map((item, index) => {
                    const rpn = item.rpn;
                    const isExpanded = expandedId === item.id;
                    
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <GlassCard variant={rpn >= 200 ? "gold" : "default"} className={`overflow-hidden ${rpn >= 200 ? 'ring-2 ring-signal-red/50' : ''}`}>
                          {/* Header Row */}
                          <div 
                            className="p-4 flex items-center gap-4 cursor-pointer"
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg border ${getRPNBg(rpn)}`}>
                              <span className={getRPNColor(rpn)}>{rpn}</span>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <Input
                                value={item.processStep}
                                onChange={(e) => updateItem(item.id, 'processStep', e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="Process Step"
                                className="bg-transparent border-none text-lg font-medium p-0 h-auto focus:ring-0"
                              />
                              <p className="text-sm text-muted-foreground truncate">{item.potentialFailure || "Define failure mode..."}</p>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <div className="text-center">
                                <span className="text-xs text-muted-foreground block">S</span>
                                <span className="text-lg font-bold text-foreground">{item.severity}</span>
                              </div>
                              <span className="text-muted-foreground">×</span>
                              <div className="text-center">
                                <span className="text-xs text-muted-foreground block">O</span>
                                <span className="text-lg font-bold text-foreground">{item.occurrence}</span>
                              </div>
                              <span className="text-muted-foreground">×</span>
                              <div className="text-center">
                                <span className="text-xs text-muted-foreground block">D</span>
                                <span className="text-lg font-bold text-foreground">{item.detection}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                                className="text-signal-red hover:bg-signal-red/20"
                                disabled={items.length <= 1}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                            </div>
                          </div>
                          
                          {/* Expanded Content */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="border-t border-neural-gold/10"
                              >
                                <div className="p-6 space-y-6">
                                  {/* Failure Details */}
                                  <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Potential Failure Mode</Label>
                                      <Textarea
                                        value={item.potentialFailure}
                                        onChange={(e) => updateItem(item.id, 'potentialFailure', e.target.value)}
                                        placeholder="What could go wrong?"
                                        className="bg-arc-black/50 border-neural-gold/20 min-h-[80px]"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Potential Effect</Label>
                                      <Textarea
                                        value={item.potentialEffect}
                                        onChange={(e) => updateItem(item.id, 'potentialEffect', e.target.value)}
                                        placeholder="Impact on customer/process"
                                        className="bg-arc-black/50 border-neural-gold/20 min-h-[80px]"
                                      />
                                    </div>
                                  </div>
                                  
                                  {/* S-O-D Scores */}
                                  <div className="grid md:grid-cols-3 gap-4">
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Severity (1-10)</Label>
                                      <Select 
                                        value={item.severity.toString()} 
                                        onValueChange={(v) => updateItem(item.id, 'severity', parseInt(v))}
                                      >
                                        <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {severityGuide.map(s => (
                                            <SelectItem key={s.value} value={s.value.toString()}>
                                              {s.value} - {s.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {severityGuide.find(s => s.value === item.severity)?.description}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Occurrence (1-10)</Label>
                                      <Select 
                                        value={item.occurrence.toString()} 
                                        onValueChange={(v) => updateItem(item.id, 'occurrence', parseInt(v))}
                                      >
                                        <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {occurrenceGuide.map(o => (
                                            <SelectItem key={o.value} value={o.value.toString()}>
                                              {o.value} - {o.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {occurrenceGuide.find(o => o.value === item.occurrence)?.description}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Detection (1-10)</Label>
                                      <Select 
                                        value={item.detection.toString()} 
                                        onValueChange={(v) => updateItem(item.id, 'detection', parseInt(v))}
                                      >
                                        <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {detectionGuide.map(d => (
                                            <SelectItem key={d.value} value={d.value.toString()}>
                                              {d.value} - {d.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {detectionGuide.find(d => d.value === item.detection)?.description}
                                      </p>
                                    </div>
                                  </div>
                                  
                                  {/* Cause & Controls */}
                                  <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Potential Cause</Label>
                                      <Textarea
                                        value={item.potentialCause}
                                        onChange={(e) => updateItem(item.id, 'potentialCause', e.target.value)}
                                        placeholder="Root cause of failure"
                                        className="bg-arc-black/50 border-neural-gold/20"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-sm text-muted-foreground mb-2 block">Current Controls</Label>
                                      <Textarea
                                        value={item.currentControls}
                                        onChange={(e) => updateItem(item.id, 'currentControls', e.target.value)}
                                        placeholder="Existing prevention/detection"
                                        className="bg-arc-black/50 border-neural-gold/20"
                                      />
                                    </div>
                                  </div>
                                  
                                  {/* Actions */}
                                  <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/20">
                                    <h4 className="text-sm font-bold text-green-400 mb-4 flex items-center gap-2">
                                      <Zap className="w-4 h-4" />
                                      Recommended Actions & New RPN
                                    </h4>
                                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                                      <div>
                                        <Label className="text-sm text-muted-foreground mb-2 block">Recommended Action</Label>
                                        <Textarea
                                          value={item.recommendedAction}
                                          onChange={(e) => updateItem(item.id, 'recommendedAction', e.target.value)}
                                          placeholder="Mitigation action"
                                          className="bg-arc-black/50 border-green-500/20"
                                        />
                                      </div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <Label className="text-sm text-muted-foreground mb-2 block">Responsibility</Label>
                                          <Input
                                            value={item.responsibility}
                                            onChange={(e) => updateItem(item.id, 'responsibility', e.target.value)}
                                            placeholder="Owner"
                                            className="bg-arc-black/50 border-green-500/20"
                                          />
                                        </div>
                                        <div>
                                          <Label className="text-sm text-muted-foreground mb-2 block">Target Date</Label>
                                          <Input
                                            type="date"
                                            value={item.targetDate}
                                            onChange={(e) => updateItem(item.id, 'targetDate', e.target.value)}
                                            className="bg-arc-black/50 border-green-500/20"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-4 gap-3">
                                      <div>
                                        <Label className="text-xs text-muted-foreground mb-1 block">New Severity</Label>
                                        <Select 
                                          value={item.newSeverity.toString()} 
                                          onValueChange={(v) => updateItem(item.id, 'newSeverity', parseInt(v))}
                                        >
                                          <SelectTrigger className="bg-arc-black/50 border-green-500/20 h-9">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                              <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <Label className="text-xs text-muted-foreground mb-1 block">New Occurrence</Label>
                                        <Select 
                                          value={item.newOccurrence.toString()} 
                                          onValueChange={(v) => updateItem(item.id, 'newOccurrence', parseInt(v))}
                                        >
                                          <SelectTrigger className="bg-arc-black/50 border-green-500/20 h-9">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                              <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <Label className="text-xs text-muted-foreground mb-1 block">New Detection</Label>
                                        <Select 
                                          value={item.newDetection.toString()} 
                                          onValueChange={(v) => updateItem(item.id, 'newDetection', parseInt(v))}
                                        >
                                          <SelectTrigger className="bg-arc-black/50 border-green-500/20 h-9">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                              <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <Label className="text-xs text-muted-foreground mb-1 block">New RPN</Label>
                                        <div className={`h-9 rounded-md flex items-center justify-center font-bold ${getRPNBg(item.newSeverity * item.newOccurrence * item.newDetection)} border`}>
                                          <span className={getRPNColor(item.newSeverity * item.newOccurrence * item.newDetection)}>
                                            {item.newSeverity * item.newOccurrence * item.newDetection}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </GlassCard>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default FMEACalculator;
