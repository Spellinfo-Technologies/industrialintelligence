import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, XCircle, X, Bell, Truck, Package } from "lucide-react";

type NotificationType = "success" | "warning" | "error" | "info" | "order" | "dispatch";

interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp?: Date;
    actionLabel?: string;
    onAction?: () => void;
}

interface NotificationCenterProps {
    notifications: Notification[];
    onDismiss: (id: string) => void;
    onClear?: () => void;
}

const typeConfig = {
    success: {
        icon: CheckCircle2,
        bg: "bg-green-500/10",
        border: "border-green-500/30",
        iconColor: "text-green-400",
        accentGlow: "shadow-[0_0_20px_rgba(34,197,94,0.15)]",
    },
    warning: {
        icon: AlertTriangle,
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/30",
        iconColor: "text-yellow-400",
        accentGlow: "shadow-[0_0_20px_rgba(234,179,8,0.15)]",
    },
    error: {
        icon: XCircle,
        bg: "bg-signal-red/10",
        border: "border-signal-red/30",
        iconColor: "text-signal-red",
        accentGlow: "shadow-[0_0_20px_rgba(220,38,38,0.15)]",
    },
    info: {
        icon: Info,
        bg: "bg-blue-500/10",
        border: "border-blue-500/30",
        iconColor: "text-blue-400",
        accentGlow: "shadow-[0_0_20px_rgba(59,130,246,0.15)]",
    },
    order: {
        icon: Package,
        bg: "bg-neural-gold/10",
        border: "border-neural-gold/30",
        iconColor: "text-neural-gold",
        accentGlow: "shadow-[0_0_20px_rgba(212,175,55,0.15)]",
    },
    dispatch: {
        icon: Truck,
        bg: "bg-purple-500/10",
        border: "border-purple-500/30",
        iconColor: "text-purple-400",
        accentGlow: "shadow-[0_0_20px_rgba(168,85,247,0.15)]",
    },
};

export const NotificationToast = ({
    notification,
    onDismiss,
}: {
    notification: Notification;
    onDismiss: () => void;
}) => {
    const config = typeConfig[notification.type];
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ x: "100%", opacity: 0, scale: 0.95 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: "100%", opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className={`relative p-4 rounded-xl backdrop-blur-xl ${config.bg} ${config.border} border ${config.accentGlow} max-w-sm w-full`}
        >
            {/* Top accent line */}
            <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-current to-transparent ${config.iconColor} opacity-50`} />

            <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg bg-white/5 ${config.iconColor}`}>
                    <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="font-bold text-foreground text-sm">{notification.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</div>
                    {notification.actionLabel && notification.onAction && (
                        <button
                            onClick={notification.onAction}
                            className={`mt-2 text-xs font-bold ${config.iconColor} hover:underline`}
                        >
                            {notification.actionLabel} →
                        </button>
                    )}
                </div>
                <button
                    onClick={onDismiss}
                    className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {notification.timestamp && (
                <div className="text-[10px] text-muted-foreground mt-2 pl-11">
                    {notification.timestamp.toLocaleTimeString()}
                </div>
            )}
        </motion.div>
    );
};

export const NotificationCenter = ({ notifications, onDismiss, onClear }: NotificationCenterProps) => {
    return (
        <div className="fixed top-24 right-4 z-50 space-y-3">
            <AnimatePresence mode="popLayout">
                {notifications.slice(0, 5).map((notification) => (
                    <NotificationToast
                        key={notification.id}
                        notification={notification}
                        onDismiss={() => onDismiss(notification.id)}
                    />
                ))}
            </AnimatePresence>

            {notifications.length > 5 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <button
                        onClick={onClear}
                        className="text-xs text-muted-foreground hover:text-neural-gold transition-colors"
                    >
                        +{notifications.length - 5} more notifications
                    </button>
                </motion.div>
            )}
        </div>
    );
};

// Hook for managing notifications
export const useNotifications = () => {
    const [notifications, setNotifications] = React.useState<Notification[]>([]);

    const add = React.useCallback((notification: Omit<Notification, "id" | "timestamp">) => {
        const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        setNotifications((prev) => [
            { ...notification, id, timestamp: new Date() },
            ...prev,
        ]);

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            setNotifications((prev) => prev.filter((n) => n.id !== id));
        }, 5000);

        return id;
    }, []);

    const dismiss = React.useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    const clear = React.useCallback(() => {
        setNotifications([]);
    }, []);

    return {
        notifications,
        add,
        dismiss,
        clear,
        success: (title: string, message: string) => add({ type: "success", title, message }),
        warning: (title: string, message: string) => add({ type: "warning", title, message }),
        error: (title: string, message: string) => add({ type: "error", title, message }),
        info: (title: string, message: string) => add({ type: "info", title, message }),
        order: (title: string, message: string, onAction?: () => void) =>
            add({ type: "order", title, message, actionLabel: "View Order", onAction }),
        dispatch: (title: string, message: string, onAction?: () => void) =>
            add({ type: "dispatch", title, message, actionLabel: "Track", onAction }),
    };
};

export default NotificationCenter;
