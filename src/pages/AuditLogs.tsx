import { Helmet } from "react-helmet-async";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Shield,
    Search,
    Filter,
    Download,
    RefreshCw,
    Clock,
    User,
    Activity,
    ChevronDown,
    ChevronRight,
    Edit,
    Plus,
    Trash2,
    LogIn,
    CheckCircle,
    AlertCircle,
    Loader2,
} from "lucide-react";
import HUDNavbar from "@/components/HUDNavbar";
import Footer from "@/components/sections/Footer";
import GlassCard from "@/components/animations/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { auditApi, AuditLog } from "@/lib/api-client";

// Action icons mapping
const actionIcons: Record<string, any> = {
    create: Plus,
    update: Edit,
    delete: Trash2,
    login: LogIn,
    approve: CheckCircle,
    default: Activity,
};

// Action colors
const actionColors: Record<string, string> = {
    create: "text-green-400 bg-green-400/10",
    update: "text-blue-400 bg-blue-400/10",
    delete: "text-signal-red bg-signal-red/10",
    login: "text-neural-gold bg-neural-gold/10",
    approve: "text-green-400 bg-green-400/10",
    default: "text-muted-foreground bg-muted/10",
};

// Format relative time
const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// Group logs by date
const groupLogsByDate = (logs: AuditLog[]) => {
    const groups: Record<string, AuditLog[]> = {};

    logs.forEach((log) => {
        const date = new Date(log.createdAt).toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
        if (!groups[date]) groups[date] = [];
        groups[date].push(log);
    });

    return groups;
};

