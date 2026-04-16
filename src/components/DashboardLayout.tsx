import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, PanelLeftClose, PanelLeft } from "lucide-react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
    children?: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <>
            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <DashboardSidebar
                    collapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                />
            </div>

            {/* Mobile Sidebar Toggle */}
            <button
                onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                className="fixed top-24 left-4 z-50 lg:hidden p-2 rounded-lg bg-arc-black/90 border border-white/10 text-foreground hover:bg-white/5"
            >
                {mobileSidebarOpen ? (
                    <X className="w-5 h-5" />
                ) : (
                    <Menu className="w-5 h-5" />
                )}
            </button>

            {/* Desktop Collapse Toggle */}
            <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={cn(
                    "fixed top-24 z-50 hidden lg:flex p-2 rounded-lg bg-arc-black/90 border border-white/10 text-foreground hover:bg-white/5 transition-all duration-300",
                    sidebarCollapsed ? "left-20" : "left-[17rem]"
                )}
            >
                {sidebarCollapsed ? (
                    <PanelLeft className="w-4 h-4" />
                ) : (
                    <PanelLeftClose className="w-4 h-4" />
                )}
            </button>

            {/* Mobile Sidebar Overlay */}
            {mobileSidebarOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-arc-black/80 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setMobileSidebarOpen(false)}
                />
            )}

            {/* Mobile Sidebar */}
            <motion.div
                initial={{ x: -300 }}
                animate={{ x: mobileSidebarOpen ? 0 : -300 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="fixed left-0 top-0 bottom-0 z-40 lg:hidden"
            >
                <DashboardSidebar collapsed={false} />
            </motion.div>

            {/* Main Content - Just adds left margin for sidebar */}
            <div
                className={cn(
                    "transition-all duration-300",
                    sidebarCollapsed ? "lg:ml-16" : "lg:ml-72"
                )}
            >
                {children || <Outlet />}
            </div>
        </>
    );
};

export default DashboardLayout;
