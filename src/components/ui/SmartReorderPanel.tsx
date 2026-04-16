import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    AlertTriangle,
    TrendingUp,
    TrendingDown,
    ShoppingCart,
    Clock,
    Package,
    Truck,
    Calendar,
    ChevronRight,
    Sparkles,
    Bell,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import GlassCard from "@/components/animations/GlassCard";
import { Button } from "@/components/ui/button";

interface ReelData {
    id: string;
    description: string;
    specs: {
        gsm: number;
        bf: number;
        width: number;
    };
    supplier: string;
    currentStock: number;
    alertQty: number;
    dailyUsage: number;
    daysRemaining: number;
    lastOrderDate: string;
    leadTime: number;
    pricePerKg: number;
}

// Mock data for smart reorder suggestions
const generateReorderSuggestions = (): ReelData[] => [
    {
        id: "REEL-2024-003",
        description: "Liner Paper 150 GSM BF-20",
        specs: { gsm: 150, bf: 20, width: 1500 },
        supplier: "Premium Papers Ltd",
        currentStock: 45,
        alertQty: 100,
        dailyUsage: 120,
        daysRemaining: 0.4,
        lastOrderDate: "Dec 15, 2024",
        leadTime: 3,
        pricePerKg: 42,
    },
    {
        id: "REEL-2024-005",
        description: "Kraft Paper 140 GSM BF-18",
        specs: { gsm: 140, bf: 18, width: 1200 },
        supplier: "ABC Paper Mills",
        currentStock: 120,
        alertQty: 150,
        dailyUsage: 85,
        daysRemaining: 1.4,
        lastOrderDate: "Dec 10, 2024",
        leadTime: 2,
        pricePerKg: 40,
    },
    {
        id: "REEL-2024-001",
        description: "Kraft Paper 180 GSM BF-22",
        specs: { gsm: 180, bf: 22, width: 1600 },
        supplier: "ABC Paper Mills",
        currentStock: 320,
        alertQty: 200,
        dailyUsage: 95,
        daysRemaining: 3.4,
        lastOrderDate: "Dec 12, 2024",
        leadTime: 2,
        pricePerKg: 45,
    },
];

interface SmartReorderPanelProps {
    onCreatePO?: (reelIds: string[]) => void;
}

