import { cn } from "@/lib/utils";

interface StatusIndicatorProps {
  status: "active" | "warning" | "critical" | "stable";
  label?: string;
  pulse?: boolean;
}

const statusConfig = {
  active: { color: "bg-neural-gold", text: "text-neural-gold" },
  warning: { color: "bg-crown-gold", text: "text-crown-gold" },
  critical: { color: "bg-signal-red", text: "text-signal-red" },
  stable: { color: "bg-emerald-500", text: "text-emerald-500" },
};

const StatusIndicator = ({ status, label, pulse = true }: StatusIndicatorProps) => {
  const config = statusConfig[status];

  return (
    <div className="inline-flex items-center gap-2">
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", config.color)} />
        )}
        <span className={cn("relative inline-flex rounded-full h-2 w-2", config.color)} />
      </span>
      {label && (
        <span className={cn("text-xs font-medium uppercase tracking-wider", config.text)}>
          {label}
        </span>
      )}
    </div>
  );
};

export { StatusIndicator };
