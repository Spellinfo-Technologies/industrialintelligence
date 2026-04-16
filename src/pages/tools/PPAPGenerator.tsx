import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Zap,
  FileCheck,
  CheckCircle,
  Circle,
  AlertTriangle,
  Download,
  ClipboardList,
  BarChart3,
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
import { Checkbox } from "@/components/ui/checkbox";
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
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface PPAPElement {
  id: number;
  name: string;
  description: string;
  level1: boolean;
  level2: boolean;
  level3: boolean;
  level4: boolean;
  level5: boolean;
  completed: boolean;
  notes: string;
}

const ppapElements: PPAPElement[] = [
  { id: 1, name: "Design Records", description: "Customer drawing & specifications", level1: true, level2: true, level3: true, level4: true, level5: true, completed: false, notes: "" },
  { id: 2, name: "Engineering Change Documents", description: "Authorized changes not yet in drawing", level1: true, level2: true, level3: true, level4: true, level5: true, completed: false, notes: "" },
  { id: 3, name: "Customer Engineering Approval", description: "If required by customer", level1: false, level2: false, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 4, name: "Design FMEA", description: "Product FMEA if design responsible", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 5, name: "Process Flow Diagram", description: "Complete process flow", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 6, name: "Process FMEA", description: "Risk analysis of manufacturing process", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 7, name: "Control Plan", description: "System for controlling parts & processes", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 8, name: "MSA Studies", description: "Measurement system analysis", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 9, name: "Dimensional Results", description: "Measurement of all dimensions", level1: true, level2: true, level3: true, level4: true, level5: true, completed: false, notes: "" },
  { id: 10, name: "Material/Performance Test Results", description: "Testing per design specification", level1: true, level2: true, level3: true, level4: true, level5: true, completed: false, notes: "" },
  { id: 11, name: "Initial Process Study", description: "SPC data on critical characteristics", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 12, name: "Qualified Laboratory Documentation", description: "Lab scope and certification", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 13, name: "Appearance Approval Report", description: "If part has appearance requirements", level1: false, level2: false, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 14, name: "Sample Production Parts", description: "Parts from production run", level1: false, level2: true, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 15, name: "Master Sample", description: "Retained approved sample", level1: false, level2: false, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 16, name: "Checking Aids", description: "Fixtures and gauges used", level1: false, level2: false, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 17, name: "Customer-Specific Requirements", description: "Additional customer mandates", level1: false, level2: false, level3: true, level4: false, level5: true, completed: false, notes: "" },
  { id: 18, name: "Part Submission Warrant (PSW)", description: "Final approval document", level1: true, level2: true, level3: true, level4: true, level5: true, completed: false, notes: "" },
];

const submissionReasons = [
  "Initial Submission",
  "Engineering Change(s)",
  "Tooling Transfer/Replacement",
  "Correction of Discrepancy",
  "Tooling Inactive > 1 Year",
  "Sub-supplier Change",
  "Material Source Change",
  "Part Number Change",
  "Process/Method Change",
];

