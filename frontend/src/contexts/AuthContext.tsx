/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { authApi, getToken, User } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; requiresVerification?: boolean; error?: string }>;
  signup: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  verify: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
  resendVerification: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) {
        setUser(null);
        return;
      }
      
      const { user: profile } = await authApi.getProfile();
      setUser(profile);
      localStorage.setItem("staytime-user", JSON.stringify(profile));
    } catch (error) {
      console.error("Failed to refresh profile:", error);
      setUser(null);
      authApi.logout();
    }
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          await refreshProfile();
        } catch {
          authApi.logout();
        }
      }
      setIsLoading(false);
    };
    
    initAuth();
  }, [refreshProfile]);

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);
      
      if (response.requires_verification) {
        return { success: false, requiresVerification: true };
      }
      
      if (response.success && response.user) {
        setUser(response.user);
        localStorage.setItem("staytime-user", JSON.stringify(response.user));
        return { success: true };
      }
      
      return { success: false, error: response.error || "Login failed" };
    } catch (error: any) {
      return { success: false, error: error.message || "Login failed" };
    }
  };

  const signup = async (username: string, email: string, password: string) => {
    try {
      const response = await authApi.signup(username, email, password);
      return { success: response.success };
    } catch (error: any) {
      return { success: false, error: error.message || "Signup failed" };
    }
  };

  const verify = async (email: string, code: string) => {
    try {
      const response = await authApi.verify(email, code);
      
      if (response.success && response.user) {
        setUser(response.user);
        localStorage.setItem("staytime-user", JSON.stringify(response.user));
        return { success: true };
      }
      
      return { success: false, error: response.error || "Verification failed" };
    } catch (error: any) {
      return { success: false, error: error.message || "Verification failed" };
    }
  };

  const resendVerification = async (email: string) => {
    try {
      const response = await authApi.resendVerification(email);
      return { success: response.success };
    } catch (error: any) {
      return { success: false, error: error.message || "Failed to resend code" };
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user && user.email_verified,
        login,
        signup,
        verify,
        resendVerification,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
