import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { API_BASE_URL, authorizedFetch } from "@/lib/api";

interface User {
  fullName: string;
  username: string;
  email: string;
  city: string;
  jobTitle: string;
  experience: string;
  skills: string[];
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { fullName: string; username: string; email: string; password: string }) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("skillsmirage_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("skillsmirage_theme") as "light" | "dark" | null;
    if (saved === "light" || saved === "dark") return saved;
    const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    return prefersDark ? "dark" : "light";
  });

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("skillsmirage_theme", theme);
  }, [theme]);

  const updateProfile = useCallback((data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      localStorage.setItem("skillsmirage_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const hydrateProfile = useCallback(async () => {
    try {
      const profile = await authorizedFetch("/api/profile");
      if (!profile) return;

      updateProfile({
        avatar: profile.profilePicture || "",
        city: profile.city || "",
        jobTitle: profile.currentJobTitle || "",
        experience: profile.experience || "",
        skills: Array.isArray(profile.skills) ? profile.skills : [],
      });
    } catch {
      // ignore; profile will stay as-is
    }
  }, [updateProfile]);

  useEffect(() => {
    // If user+token exist (e.g. refresh), ensure we have latest profilePicture for header avatar.
    const token = localStorage.getItem("skillsmirage_token");
    if (!user || !token) return;
    hydrateProfile();
  }, [user, hydrateProfile]);

  const login = useCallback(async (_email: string, _password: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: _email, password: _password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || "Login failed");
    }

    const data = await res.json();
    const backendUser = data.user;

    const userData: User = {
      fullName: backendUser.fullName,
      username: backendUser.username,
      email: backendUser.email,
      city: "",
      jobTitle: "",
      experience: "",
      skills: [],
      avatar: "",
    };

    setUser(userData);
    localStorage.setItem("skillsmirage_user", JSON.stringify(userData));
    if (data.token) {
      localStorage.setItem("skillsmirage_token", data.token);
    }
    await hydrateProfile();
  }, [hydrateProfile]);

  const register = useCallback(async (data: { fullName: string; username: string; email: string; password: string }) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.message || "Registration failed");
    }

    const body = await res.json();
    const backendUser = body.user;

    const userData: User = {
      fullName: backendUser.fullName,
      username: backendUser.username,
      email: backendUser.email,
      city: "",
      jobTitle: "",
      experience: "",
      skills: [],
      avatar: "",
    };

    setUser(userData);
    localStorage.setItem("skillsmirage_user", JSON.stringify(userData));
    if (body.token) {
      localStorage.setItem("skillsmirage_token", body.token);
    }
    await hydrateProfile();
  }, [hydrateProfile]);

  const loginWithGoogle = useCallback(async (credential: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || "Google login failed");
    }

    const data = await res.json();
    const backendUser = data.user;

    const userData: User = {
      fullName: backendUser.fullName,
      username: backendUser.username,
      email: backendUser.email,
      city: "",
      jobTitle: "",
      experience: "",
      skills: [],
      avatar: "",
    };

    setUser(userData);
    localStorage.setItem("skillsmirage_user", JSON.stringify(userData));
    if (data.token) {
      localStorage.setItem("skillsmirage_token", data.token);
    }
    await hydrateProfile();
  }, [hydrateProfile]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("skillsmirage_user");
    localStorage.removeItem("skillsmirage_token");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        loginWithGoogle,
        logout,
        updateProfile,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
