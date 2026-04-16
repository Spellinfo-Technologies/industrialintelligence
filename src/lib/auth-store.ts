import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from './api-client';
import type { User } from './api-types';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Actions
    login: (email: string, password: string, tenantCode: string) => Promise<void>;
    register: (data: { email: string; password: string; name: string; tenantCode: string }) => Promise<void>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,

            login: async (email, password, tenantCode) => {
                set({ isLoading: true });
                try {
                    const response = await authApi.login(email, password, tenantCode);
                    const { accessToken, user } = response.data.data || response.data;

                    localStorage.setItem('token', accessToken);
                    set({
                        user,
                        token: accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            register: async (data) => {
                set({ isLoading: true });
                try {
                    const response = await authApi.register(data);
                    const { accessToken, user } = response.data.data || response.data;

                    localStorage.setItem('token', accessToken);
                    set({
                        user,
                        token: accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                localStorage.removeItem('token');
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                });
            },

            checkAuth: async () => {
                const token = localStorage.getItem('token');
                if (!token) {
                    set({ isAuthenticated: false, user: null });
                    return;
                }

                try {
                    const response = await authApi.getProfile();
                    set({
                        user: response.data.data || response.data,
                        token,
                        isAuthenticated: true,
                    });
                } catch {
                    localStorage.removeItem('token');
                    set({ isAuthenticated: false, user: null, token: null });
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ token: state.token, user: state.user }),
        }
    )
);
