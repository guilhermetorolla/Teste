import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { API_BASE, USE_MOCK } from "@/lib/api";

export type UserRole = "EMPLOYEE" | "LEADER" | "ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string | null;
  avatarUrl: string | null;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

const TOKEN_KEY = "reconhece:token";
const USER_KEY = "reconhece:user";

// Mock user for offline development
const MOCK_USER: AuthUser = {
  id: "mock-admin-1",
  name: "Admin Reconhece",
  email: "admin@empresa.com",
  role: "ADMIN",
  departmentId: "mock-dept-1",
  avatarUrl: "https://api.dicebear.com/8.x/avataaars/svg?seed=Admin&backgroundColor=b6e3f4",
};

function saveSession(token: string, user: AuthUser) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function restoreSession(): { token: string; user: AuthUser } | null {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const raw = sessionStorage.getItem(USER_KEY);
  if (!token || !raw) return null;
  try {
    return { token, user: JSON.parse(raw) as AuthUser };
  } catch {
    return null;
  }
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    if (USE_MOCK) {
      // Auto-login in mock mode
      return { user: MOCK_USER, token: "mock-token", isLoading: false };
    }
    const session = restoreSession();
    return {
      user: session?.user ?? null,
      token: session?.token ?? null,
      isLoading: false,
    };
  });

  useEffect(() => {
    if (USE_MOCK) return;
    const session = restoreSession();
    if (!session) setState({ user: null, token: null, isLoading: false });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (USE_MOCK) {
      saveSession("mock-token", MOCK_USER);
      setState({ user: MOCK_USER, token: "mock-token", isLoading: false });
      return;
    }

    setState((s) => ({ ...s, isLoading: true }));
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Erro ao fazer login.");
      const { token, user } = json.data;
      saveSession(token, user);
      setState({ user, token, isLoading: false });
    } catch (err) {
      setState((s) => ({ ...s, isLoading: false }));
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setState({ user: null, token: null, isLoading: false });
  }, []);

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!state.user) return false;
      return Array.isArray(role)
        ? role.includes(state.user.role)
        : state.user.role === role;
    },
    [state.user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated: !!state.user && !!state.token,
      login,
      logout,
      hasRole,
    }),
    [state, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
