import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { internalAuth } from '../lib/internal-api';

interface InternalUser {
    id: string;
    email: string;
    name: string;
    role: 'FOUNDER' | 'ADMIN' | 'MANAGER' | 'ANALYST' | 'SUPPORT';
    mfaEnabled: boolean;
}

interface InternalAuthContextType {
    user: InternalUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ mfaRequired?: boolean; userId?: string }>;
    verifyMfa: (userId: string, token: string) => Promise<void>;
    logout: () => void;
}

const InternalAuthContext = createContext<InternalAuthContextType | null>(null);

export const InternalAuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<InternalUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for existing session on mount
        const token = internalAuth.getToken();
        if (token) {
            // Decode JWT to get user info (simple decode, not verification)
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUser({
                    id: payload.sub,
                    email: payload.email,
                    name: payload.name || payload.email,
                    role: payload.role,
                    mfaEnabled: payload.mfaEnabled || false,
                });
            } catch {
                // Invalid token
                internalAuth.logout();
            }
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const response = await internalAuth.login(email, password);

        if (response.mfaRequired) {
            return { mfaRequired: true, userId: response.userId };
        }

        setUser(response.user);
        return {};
    }, []);

    const verifyMfa = useCallback(async (userId: string, token: string) => {
        const response = await internalAuth.verifyMfa(userId, token);
        setUser(response.user);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        internalAuth.logout();
    }, []);

    return (
        <InternalAuthContext.Provider
            value= {{
        user,
            isAuthenticated: !!user,
                isLoading,
                login,
                verifyMfa,
                logout,
            }
}
        >
    { children }
    </InternalAuthContext.Provider>
    );
};

export const useInternalAuth = () => {
    const context = useContext(InternalAuthContext);
    if (!context) {
        throw new Error('useInternalAuth must be used within InternalAuthProvider');
    }
    return context;
};

// Hook for protected routes
export const useRequireInternalAuth = () => {
    const { isAuthenticated, isLoading } = useInternalAuth();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            window.location.href = '/internal/login';
        }
    }, [isAuthenticated, isLoading]);

    return { isAuthenticated, isLoading };
};
