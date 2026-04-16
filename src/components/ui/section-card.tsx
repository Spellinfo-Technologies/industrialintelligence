import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SectionCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  variant?: "default" | "bordered" | "glass";
}

const SectionCard = ({ children, className, hover = true, variant = "default" }: SectionCardProps) => {
  const baseStyles = "relative p-8 md:p-10 transition-all duration-500";
  
  const variants = {
    default: "bg-arc-black border border-border/50",
    bordered: "bg-carbon-dark/50 border border-border/30",
    glass: "bg-carbon-dark/30 backdrop-blur-sm border border-border/20",
  };

  const hoverStyles = hover ? "hover:border-neural-gold/30 group" : "";

  return (
    <div className={cn(baseStyles, variants[variant], hoverStyles, className)}>
      {/* Corner accents */}
      {hover && (
        <>
          <div className="absolute top-0 left-0 w-6 h-6 border-l border-t border-neural-gold/0 group-hover:border-neural-gold/30 transition-colors duration-500" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-r border-b border-neural-gold/0 group-hover:border-neural-gold/30 transition-colors duration-500" />
        </>
      )}
      {children}
    </div>
  );
};

export { SectionCard };
