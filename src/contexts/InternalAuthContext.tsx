import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface InternalUser {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
}

interface InternalAuthContextType {
    user: InternalUser | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    hasPermission: (permission: string) => boolean;
}

const InternalAuthContext = createContext<InternalAuthContextType | undefined>(undefined);

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const InternalAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<InternalUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for stored token on mount
        const storedToken = localStorage.getItem('internal_token');
        const storedUser = localStorage.getItem('internal_user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string): Promise<void> => {
        const response = await fetch(`${API_BASE}/internal/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
        }

        const data = await response.json();

        // Handle both normal login and MFA-required responses
        const token = data.accessToken || data.restrictedToken;

        if (!token) {
            throw new Error(data.message || 'Login failed - no token received');
        }

        setToken(token);
        setUser(data.user);

        localStorage.setItem('internal_token', token);
        localStorage.setItem('internal_user', JSON.stringify(data.user));
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('internal_token');
        localStorage.removeItem('internal_user');
    };

    const hasPermission = (permission: string): boolean => {
        if (!user) return false;
        if (user.role === 'FOUNDER') return true; // Founder has all permissions
        return user.permissions?.includes(permission) || false;
    };

    return (
        <InternalAuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: !!token && !!user,
                isLoading,
                login,
                logout,
                hasPermission,
            }}
        >
            {children}
        </InternalAuthContext.Provider>
    );
};

export const useInternalAuth = (): InternalAuthContextType => {
    const context = useContext(InternalAuthContext);
    if (!context) {
        throw new Error('useInternalAuth must be used within InternalAuthProvider');
    }
    return context;
};

// Hook for making authenticated API calls
export const useInternalAPI = () => {
    const { token, logout } = useInternalAuth();

    const apiCall = async <T,>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> => {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers,
            },
        });

        if (response.status === 401) {
            logout();
            throw new Error('Session expired');
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'API request failed');
        }

        return response.json();
    };

    const get = <T,>(endpoint: string) => apiCall<T>(endpoint);

    const post = <T,>(endpoint: string, data: unknown) =>
        apiCall<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });

    const patch = <T,>(endpoint: string, data: unknown) =>
        apiCall<T>(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });

    const del = <T,>(endpoint: string) =>
        apiCall<T>(endpoint, { method: 'DELETE' });

    return { get, post, patch, del };
};
