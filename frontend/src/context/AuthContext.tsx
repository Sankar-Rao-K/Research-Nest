import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { STORAGE_KEYS } from "@/constants";
import { api } from "@/services/api";
import type { User } from "@/types";
import type { Role } from "@/constants";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, role, email: userEmail } = res.data;

    // Store JWT first so the next request picks it up via the interceptor
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);

    // FIX WARN 1: Fetch full profile to get real userId, fullName, department, etc.
    // Previously id was always "", breaking any permission or profile logic.
    const profileRes = await api.get("/users/me");
    const profile = profileRes.data;

    const loggedInUser: User = {
      id: String(profile.userId),
      name: profile.fullName ?? userEmail.split("@")[0],
      email: userEmail,
      role: role as Role,
      department: profile.department,
      designation: profile.designation,
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
