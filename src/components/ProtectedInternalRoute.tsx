import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useInternalAuth } from '@/contexts/InternalAuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredPermission?: string;
}

export const ProtectedInternalRoute: React.FC<ProtectedRouteProps> = ({
    children,
    requiredPermission,
}) => {
    const { isAuthenticated, isLoading, hasPermission } = useInternalAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
                <div className="w-10 h-10 border-3 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/internal/login" state={{ from: location }} replace />;
    }

    if (requiredPermission && !hasPermission(requiredPermission)) {
        return (
            <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
                    <p className="text-gray-400">You don't have permission to view this page.</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};
