import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Package,
    Factory,
    Layers,
    Truck,
    Users,
    ShoppingCart,
    Gauge,
    ClipboardList,
    RefreshCw,
    Disc,
    Clock,
    ChevronRight,
    ChevronDown,
    Search,
    Star,
    X,
    Home,
    Settings,
    HelpCircle,
    LogOut,
    Activity,
    AlertTriangle,
    TrendingUp,
    DollarSign,
    FileText,
    Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

// =============================================================================
// FLAGSHIP NAVIGATION STRUCTURE
// Organized by USER TASK, not system modules
// 5 Sections: Live View → Production → Inventory → Business → Admin
// =============================================================================

const navSections = [
    {
        id: "live",
        label: "⚡ Live View",
        description: "What's happening NOW",
        priority: 1, // Always visible first
        items: [
            { label: "OEE Dashboard", href: "/dashboard/machines", icon: <Gauge className="w-4 h-4" />, description: "Real-time OEE", priority: 1 },
            { label: "Command Center", href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, description: "Daily overview" },
            { label: "Shift Handover", href: "/dashboard/shift-handover", icon: <RefreshCw className="w-4 h-4" />, description: "Shift reports" },
        ],
    },
    {
        id: "production",
        label: "🏭 Production",
        description: "Make stuff",
        priority: 2,
        items: [
            { label: "Batch Processing", href: "/dashboard/batch-processing", icon: <Factory className="w-4 h-4" />, description: "9-stage production", priority: 1 },
            { label: "Batch Tracker", href: "/dashboard/batches", icon: <Package className="w-4 h-4" />, description: "All batches" },
            { label: "Quality Control", href: "/dashboard/quality-control", icon: <ClipboardList className="w-4 h-4" />, description: "QC tests" },
        ],
    },
    {
        id: "inventory",
        label: "📦 Inventory",
        description: "Track stuff",
        priority: 3,
        badge: 3,
        badgeColor: "red" as const,
        items: [
            { label: "Materials", href: "/dashboard/materials", icon: <Layers className="w-4 h-4" />, description: "Paper stock", badge: 3, badgeColor: "red" as const },
            { label: "Reel Manager", href: "/dashboard/reels", icon: <Disc className="w-4 h-4" />, description: "Reel tracking" },
            { label: "Part Manager", href: "/dashboard/parts", icon: <Package className="w-4 h-4" />, description: "Part specs" },
        ],
    },
    {
        id: "business",
        label: "💰 Business",
        description: "Money stuff",
        priority: 4,
        items: [
            { label: "Orders", href: "/dashboard/orders", icon: <ClipboardList className="w-4 h-4" />, description: "Customer orders" },
            { label: "Dispatch", href: "/dashboard/dispatch", icon: <Truck className="w-4 h-4" />, description: "Shipments" },
            { label: "Customers", href: "/dashboard/customers", icon: <Users className="w-4 h-4" />, description: "CRM" },
            { label: "CRM Pipeline", href: "/dashboard/crm", icon: <TrendingUp className="w-4 h-4" />, description: "Leads & deals" },
            { label: "Proforma", href: "/dashboard/proforma", icon: <FileText className="w-4 h-4" />, description: "Quotations" },
            { label: "Finance", href: "/dashboard/finance", icon: <DollarSign className="w-4 h-4" />, description: "Invoices & payments" },
        ],
    },
    {
        id: "admin",
        label: "⚙️ Admin",
        description: "Setup stuff",
        priority: 5,
        items: [
            { label: "Staff", href: "/dashboard/staff", icon: <Users className="w-4 h-4" />, description: "Team & payroll" },
            { label: "Suppliers", href: "/dashboard/suppliers", icon: <ShoppingCart className="w-4 h-4" />, description: "Vendors" },
            { label: "Purchase Orders", href: "/dashboard/purchase-orders", icon: <ClipboardList className="w-4 h-4" />, description: "PO tracking" },
        ],
    },
];

const badgeColors = {
    gold: "bg-neural-gold text-arc-black",
    red: "bg-signal-red text-white",
    green: "bg-green-500 text-white",
    blue: "bg-blue-500 text-white",
};

interface DashboardSidebarProps {
    collapsed?: boolean;
    onToggle?: () => void;
}

