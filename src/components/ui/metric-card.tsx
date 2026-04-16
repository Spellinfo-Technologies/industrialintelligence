import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { StatusIndicator } from "./status-indicator";

interface MetricCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  status?: "active" | "warning" | "critical" | "stable";
  icon?: ReactNode;
  className?: string;
}

const MetricCard = ({ label, value, change, trend, status, icon, className }: MetricCardProps) => {
  const trendColors = {
    up: "text-emerald-500",
    down: "text-signal-red",
    neutral: "text-muted-foreground",
  };

  return (
    <div className={cn(
      "relative p-6 bg-carbon-dark border border-border/30 hover:border-neural-gold/20 transition-all duration-300",
      className
    )}>
      {/* HUD corner */}
      <div className="absolute top-0 left-0 w-3 h-3 border-l border-t border-neural-gold/30" />
      
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        {icon && (
          <div className="text-neural-gold/60">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl md:text-3xl font-bold text-foreground mb-1">
            {value}
          </p>
          {change && trend && (
            <p className={cn("text-xs font-medium", trendColors[trend])}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {change}
            </p>
          )}
        </div>
        {status && <StatusIndicator status={status} />}
      </div>
    </div>
  );
};

export { MetricCard };