const PPAPGenerator = () => {
  const [partNumber, setPartNumber] = useState("");
  const [partName, setPartName] = useState("");
  const [customer, setCustomer] = useState("");
  const [submissionLevel, setSubmissionLevel] = useState<string>("3");
  const [submissionReason, setSubmissionReason] = useState<string>(submissionReasons[0]);
  const [elements, setElements] = useState(ppapElements);
  
  const toggleElement = (id: number) => {
    setElements(elements.map(el => 
      el.id === id ? { ...el, completed: !el.completed } : el
    ));
  };
  
  const updateNotes = (id: number, notes: string) => {
    setElements(elements.map(el => 
      el.id === id ? { ...el, notes } : el
    ));
  };
  
  const level = parseInt(submissionLevel);
  const levelKey = `level${level}` as keyof PPAPElement;
  
  const analysis = useMemo(() => {
    const requiredElements = elements.filter(el => el[levelKey] === true);
    const completedElements = requiredElements.filter(el => el.completed);
    const progress = requiredElements.length > 0 
      ? (completedElements.length / requiredElements.length) * 100 
      : 0;
    
    return {
      required: requiredElements.length,
      completed: completedElements.length,
      pending: requiredElements.length - completedElements.length,
      progress,
      isComplete: completedElements.length === requiredElements.length,
    };
  }, [elements, levelKey]);
  
  const pieData = [
    { name: "Completed", value: analysis.completed, color: "#22c55e" },
    { name: "Pending", value: analysis.pending, color: "#ef4444" },
  ];
  
  const progressData = [
    { name: "Progress", value: analysis.progress, fill: "#D4AF37" },
  ];
  
  return (
    <>
      <Helmet>
        <title>PPAP Document Generator — Production Part Approval Process Checklist</title>
        <meta 
          name="description" 
          content="AIAG-compliant PPAP document generator with all 18 elements. Track submission levels, generate checklists, and ensure automotive supplier compliance." 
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
                  <Zap className="w-7 h-7 text-neural-gold" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-neural-gold block mb-1">Automotive</span>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">PPAP Document Generator</h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                AIAG-compliant Production Part Approval Process documentation with all 18 elements. 
                Track submission requirements and generate compliance checklists.
              </p>
            </div>
          </section>

          {/* Main Content */}
          <section className="relative py-8">
            <div className="container px-4 md:px-6 lg:px-8">
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Part Info & Progress */}
                <div className="space-y-6">
                  <GlassCard variant="gold" className="p-6">
                    <GoldHalo size="sm" className="top-0 right-0" />
                    <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-neural-gold" />
                      Part Information
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Part Number</Label>
                        <Input
                          value={partNumber}
                          onChange={(e) => setPartNumber(e.target.value)}
                          placeholder="e.g., ABC-12345"
                          className="bg-arc-black/50 border-neural-gold/20"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Part Name</Label>
                        <Input
                          value={partName}
                          onChange={(e) => setPartName(e.target.value)}
                          placeholder="e.g., Brake Caliper Housing"
                          className="bg-arc-black/50 border-neural-gold/20"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Customer</Label>
                        <Input
                          value={customer}
                          onChange={(e) => setCustomer(e.target.value)}
                          placeholder="e.g., Ford Motor Company"
                          className="bg-arc-black/50 border-neural-gold/20"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Submission Level</Label>
                        <Select value={submissionLevel} onValueChange={setSubmissionLevel}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Level 1 - Warrant Only</SelectItem>
                            <SelectItem value="2">Level 2 - Limited Documents</SelectItem>
                            <SelectItem value="3">Level 3 - Full Submission (Default)</SelectItem>
                            <SelectItem value="4">Level 4 - Reduced (Customer Defined)</SelectItem>
                            <SelectItem value="5">Level 5 - Full with Samples</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Submission Reason</Label>
                        <Select value={submissionReason} onValueChange={setSubmissionReason}>
                          <SelectTrigger className="bg-arc-black/50 border-neural-gold/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {submissionReasons.map(reason => (
                              <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </GlassCard>

                  {/* Progress Chart */}
                  <GlassCard variant="gold" className="p-6">
                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-neural-gold" />
                      Submission Progress
                    </h3>
                    
                    <div className="flex justify-center mb-4">
                      <ResponsiveContainer width={200} height={200}>
                        <RadialBarChart 
                          cx="50%" 
                          cy="50%" 
                          innerRadius="60%" 
                          outerRadius="100%" 
                          data={progressData} 
                          startAngle={90} 
                          endAngle={-270}
                        >
                          <RadialBar
                            background={{ fill: 'hsl(220 20% 15%)' }}
                            dataKey="value"
                            cornerRadius={10}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="text-center">
                      <motion.span 
                        className="text-4xl font-bold text-neural-gold"
                        key={analysis.progress}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                      >
                        {analysis.progress.toFixed(0)}%
                      </motion.span>
                      <p className="text-sm text-muted-foreground mt-1">
                        {analysis.completed} of {analysis.required} elements complete
                      </p>
                    </div>
                    
                    <div className="mt-6">
                      <ResponsiveContainer width="100%" height={40}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            outerRadius={18}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex justify-center gap-6 text-xs text-muted-foreground mt-2">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-green-500" /> Completed ({analysis.completed})
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-signal-red" /> Pending ({analysis.pending})
                        </span>
                      </div>
                    </div>
                    
                    {analysis.isComplete && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30"
                      >
                        <div className="flex items-center gap-2 text-green-400">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-bold">Ready for Submission!</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          All required elements for Level {submissionLevel} are complete.
                        </p>
                      </motion.div>
                    )}
                  </GlassCard>
                </div>

                {/* Right Column - Elements Checklist */}
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                      <ClipboardList className="w-5 h-5 text-neural-gold" />
                      PPAP Elements (Level {submissionLevel})
                    </h3>
                    <Button className="bg-neural-gold/20 text-neural-gold hover:bg-neural-gold/30">
                      <Download className="w-4 h-4 mr-2" /> Export Checklist
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {elements.map((element, index) => {
                      const isRequired = element[levelKey] === true;
                      
                      return (
                        <motion.div
                          key={element.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03 }}
                        >
                          <GlassCard 
                            variant={element.completed && isRequired ? "gold" : "default"} 
                            className={`p-4 ${!isRequired ? 'opacity-40' : ''} ${element.completed && isRequired ? 'ring-1 ring-green-500/30' : ''}`}
                          >
                            <div className="flex items-start gap-4">
                              <div className="flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-neural-gold/10 flex items-center justify-center text-sm font-bold text-neural-gold">
                                  {element.id}
                                </span>
                                {isRequired ? (
                                  <Checkbox
                                    checked={element.completed}
                                    onCheckedChange={() => toggleElement(element.id)}
                                    className="border-neural-gold/50 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                                  />
                                ) : (
                                  <Circle className="w-4 h-4 text-muted-foreground/30" />
                                )}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className={`font-medium ${element.completed && isRequired ? 'text-green-400' : 'text-foreground'}`}>
                                    {element.name}
                                  </h4>
                                  {!isRequired && (
                                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                      Not Required
                                    </span>
                                  )}
                                  {isRequired && !element.completed && (
                                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-signal-red/20 text-signal-red border border-signal-red/30">
                                      Required
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground">{element.description}</p>
                                
                                {isRequired && (
                                  <div className="mt-2">
                                    <Input
                                      value={element.notes}
                                      onChange={(e) => updateNotes(element.id, e.target.value)}
                                      placeholder="Add notes or document reference..."
                                      className="bg-arc-black/30 border-neural-gold/10 text-sm h-8"
                                    />
                                  </div>
                                )}
                              </div>
                              
                              {element.completed && isRequired && (
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                              )}
                            </div>
                          </GlassCard>
                        </motion.div>
                      );
                    })}
                  </div>
                  
                  {/* Level Reference */}
                  <GlassCard variant="default" className="mt-8 p-6">
                    <h4 className="text-lg font-bold text-foreground mb-4">Submission Level Reference</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-neural-gold/20">
                            <th className="text-left py-2 text-muted-foreground">Level</th>
                            <th className="text-left py-2 text-muted-foreground">Description</th>
                            <th className="text-center py-2 text-muted-foreground">Required Elements</th>
                          </tr>
                        </thead>
                        <tbody className="text-foreground">
                          <tr className={`border-b border-neural-gold/10 ${level === 1 ? 'bg-neural-gold/5' : ''}`}>
                            <td className="py-2 font-medium">Level 1</td>
                            <td className="py-2">Warrant (PSW) only submitted</td>
                            <td className="text-center py-2">{elements.filter(e => e.level1).length}</td>
                          </tr>
                          <tr className={`border-b border-neural-gold/10 ${level === 2 ? 'bg-neural-gold/5' : ''}`}>
                            <td className="py-2 font-medium">Level 2</td>
                            <td className="py-2">Warrant with product samples & limited data</td>
                            <td className="text-center py-2">{elements.filter(e => e.level2).length}</td>
                          </tr>
                          <tr className={`border-b border-neural-gold/10 ${level === 3 ? 'bg-neural-gold/5' : ''}`}>
                            <td className="py-2 font-medium">Level 3</td>
                            <td className="py-2">Warrant with product samples & complete data (Default)</td>
                            <td className="text-center py-2">{elements.filter(e => e.level3).length}</td>
                          </tr>
                          <tr className={`border-b border-neural-gold/10 ${level === 4 ? 'bg-neural-gold/5' : ''}`}>
                            <td className="py-2 font-medium">Level 4</td>
                            <td className="py-2">Warrant & customer-defined requirements</td>
                            <td className="text-center py-2">{elements.filter(e => e.level4).length}</td>
                          </tr>
                          <tr className={level === 5 ? 'bg-neural-gold/5' : ''}>
                            <td className="py-2 font-medium">Level 5</td>
                            <td className="py-2">Warrant with product samples & complete data at supplier</td>
                            <td className="text-center py-2">{elements.filter(e => e.level5).length}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </GlassCard>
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

export default PPAPGenerator;
