"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { demoAccounts, type DemoRole } from "@/lib/demo-accounts";

export const AUTH_STORAGE_KEY = "autonex-demo-account";

export type AuthAccount = {
  name: string;
  email: string;
  role: DemoRole;
};

type AuthContextValue = {
  account: AuthAccount | null;
  ready: boolean;
  signIn: (account: AuthAccount) => void;
  signOut: () => void;
  homePath: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHomePath(role: DemoRole) {
  const match = demoAccounts.find((item) => item.role === role);
  return match ? match.redirect : "/";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AuthAccount>;
        if (
          typeof parsed.name === "string" &&
          typeof parsed.email === "string" &&
          (parsed.role === "ADMIN" ||
            parsed.role === "SELLER" ||
            parsed.role === "BUYER")
        ) {
          setAccount({
            name: parsed.name,
            email: parsed.email,
            role: parsed.role,
          });
        }
      }
    } catch {
      // Ignore corrupt demo session data.
    }
    setReady(true);
  }, []);

  const signIn = useCallback((next: AuthAccount) => {
    setAccount(next);
    try {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private mode; state still works.
    }
  }, []);

  const signOut = useCallback(() => {
    setAccount(null);
    try {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      account,
      ready,
      signIn,
      signOut,
      homePath: account ? roleHomePath(account.role) : "/",
    }),
    [account, ready, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
