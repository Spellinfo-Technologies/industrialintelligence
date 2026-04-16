import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi } from "@/lib/api-client";

// User type matching our NestJS backend
interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  companyId: string;
  branchId: string;
  company?: {
    id: string;
    name: string;
    code: string;
    industry?: {
      id: string;
      name: string;
      code: string;
    };
  };
  branch?: {
    id: string;
    name: string;
    code: string;
    type: string;
  };
}

// Registration data interface for multi-step signup
export interface SignUpData {
  email: string;
  password: string;
  name: string;
  industryCode: string;
  companyName: string;
  companyCode?: string;
  branchName?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string, companyCode: string) => Promise<{ error: Error | null }>;
  signUp: (data: SignUpData) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on mount
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.getProfile();
      // NestJS returns data directly, not wrapped
      const userData = response.data;
      setUser(userData as User);
    } catch (error) {
      // Token invalid or expired
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string, companyCode: string) => {
    try {
      console.log('Logging in with:', { email, companyCode });
      const response = await authApi.login(email, password, companyCode);
      console.log('Login response:', response.data);

      // NestJS returns { accessToken, user } directly
      const { accessToken, user: userData } = response.data;

      if (!accessToken) {
        throw new Error('No access token received');
      }

      localStorage.setItem('token', accessToken);

      // Fetch full profile
      const profileResponse = await authApi.getProfile();
      console.log('Profile response:', profileResponse.data);
      setUser(profileResponse.data as User);

      return { error: null };
    } catch (error: any) {
      console.error('Login error:', error);
      return { error: new Error(error.response?.data?.message || 'Login failed') };
    }
  };

  const signUp = async (data: SignUpData) => {
    try {
      console.log('Registering:', {
        email: data.email,
        name: data.name,
        industryCode: data.industryCode,
        companyName: data.companyName
      });

      const response = await authApi.register({
        email: data.email,
        password: data.password,
        name: data.name,
        industryCode: data.industryCode,
        companyName: data.companyName,
        companyCode: data.companyCode,
        branchName: data.branchName,
      });

      console.log('Register response:', response.data);

      // NestJS returns { accessToken, user } directly
      const { accessToken, user: userData } = response.data;

      if (!accessToken) {
        throw new Error('No access token received');
      }

      localStorage.setItem('token', accessToken);

      // Fetch full profile
      const profileResponse = await authApi.getProfile();
      setUser(profileResponse.data as User);

      return { error: null };
    } catch (error: any) {
      console.error('Registration error:', error);
      return { error: new Error(error.response?.data?.message || 'Registration failed') };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
