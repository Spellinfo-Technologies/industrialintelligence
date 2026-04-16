import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { Calendar, TrendingUp, TrendingDown, Clock, AlertTriangle } from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";

// Mock historical OEE data (last 7 days)
const generateOEEHistory = () => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map(day => ({
        day,
        availability: 85 + Math.random() * 12,
        performance: 78 + Math.random() * 15,
        quality: 95 + Math.random() * 4,
        oee: 0,
    })).map(d => ({
        ...d,
        oee: (d.availability * d.performance * d.quality) / 10000,
    }));
};

// Mock downtime data
const generateDowntimeData = () => [
    { reason: "Scheduled Maintenance", hours: 8, color: "#3B82F6" },
    { reason: "Reel Change", hours: 4.5, color: "#F59E0B" },
    { reason: "Operator Break", hours: 3, color: "#8B5CF6" },
    { reason: "Material Shortage", hours: 2, color: "#EF4444" },
    { reason: "Technical Issue", hours: 1.5, color: "#EC4899" },
    { reason: "Quality Check", hours: 1, color: "#10B981" },
];

// Mock shift-wise production
const generateShiftData = () => [
    { shift: "Day (6AM-2PM)", production: 4500, target: 5000, efficiency: 90 },
    { shift: "Evening (2PM-10PM)", production: 4200, target: 5000, efficiency: 84 },
    { shift: "Night (10PM-6AM)", production: 3800, target: 4500, efficiency: 84 },
];

interface OEEAnalyticsProps {
    machineId: string;
    machineName: string;
}

export const OEEAnalyticsPanel = ({ machineId, machineName }: OEEAnalyticsProps) => {
    const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("7d");
    const oeeHistory = generateOEEHistory();
    const downtimeData = generateDowntimeData();
    const shiftData = generateShiftData();

    const totalDowntime = downtimeData.reduce((sum, d) => sum + d.hours, 0);

    return (
        <div className="space-y-6">
            {/* Time Range Selector */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-neural-gold" />
                    OEE Analytics — {machineName}
                </h3>
                <div className="flex gap-2">
                    {(["7d", "30d", "90d"] as const).map(range => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${timeRange === range
                                    ? "bg-neural-gold text-arc-black"
                                    : "bg-white/5 text-muted-foreground hover:bg-white/10"
                                }`}
                        >
                            {range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : "90 Days"}
                        </button>
                    ))}
                </div>
            </div>

            {/* OEE Trend Chart */}
            <GlassCard variant="default" className="p-4">
                <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neural-gold" />
                    OEE Trend (A × P × Q)
                </h4>
                <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={oeeHistory}>
                        <defs>
                            <linearGradient id="oeeGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="availGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                        <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} domain={[60, 100]} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "rgba(10,10,10,0.95)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "8px",
                            }}
                            labelStyle={{ color: "#fff" }}
                        />
                        <Legend />
                        <Area
                            type="monotone"
                            dataKey="oee"
                            name="Overall OEE"
                            stroke="#D4AF37"
                            strokeWidth={3}
                            fill="url(#oeeGradient)"
                        />
                        <Line
                            type="monotone"
                            dataKey="availability"
                            name="Availability"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            dot={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="performance"
                            name="Performance"
                            stroke="#8B5CF6"
                            strokeWidth={2}
                            dot={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="quality"
                            name="Quality"
                            stroke="#10B981"
                            strokeWidth={2}
                            dot={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Downtime Analysis */}
                <GlassCard variant="default" className="p-4">
                    <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-signal-red" />
                        Downtime Analysis ({totalDowntime.toFixed(1)} hrs total)
                    </h4>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={downtimeData}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="hours"
                            >
                                {downtimeData.map((entry, index) => (
                                    <Cell key={index} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "rgba(10,10,10,0.95)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    borderRadius: "8px",
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        {downtimeData.slice(0, 4).map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                                <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span className="text-muted-foreground truncate">{item.reason}</span>
                                <span className="font-bold text-foreground ml-auto">{item.hours}h</span>
                            </div>
                        ))}
                    </div>
                </GlassCard>

                {/* Shift-wise Performance */}
                <GlassCard variant="default" className="p-4">
                    <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-neural-gold" />
                        Shift-wise Production
                    </h4>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={shiftData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                            <YAxis dataKey="shift" type="category" width={100} stroke="rgba(255,255,255,0.3)" fontSize={10} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "rgba(10,10,10,0.95)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    borderRadius: "8px",
                                }}
                            />
                            <Bar dataKey="production" name="Actual" fill="#D4AF37" radius={[0, 4, 4, 0]} />
                            <Bar dataKey="target" name="Target" fill="rgba(255,255,255,0.1)" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="flex items-center justify-between mt-2 text-xs">
                        <span className="text-muted-foreground">Best Shift:</span>
                        <span className="font-bold text-green-400">Day (90% efficiency)</span>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default OEEAnalyticsPanel;