const AuditLogs = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [moduleFilter, setModuleFilter] = useState<string>("all");
    const [actionFilter, setActionFilter] = useState<string>("all");
    const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());

    // Fetch audit logs
    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            const params: Record<string, any> = { limit: 100 };
            if (moduleFilter !== "all") params.module = moduleFilter;
            if (actionFilter !== "all") params.action = actionFilter;

            const response = await auditApi.getLogs(params);
            setLogs(response.data || []);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load audit logs");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [moduleFilter, actionFilter]);

    // Toggle log expansion
    const toggleExpand = (logId: string) => {
        setExpandedLogs((prev) => {
            const next = new Set(prev);
            if (next.has(logId)) {
                next.delete(logId);
            } else {
                next.add(logId);
            }
            return next;
        });
    };

    // Filter logs by search
    const filteredLogs = logs.filter((log) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            log.module.toLowerCase().includes(query) ||
            log.action.toLowerCase().includes(query) ||
            (log.details && log.details.toLowerCase().includes(query))
        );
    });

    // Group by date
    const groupedLogs = groupLogsByDate(filteredLogs);

    // Get unique modules and actions for filters
    const modules = [...new Set(logs.map((l) => l.module))];
    const actions = [...new Set(logs.map((l) => l.action))];

    // Export as CSV
    const exportCsv = () => {
        const headers = ["Date", "Action", "Module", "Details", "User ID"];
        const rows = logs.map((log) => [
            new Date(log.createdAt).toISOString(),
            log.action,
            log.module,
            log.details || "",
            log.userId || "",
        ]);

        const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
    };

    return (
        <div className="min-h-screen bg-arc-black text-foreground">
            <Helmet>
                <title>Audit Logs | Industrial Intelligence</title>
            </Helmet>

            <HUDNavbar />

            <main className="container mx-auto px-4 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-neural-gold/10">
                            <Shield className="w-6 h-6 text-neural-gold" />
                        </div>
                        <h1 className="text-2xl font-bold">Audit Logs</h1>
                    </div>
                    <p className="text-muted-foreground">
                        Track all system activities: who did what, when, and where
                    </p>
                </motion.div>

                {/* Filters */}
                <GlassCard variant="default" className="p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-4">
                        {/* Search */}
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search logs..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 bg-arc-black/50"
                                />
                            </div>
                        </div>

                        {/* Module Filter */}
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                            <select
                                value={moduleFilter}
                                onChange={(e) => setModuleFilter(e.target.value)}
                                className="bg-arc-black/50 border border-border/30 rounded-lg px-3 py-2 text-sm"
                            >
                                <option value="all">All Modules</option>
                                {modules.map((module) => (
                                    <option key={module} value={module}>
                                        {module}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Action Filter */}
                        <select
                            value={actionFilter}
                            onChange={(e) => setActionFilter(e.target.value)}
                            className="bg-arc-black/50 border border-border/30 rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="all">All Actions</option>
                            {actions.map((action) => (
                                <option key={action} value={action}>
                                    {action}
                                </option>
                            ))}
                        </select>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={fetchLogs}
                                disabled={isLoading}
                                className="gap-2"
                            >
                                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                                Refresh
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={exportCsv}
                                disabled={logs.length === 0}
                                className="gap-2"
                            >
                                <Download className="w-4 h-4" />
                                Export
                            </Button>
                        </div>
                    </div>
                </GlassCard>

                {/* Logs Timeline */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-neural-gold" />
                    </div>
                ) : error ? (
                    <GlassCard variant="default" className="p-8 text-center">
                        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-signal-red" />
                        <h3 className="text-lg font-medium mb-2">Failed to Load Logs</h3>
                        <p className="text-muted-foreground mb-4">{error}</p>
                        <Button onClick={fetchLogs} className="gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Retry
                        </Button>
                    </GlassCard>
                ) : filteredLogs.length === 0 ? (
                    <GlassCard variant="default" className="p-8 text-center">
                        <Activity className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-medium mb-2">No Audit Logs Found</h3>
                        <p className="text-muted-foreground">
                            {searchQuery
                                ? "No logs match your search criteria"
                                : "System activities will appear here as they occur"}
                        </p>
                    </GlassCard>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedLogs).map(([date, dateLogs]) => (
                            <motion.div
                                key={date}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                {/* Date Header */}
                                <div className="flex items-center gap-3 mb-3">
                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                    <h3 className="text-sm font-medium text-muted-foreground">
                                        {date}
                                    </h3>
                                    <span className="text-xs bg-muted/20 px-2 py-0.5 rounded-full">
                                        {dateLogs.length} events
                                    </span>
                                </div>

                                {/* Logs for this date */}
                                <GlassCard variant="default" className="divide-y divide-border/20">
                                    {dateLogs.map((log, index) => {
                                        const Icon = actionIcons[log.action] || actionIcons.default;
                                        const colorClass = actionColors[log.action] || actionColors.default;
                                        const isExpanded = expandedLogs.has(log.id);

                                        return (
                                            <motion.div
                                                key={log.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: index * 0.02 }}
                                                className="p-4 hover:bg-arc-black/30 transition-colors"
                                            >
                                                <div className="flex items-start gap-4">
                                                    {/* Action Icon */}
                                                    <div
                                                        className={`p-2 rounded-lg shrink-0 ${colorClass}`}
                                                    >
                                                        <Icon className="w-4 h-4" />
                                                    </div>

                                                    {/* Content */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap mb-1">
                                                            <span className="font-medium text-foreground">
                                                                {log.action.charAt(0).toUpperCase() +
                                                                    log.action.slice(1)}
                                                            </span>
                                                            <span className="text-muted-foreground">in</span>
                                                            <span className="text-neural-gold font-medium">
                                                                {log.module}
                                                            </span>
                                                        </div>

                                                        {log.details && (
                                                            <p className="text-sm text-muted-foreground truncate">
                                                                {log.details}
                                                            </p>
                                                        )}

                                                        {/* Expanded content */}
                                                        {isExpanded && (log.oldValues || log.newValues) && (
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: "auto", opacity: 1 }}
                                                                className="mt-3 p-3 bg-arc-black/50 rounded-lg text-xs font-mono overflow-x-auto"
                                                            >
                                                                {log.oldValues && (
                                                                    <div className="mb-2">
                                                                        <span className="text-signal-red">
                                                                            - Old Values:
                                                                        </span>
                                                                        <pre className="text-muted-foreground mt-1">
                                                                            {JSON.stringify(log.oldValues, null, 2)}
                                                                        </pre>
                                                                    </div>
                                                                )}
                                                                {log.newValues && (
                                                                    <div>
                                                                        <span className="text-green-400">
                                                                            + New Values:
                                                                        </span>
                                                                        <pre className="text-muted-foreground mt-1">
                                                                            {JSON.stringify(log.newValues, null, 2)}
                                                                        </pre>
                                                                    </div>
                                                                )}
                                                            </motion.div>
                                                        )}
                                                    </div>

                                                    {/* Time and expand */}
                                                    <div className="text-right shrink-0">
                                                        <div className="text-xs text-muted-foreground mb-1">
                                                            {formatTimeAgo(log.createdAt)}
                                                        </div>
                                                        {(log.oldValues || log.newValues) && (
                                                            <button
                                                                onClick={() => toggleExpand(log.id)}
                                                                className="text-xs text-neural-gold hover:underline flex items-center gap-1"
                                                            >
                                                                {isExpanded ? (
                                                                    <>
                                                                        <ChevronDown className="w-3 h-3" />
                                                                        Hide
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <ChevronRight className="w-3 h-3" />
                                                                        Details
                                                                    </>
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default AuditLogs;