export const DashboardSidebar = ({ collapsed = false, onToggle }: DashboardSidebarProps) => {
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState("");
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(navSections.map(s => s.id)) // All expanded by default
    );
    const [favorites, setFavorites] = useState<Set<string>>(
        new Set(["/dashboard", "/dashboard/batch-processing", "/dashboard/materials"])
    );

    const toggleSection = (id: string) => {
        setExpandedSections(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const toggleFavorite = (href: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setFavorites(prev => {
            const next = new Set(prev);
            if (next.has(href)) {
                next.delete(href);
            } else {
                next.add(href);
            }
            return next;
        });
    };

    const isActive = (href: string) => {
        if (href === "/dashboard") {
            return location.pathname === "/dashboard";
        }
        return location.pathname.startsWith(href);
    };

    // Filter items based on search
    const filteredSections = useMemo(() => {
        if (!searchQuery) return navSections;

        const query = searchQuery.toLowerCase();
        return navSections
            .map(section => ({
                ...section,
                items: section.items.filter(
                    item =>
                        item.label.toLowerCase().includes(query) ||
                        item.description?.toLowerCase().includes(query)
                ),
            }))
            .filter(section => section.items.length > 0);
    }, [searchQuery]);

    // Get favorite items
    const favoriteItems = useMemo(() => {
        return navSections
            .flatMap(s => s.items)
            .filter(item => favorites.has(item.href));
    }, [favorites]);

    return (
        <motion.aside
            className={cn(
                "fixed left-0 top-20 bottom-0 z-40 bg-arc-black/95 backdrop-blur-xl border-r border-white/5",
                "flex flex-col transition-all duration-300",
                collapsed ? "w-16" : "w-72"
            )}
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
            {/* Header with Search */}
            <div className="px-3 py-3 border-b border-white/5">
                {!collapsed && (
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search pages..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 h-9 bg-white/5 border-white/10 text-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        )}
                    </div>
                )}
                {collapsed && (
                    <Search className="w-5 h-5 text-muted-foreground mx-auto" />
                )}
            </div>

            {/* Favorites Section */}
            {!collapsed && favoriteItems.length > 0 && !searchQuery && (
                <div className="px-3 py-3 border-b border-white/5">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 flex items-center gap-1">
                        <Star className="w-3 h-3 text-neural-gold" />
                        Favorites
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {favoriteItems.map(item => (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={cn(
                                    "px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all",
                                    isActive(item.href)
                                        ? "bg-neural-gold/20 text-neural-gold"
                                        : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                                )}
                            >
                                {item.label.split(" ")[0]}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Navigation Sections */}
            <nav className="flex-1 py-2 overflow-y-auto custom-scrollbar">
                {filteredSections.map((section, sectionIndex) => (
                    <div key={section.id} className="mb-1">
                        {/* Section Header */}
                        {!collapsed && (
                            <button
                                onClick={() => toggleSection(section.id)}
                                className="w-full px-4 py-2 flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] hover:text-foreground transition-colors"
                            >
                                <span className="flex items-center gap-2">
                                    {section.label}
                                    {section.badge && (
                                        <span className={cn(
                                            "text-[8px] px-1.5 py-0.5 rounded-full font-bold",
                                            badgeColors[section.badgeColor || "gold"]
                                        )}>
                                            {section.badge}
                                        </span>
                                    )}
                                </span>
                                <motion.span
                                    animate={{ rotate: expandedSections.has(section.id) ? 0 : -90 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronDown className="w-3 h-3" />
                                </motion.span>
                            </button>
                        )}

                        {/* Section Items */}
                        <AnimatePresence initial={false}>
                            {(collapsed || expandedSections.has(section.id)) && (
                                <motion.ul
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                >
                                    {section.items.map((item, i) => {
                                        const active = isActive(item.href);
                                        const isFavorite = favorites.has(item.href);

                                        return (
                                            <motion.li
                                                key={item.href}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.02 }}
                                            >
                                                <Link
                                                    to={item.href}
                                                    className={cn(
                                                        "flex items-center gap-3 px-4 py-2 mx-2 rounded-lg transition-all duration-200",
                                                        "group relative",
                                                        active
                                                            ? "bg-neural-gold/10 text-neural-gold"
                                                            : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                                                    )}
                                                    title={collapsed ? item.label : undefined}
                                                >
                                                    {/* Active indicator */}
                                                    {active && (
                                                        <motion.div
                                                            className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-neural-gold rounded-r"
                                                            layoutId="sidebarActiveIndicator"
                                                        />
                                                    )}

                                                    {/* Icon */}
                                                    <span className={cn(
                                                        "flex-shrink-0",
                                                        active ? "text-neural-gold" : ""
                                                    )}>
                                                        {item.icon}
                                                    </span>

                                                    {/* Label & Description */}
                                                    {!collapsed && (
                                                        <div className="flex-1 min-w-0">
                                                            <div className={cn(
                                                                "text-sm font-medium truncate",
                                                                active ? "text-neural-gold" : ""
                                                            )}>
                                                                {item.label}
                                                            </div>
                                                            <div className="text-[10px] text-muted-foreground truncate opacity-60">
                                                                {item.description}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Badge */}
                                                    {!collapsed && item.badge && (
                                                        <span className={cn(
                                                            "text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                                                            badgeColors[item.badgeColor || "gold"]
                                                        )}>
                                                            {item.badge}
                                                        </span>
                                                    )}

                                                    {/* Favorite Star */}
                                                    {!collapsed && (
                                                        <button
                                                            onClick={(e) => toggleFavorite(item.href, e)}
                                                            className={cn(
                                                                "opacity-0 group-hover:opacity-100 transition-opacity",
                                                                isFavorite ? "opacity-100" : ""
                                                            )}
                                                        >
                                                            <Star
                                                                className={cn(
                                                                    "w-3 h-3",
                                                                    isFavorite
                                                                        ? "text-neural-gold fill-neural-gold"
                                                                        : "text-muted-foreground hover:text-neural-gold"
                                                                )}
                                                            />
                                                        </button>
                                                    )}
                                                </Link>
                                            </motion.li>
                                        );
                                    })}
                                </motion.ul>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </nav>

            {/* Footer - Quick Links */}
            {!collapsed && (
                <div className="px-3 py-3 border-t border-white/5 space-y-1">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Back to Website
                    </Link>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2">
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Shift A: 06:00-14:00</span>
                        </div>
                    </div>
                </div>
            )}
        </motion.aside>
    );
};

export default DashboardSidebar;
