import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Loader2, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/animations/GlassCard";
import { supabase } from "@/integrations/supabase/client";

interface ExecutiveInsightPanelProps {
  toolName: string;
  calculationData: Record<string, unknown>;
  benchmarks?: Record<string, number>;
  className?: string;
}

interface InsightSection {
  type: "summary" | "risk" | "opportunity" | "recommendation";
  title: string;
  content: string;
}

const ExecutiveInsightPanel = ({
  toolName,
  calculationData,
  benchmarks,
  className = "",
}: ExecutiveInsightPanelProps) => {
  const [insights, setInsights] = useState<InsightSection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("executive-insights", {
        body: {
          toolName,
          calculationData,
          benchmarks,
        },
      });

      if (fnError) throw fnError;

      if (data?.insights) {
        setInsights(data.insights);
      }
    } catch (err) {
      console.error("Error generating insights:", err);
      setError("Unable to generate insights. Please try again.");
      
      // Fallback insights based on data
      generateFallbackInsights();
    } finally {
      setIsLoading(false);
    }
  };

  const generateFallbackInsights = () => {
    const fallbackInsights: InsightSection[] = [];

    // Generate basic insights from the calculation data
    if (calculationData.oee !== undefined) {
      const oee = Number(calculationData.oee);
      fallbackInsights.push({
        type: "summary",
        title: "Performance Overview",
        content: `Current OEE stands at ${oee.toFixed(1)}%. ${
          oee >= 85 ? "World-class performance achieved." :
          oee >= 60 ? "Performance is typical for industry. Optimization opportunities exist." :
          "Significant improvement potential identified."
        }`,
      });
    }

    if (calculationData.rpn !== undefined) {
      const rpn = Number(calculationData.rpn);
      fallbackInsights.push({
        type: rpn > 100 ? "risk" : "summary",
        title: "Risk Assessment",
        content: `Risk Priority Number of ${rpn} indicates ${
          rpn > 200 ? "critical risk requiring immediate action." :
          rpn > 100 ? "moderate risk requiring attention." :
          "acceptable risk levels with continued monitoring."
        }`,
      });
    }

    if (Object.keys(calculationData).length > 0) {
      fallbackInsights.push({
        type: "recommendation",
        title: "Next Steps",
        content: "Review the calculated metrics against your operational targets. Consider saving this calculation for trend analysis and share with your team for collaborative improvement planning.",
      });
    }

    setInsights(fallbackInsights.length > 0 ? fallbackInsights : [{
      type: "summary",
      title: "Analysis Ready",
      content: "Complete your calculation inputs to receive AI-powered executive insights tailored to your manufacturing operations.",
    }]);
  };

  const getIconForType = (type: InsightSection["type"]) => {
    switch (type) {
      case "summary":
        return <Brain className="w-4 h-4" />;
      case "risk":
        return <AlertTriangle className="w-4 h-4" />;
      case "opportunity":
        return <TrendingUp className="w-4 h-4" />;
      case "recommendation":
        return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getColorForType = (type: InsightSection["type"]) => {
    switch (type) {
      case "summary":
        return "text-neural-gold";
      case "risk":
        return "text-signal-red";
      case "opportunity":
        return "text-neural-gold";
      case "recommendation":
        return "text-warm-gold";
    }
  };

  return (
    <GlassCard variant="gold" className={`p-4 md:p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-neural-gold/20 flex items-center justify-center">
            <Brain className="w-5 h-5 text-neural-gold" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              Executive Insight
            </h3>
            <p className="text-xs text-muted-foreground">AI-Powered Analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={generateInsights}
            disabled={isLoading}
            className="text-neural-gold hover:bg-neural-gold/10"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {error && (
              <div className="p-3 mb-4 rounded-lg bg-signal-red/10 border border-signal-red/20">
                <p className="text-xs text-signal-red">{error}</p>
              </div>
            )}

            {insights.length === 0 && !isLoading && (
              <div className="text-center py-6">
                <p className="text-sm text-muted-foreground mb-4">
                  Generate AI-powered insights for your calculation results
                </p>
                <Button
                  variant="gold"
                  size="sm"
                  onClick={generateInsights}
                  disabled={isLoading}
                >
                  <Brain className="w-4 h-4 mr-2" />
                  Generate Insights
                </Button>
              </div>
            )}

            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-neural-gold animate-spin mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Analyzing your data...</p>
                </div>
              </div>
            )}

            {!isLoading && insights.length > 0 && (
              <div className="space-y-4">
                {insights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 rounded-lg bg-muted/30 border border-border/30"
                  >
                    <div className={`flex items-center gap-2 mb-2 ${getColorForType(insight.type)}`}>
                      {getIconForType(insight.type)}
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        {insight.title}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      {insight.content}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};

export default ExecutiveInsightPanel;