export const SmartReorderPanel = ({ onCreatePO }: SmartReorderPanelProps) => {
    const [selectedReels, setSelectedReels] = useState<Set<string>>(new Set());
    const [showConfirmation, setShowConfirmation] = useState(false);
    const suggestions = generateReorderSuggestions();

    const toggleReel = (id: string) => {
        setSelectedReels(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const selectAll = () => {
        if (selectedReels.size === suggestions.length) {
            setSelectedReels(new Set());
        } else {
            setSelectedReels(new Set(suggestions.map(r => r.id)));
        }
    };

    const urgentItems = suggestions.filter(r => r.daysRemaining < 1);
    const warningItems = suggestions.filter(r => r.daysRemaining >= 1 && r.daysRemaining <= 3);

    const calculateTotalCost = () => {
        return suggestions
            .filter(r => selectedReels.has(r.id))
            .reduce((sum, r) => sum + (r.alertQty * 2 * r.pricePerKg), 0);
    };

    return (
        <GlassCard variant="default" className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-neural-gold" />
                        Smart Reorder Suggestions
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                        AI-powered stock predictions based on consumption patterns
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-xs">
                        <div className="w-2 h-2 rounded-full bg-signal-red animate-pulse" />
                        <span className="text-signal-red font-bold">{urgentItems.length} Urgent</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs ml-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        <span className="text-yellow-400 font-bold">{warningItems.length} Warning</span>
                    </div>
                </div>
            </div>

            {/* Alert Banner */}
            {urgentItems.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-signal-red/10 border border-signal-red/30 mb-4"
                >
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-signal-red flex-shrink-0 mt-0.5" />
                        <div>
                            <div className="font-bold text-signal-red">Stock Out Risk</div>
                            <div className="text-sm text-muted-foreground">
                                {urgentItems.length} item(s) will run out within 24 hours based on current usage rate.
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Suggestions List */}
            <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                    <button
                        onClick={selectAll}
                        className="text-xs text-neural-gold font-bold hover:underline"
                    >
                        {selectedReels.size === suggestions.length ? "Deselect All" : "Select All"}
                    </button>
                    <span className="text-xs text-muted-foreground">
                        {selectedReels.size} of {suggestions.length} selected
                    </span>
                </div>

                {suggestions.map((reel, i) => {
                    const isUrgent = reel.daysRemaining < 1;
                    const isWarning = reel.daysRemaining >= 1 && reel.daysRemaining <= 3;
                    const isSelected = selectedReels.has(reel.id);

                    return (
                        <motion.div
                            key={reel.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => toggleReel(reel.id)}
                            className={`p-4 rounded-xl cursor-pointer transition-all ${isSelected
                                    ? "bg-neural-gold/10 border-2 border-neural-gold/50"
                                    : isUrgent
                                        ? "bg-signal-red/5 border border-signal-red/30 hover:border-signal-red/50"
                                        : isWarning
                                            ? "bg-yellow-500/5 border border-yellow-500/30 hover:border-yellow-500/50"
                                            : "bg-white/5 border border-white/10 hover:border-white/20"
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                    <div className={`w-5 h-5 rounded flex items-center justify-center ${isSelected ? "bg-neural-gold" : "bg-white/10"
                                        }`}>
                                        {isSelected && <CheckCircle2 className="w-4 h-4 text-arc-black" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-foreground">{reel.id}</span>
                                            {isUrgent && (
                                                <span className="text-[9px] px-1.5 py-0.5 bg-signal-red/20 text-signal-red rounded-full font-bold uppercase">
                                                    Urgent
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-muted-foreground">{reel.description}</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {reel.specs.gsm} GSM • BF-{reel.specs.bf} • {reel.specs.width}mm
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`text-lg font-bold ${isUrgent ? "text-signal-red" : isWarning ? "text-yellow-400" : "text-foreground"
                                        }`}>
                                        {reel.daysRemaining < 1
                                            ? `${Math.round(reel.daysRemaining * 24)}h`
                                            : `${reel.daysRemaining.toFixed(1)}d`
                                        }
                                    </div>
                                    <div className="text-xs text-muted-foreground">remaining</div>
                                </div>
                            </div>

                            {/* Consumption & Prediction Bar */}
                            <div className="mt-3 flex items-center gap-4 text-xs">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <TrendingDown className="w-3 h-3" />
                                    <span>{reel.dailyUsage} kg/day</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Package className="w-3 h-3" />
                                    <span>{reel.currentStock} kg left</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Truck className="w-3 h-3" />
                                    <span>{reel.leadTime}d lead time</span>
                                </div>
                            </div>

                            {/* Suggested Order */}
                            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                                <div className="text-xs text-muted-foreground">
                                    <span className="text-neural-gold font-bold">Suggested:</span> Order {reel.alertQty * 2} kg from {reel.supplier}
                                </div>
                                <div className="text-xs font-bold text-foreground">
                                    ₹{(reel.alertQty * 2 * reel.pricePerKg).toLocaleString()}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Action Footer */}
            {selectedReels.size > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-neural-gold/10 border border-neural-gold/30"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-bold text-foreground">
                                {selectedReels.size} items selected
                            </div>
                            <div className="text-xs text-muted-foreground">
                                Est. Total: ₹{calculateTotalCost().toLocaleString()}
                            </div>
                        </div>
                        <Button
                            variant="gold"
                            onClick={() => {
                                setShowConfirmation(true);
                                onCreatePO?.(Array.from(selectedReels));
                            }}
                        >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Create Purchase Order
                        </Button>
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {suggestions.length === 0 && (
                <div className="text-center py-8">
                    <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-4" />
                    <h4 className="text-lg font-bold text-foreground">All Stock Healthy</h4>
                    <p className="text-sm text-muted-foreground">
                        No reorder suggestions at this time
                    </p>
                </div>
            )}
        </GlassCard>
    );
};

export default SmartReorderPanel;
