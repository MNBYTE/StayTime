/* eslint-disable @typescript-eslint/no-explicit-any */
const API_BASE = "https://stay-time.onrender.com/api";

interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  [key: string]: unknown;
}

// Auth types
export interface User {
  id: string;
  username: string;
  email: string;
  email_verified: boolean;
  highest_session_seconds?: number;
  highest_session_id?: string | null;
  rank?: number | null;
  in_top_100?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
  requires_verification?: boolean;
  error?: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  highest_session_seconds: number;
  highest_session_date?: string | null;
  is_current_user?: boolean;
}

export interface LeaderboardResponse {
  success: boolean;
  leaderboard: LeaderboardEntry[];
  user_stats?: {
    rank: number | null;
    highest_session_seconds: number | null;
    in_top_100: boolean;
  };
  timeframe: string;
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface UserStats {
  user: User;
  sessions: {
    total: number;
    total_time: number;
    avg_duration: number;
    longest: number;
    shortest: number;
  };
  highest_session: {
    duration_seconds: number;
    completed_at: string;
  } | null;
  recent_sessions: Array<{
    id: string;
    duration_seconds: number;
    completed_at: string;
  }>;
}

export interface SessionCompleteResponse {
  success: boolean;
  message: string;
  session: {
    id: string;
    duration_seconds: number;
    completed_at: string;
    is_personal_record: boolean;
  };
  user_stats: {
    highest_session_seconds: number;
    rank: number;
    in_top_100: boolean;
  };
}

// Token management
export const getToken = (): string | null => {
  return localStorage.getItem("staytime-token");
};

export const setToken = (token: string): void => {
  localStorage.setItem("staytime-token", token);
};

export const clearToken = (): void => {
  localStorage.removeItem("staytime-token");
};

// Generic fetch wrapper
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }
  
  return data;
}

// Auth API
export const authApi = {
  signup: async (username: string, email: string, password: string): Promise<AuthResponse> => {
    return apiFetch<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
  },
  
  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const data = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      
      if (data.token) {
        setToken(data.token);
      }
      
      return data;
    } catch (error: any) {
      // Handle 403 specially for verification required
      if (error.message?.includes("verification")) {
        return {
          success: false,
          requires_verification: true,
          error: error.message,
        };
      }
      throw error;
    }
  },
  
  verify: async (email: string, code: string): Promise<AuthResponse> => {
    const data = await apiFetch<AuthResponse>("/auth/verify", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
    
    if (data.token) {
      setToken(data.token);
    }
    
    return data;
  },
  
  resendVerification: async (email: string): Promise<{ success: boolean; message: string }> => {
    return apiFetch("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  
  getProfile: async (): Promise<{ success: boolean; user: User }> => {
    return apiFetch("/auth/profile");
  },
  
  logout: (): void => {
    clearToken();
    localStorage.removeItem("staytime-user");
  },
};

// Sessions API
export const sessionsApi = {
  complete: async (
    duration_seconds: number,
    mode: "competitive" | "casual" | "challenge" = "competitive"
  ): Promise<SessionCompleteResponse> => {
    return apiFetch<SessionCompleteResponse>("/sessions/complete", {
      method: "POST",
      body: JSON.stringify({ duration_seconds, mode }),
    });
  },
  
  getHistory: async (
    limit: number = 20,
    offset: number = 0,
    order: "desc" | "asc" = "desc"
  ): Promise<{
    success: boolean;
    sessions: Array<{
      id: string;
      duration_seconds: number;
      completed_at: string;
      created_at: string;
    }>;
    pagination: { total: number; limit: number; offset: number };
  }> => {
    return apiFetch(`/sessions/history?limit=${limit}&offset=${offset}&order=${order}`);
  },
};

// Leaderboard API
export const leaderboardApi = {
  get: async (
    limit: number = 100,
    offset: number = 0,
    timeframe: "all" | "day" | "week" | "month" = "all"
  ): Promise<LeaderboardResponse> => {
    return apiFetch<LeaderboardResponse>(
      `/leaderboard?limit=${limit}&offset=${offset}&timeframe=${timeframe}`
    );
  },
  
  getMyStats: async (): Promise<{ success: boolean; stats: UserStats }> => {
    return apiFetch("/leaderboard/my-stats");
  },
  
  getMyRank: async (): Promise<{
    success: boolean;
    rank: number | null;
    highest_session_seconds: number;
    in_top_100: boolean;
  }> => {
    return apiFetch("/leaderboard/my-rank");
  },
};

// Health check
export const healthCheck = async (): Promise<{
  status: string;
  timestamp: string;
  service: string;
  version: string;
}> => {
  return apiFetch("/health");
};
