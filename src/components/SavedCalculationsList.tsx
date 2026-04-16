import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Clock, 
  Star, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  FileText,
  Loader2,
  FolderOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/animations/GlassCard";
import { formatDistanceToNow } from "date-fns";

interface SavedCalculation {
  id: string;
  calculation_name: string;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
  notes: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

interface SavedCalculationsListProps {
  calculations: SavedCalculation[];
  isLoading: boolean;
  onLoad: (calculation: SavedCalculation) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, currentStatus: boolean) => void;
  className?: string;
}

const SavedCalculationsList = ({
  calculations,
  isLoading,
  onLoad,
  onDelete,
  onToggleFavorite,
  className = "",
}: SavedCalculationsListProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
  };

  // Sort: favorites first, then by updated_at
  const sortedCalculations = [...calculations].sort((a, b) => {
    if (a.is_favorite && !b.is_favorite) return -1;
    if (!a.is_favorite && b.is_favorite) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  if (calculations.length === 0 && !isLoading) {
    return null;
  }

  return (
    <GlassCard variant="default" className={`p-4 ${className}`}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-neural-gold" />
          <span className="text-sm font-medium text-foreground">
            Saved Calculations
          </span>
          <span className="text-xs text-muted-foreground">
            ({calculations.length})
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {/* Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 text-neural-gold animate-spin" />
                </div>
              ) : (
                sortedCalculations.map((calc) => (
                  <motion.div
                    key={calc.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
                  >
                    <button
                      onClick={() => onLoad(calc)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        {calc.is_favorite && (
                          <Star className="w-3 h-3 text-neural-gold fill-neural-gold" />
                        )}
                        <span className="text-sm text-foreground font-medium truncate max-w-[180px]">
                          {calc.calculation_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(calc.updated_at), { addSuffix: true })}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onToggleFavorite(calc.id, calc.is_favorite)}
                        className="h-7 w-7 p-0"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            calc.is_favorite
                              ? "text-neural-gold fill-neural-gold"
                              : "text-muted-foreground"
                          }`}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(calc.id)}
                        disabled={deletingId === calc.id}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-signal-red"
                      >
                        {deletingId === calc.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};

export default SavedCalculationsList;
