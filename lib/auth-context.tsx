"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { authApi, type AuthUser, ApiClientError } from "./api-client";
import { toast } from "sonner";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ["/login"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check current session with the Node.js backend
  const checkSession = useCallback(async () => {
    try {
      const response = await authApi.getMe();
      if (response.success && response.data?.user) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("revox_access_token");
        } catch {
          // Ignore localStorage errors
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Route protection effect
  useEffect(() => {
    if (isLoading) return;

    const isPublic = PUBLIC_ROUTES.includes(pathname);
    if (!user && !isPublic) {
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      } else {
        router.replace("/login");
      }
    } else if (user && isPublic) {
      if (typeof window !== "undefined") {
        window.location.href = "/";
      } else {
        router.replace("/");
      }
    }
  }, [user, isLoading, pathname, router]);

  const login = async (email: string, password: string, remember = true) => {
    try {
      const response = await authApi.login({ email, password, remember });
      if (response.success && response.data?.user) {
        setUser(response.data.user);
        toast.success("Signed in successfully", {
          description: `Welcome back, ${response.data.user.name}.`,
        });
        if (typeof window !== "undefined") {
          window.location.href = "/";
        } else {
          router.replace("/");
        }
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to sign in";
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Still clear local state on network error
    } finally {
      setUser(null);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("revox_access_token");
        } catch {
          // Ignore
        }
      }
      toast.success("Signed out", {
        description: "You have been disconnected from the switching console.",
      });
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      } else {
        router.replace("/login");
      }
    }
  };

  const refreshProfile = async () => {
    await checkSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
