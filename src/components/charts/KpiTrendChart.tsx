import { useState, useEffect } from "react";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import { kpiApi, KpiSnapshot } from "@/lib/api-client";
import { Loader2, TrendingUp, TrendingDown, Activity } from "lucide-react";

interface KpiTrendChartProps {
    days?: number;
    showLegend?: boolean;
    height?: number;
}

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;

    return (
        <div className="bg-arc-black/95 border border-neural-gold/30 rounded-lg p-3 shadow-xl">
            <p className="text-sm font-medium text-foreground mb-2">{label}</p>
            {payload.map((entry: any, index: number) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-muted-foreground">{entry.name}:</span>
                    <span className="font-semibold text-foreground">
                        {typeof entry.value === 'number'
                            ? entry.name.includes('%') || entry.name.includes('OEE') || entry.name.includes('Quality')
                                ? `${entry.value.toFixed(1)}%`
                                : entry.value.toLocaleString()
                            : entry.value}
                    </span>
                </div>
            ))}
        </div>
    );
};

export const KpiTrendChart = ({
    days = 30,
    showLegend = true,
    height = 300,
}: KpiTrendChartProps) => {
    const [data, setData] = useState<KpiSnapshot[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const response = await kpiApi.getSnapshots(days);
                setData(response.data || []);
                setError(null);
            } catch (err) {
                setError("Failed to load KPI data");
                console.error("KPI fetch error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [days]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center" style={{ height }}>
                <Loader2 className="w-8 h-8 animate-spin text-neural-gold" />
            </div>
        );
    }

    if (error || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center text-muted-foreground" style={{ height }}>
                <Activity className="w-12 h-12 mb-2 opacity-50" />
                <p className="text-sm">{error || "No KPI data available yet"}</p>
                <p className="text-xs mt-1">Data will appear after daily snapshots are created</p>
            </div>
        );
    }

    // Format data for charts
    const chartData = data.map((snapshot) => ({
        date: new Date(snapshot.snapshotDate).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
        }),
        OEE: Number(snapshot.oee) || 0,
        Quality: Number(snapshot.quality) || 0,
        Availability: Number(snapshot.availability) || 0,
        Performance: Number(snapshot.performance) || 0,
        Produced: snapshot.producedQty,
        Target: snapshot.targetQty,
    }));

    // Calculate trends (last 7 days vs previous 7 days)
    const recent = chartData.slice(-7);
    const previous = chartData.slice(-14, -7);

    const avgOeeRecent = recent.reduce((sum, d) => sum + d.OEE, 0) / (recent.length || 1);
    const avgOeePrevious = previous.reduce((sum, d) => sum + d.OEE, 0) / (previous.length || 1);
    const oeeTrend = avgOeeRecent - avgOeePrevious;

    return (
        <div className="space-y-6">
            {/* Trend Summary */}
            <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                    {oeeTrend >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                    ) : (
                        <TrendingDown className="w-4 h-4 text-signal-red" />
                    )}
                    <span className="text-muted-foreground">OEE Trend:</span>
                    <span
                        className={`font-semibold ${oeeTrend >= 0 ? "text-green-400" : "text-signal-red"
                            }`}
                    >
                        {oeeTrend >= 0 ? "+" : ""}
                        {oeeTrend.toFixed(1)}%
                    </span>
                </div>
                <span className="text-muted-foreground text-xs">
                    (Last 7 days vs previous 7 days)
                </span>
            </div>

            {/* OEE Components Chart */}
            <div>
                <h4 className="text-sm font-medium text-foreground mb-3">
                    OEE Components Trend
                </h4>
                <ResponsiveContainer width="100%" height={height}>
                    <LineChart data={chartData}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255,255,255,0.1)"
                        />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 10, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                        />
                        <YAxis
                            domain={[0, 100]}
                            tick={{ fontSize: 10, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                            tickFormatter={(value) => `${value}%`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        {showLegend && (
                            <Legend
                                wrapperStyle={{ fontSize: "12px" }}
                                iconType="circle"
                            />
                        )}
                        <Line
                            type="monotone"
                            dataKey="OEE"
                            stroke="#f5a623"
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, fill: "#f5a623" }}
                        />
                        <Line
                            type="monotone"
                            dataKey="Availability"
                            stroke="#4ade80"
                            strokeWidth={2}
                            dot={false}
                            strokeDasharray="5 5"
                        />
                        <Line
                            type="monotone"
                            dataKey="Performance"
                            stroke="#60a5fa"
                            strokeWidth={2}
                            dot={false}
                            strokeDasharray="5 5"
                        />
                        <Line
                            type="monotone"
                            dataKey="Quality"
                            stroke="#a78bfa"
                            strokeWidth={2}
                            dot={false}
                            strokeDasharray="5 5"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Production vs Target Chart */}
            <div>
                <h4 className="text-sm font-medium text-foreground mb-3">
                    Production vs Target
                </h4>
                <ResponsiveContainer width="100%" height={height * 0.8}>
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="targetGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="producedGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4ade80" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255,255,255,0.1)"
                        />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 10, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                            tickFormatter={(value) =>
                                value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
                            }
                        />
                        <Tooltip content={<CustomTooltip />} />
                        {showLegend && (
                            <Legend
                                wrapperStyle={{ fontSize: "12px" }}
                                iconType="circle"
                            />
                        )}
                        <Area
                            type="monotone"
                            dataKey="Target"
                            stroke="#60a5fa"
                            fill="url(#targetGradient)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="Produced"
                            stroke="#4ade80"
                            fill="url(#producedGradient)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default KpiTrendChart;
