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
import { apiFetch } from "@/lib/api";
import { demoAccounts, type DemoRole } from "@/lib/demo-accounts";

export const AUTH_STORAGE_KEY = "autonex-demo-account";

export type AuthAccount = {
  id?: string;
  name: string;
  email: string;
  role: DemoRole;
};

type StoredAccount = AuthAccount & {
  source?: "api" | "demo";
};

type AuthContextValue = {
  account: AuthAccount | null;
  ready: boolean;
  signIn: (account: AuthAccount, source?: "api" | "demo") => void;
  signOut: () => void;
  homePath: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHomePath(role: DemoRole) {
  const match = demoAccounts.find((item) => item.role === role);
  return match ? match.redirect : "/";
}

function isValidRole(value: unknown): value is DemoRole {
  return value === "ADMIN" || value === "SELLER" || value === "BUYER";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let storedSource: "api" | "demo" | undefined;

    async function hydrateSession() {
      try {
        const data = await apiFetch<{
          user?: {
            id?: unknown;
            nama?: unknown;
            email?: unknown;
            role?: unknown;
          };
        }>("/api/auth/saya", { method: "GET" });
        if (!active) return;

        const user = data?.user;
        if (
          user &&
          typeof user.nama === "string" &&
          typeof user.email === "string" &&
          isValidRole(user.role)
        ) {
          const next: StoredAccount = {
            id: typeof user.id === "string" ? user.id : undefined,
            name: user.nama,
            email: user.email,
            role: user.role,
            source: "api",
          };
          setAccount({
            id: next.id,
            name: next.name,
            email: next.email,
            role: next.role,
          });
          try {
            window.sessionStorage.setItem(
              AUTH_STORAGE_KEY,
              JSON.stringify(next),
            );
          } catch {
            // Storage can be unavailable in private mode.
          }
        }
      } catch (error) {
        if (!active) return;
        const status =
          error && typeof error === "object" && "status" in error
            ? (error as { status: unknown }).status
            : undefined;
        if (status === 401 && storedSource === "api") {
          setAccount(null);
          try {
            window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
          } catch {
            // Ignore storage errors.
          }
        }
      } finally {
        if (active) setReady(true);
      }
    }

    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredAccount>;
          if (
            typeof parsed.name === "string" &&
            typeof parsed.email === "string" &&
            isValidRole(parsed.role)
          ) {
            storedSource = parsed.source;
            setAccount({
              id: typeof parsed.id === "string" ? parsed.id : undefined,
              name: parsed.name,
              email: parsed.email,
              role: parsed.role,
            });
          }
        }
      } catch {
        // Ignore corrupt demo session data.
      }
      void hydrateSession();
    });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(
    (next: AuthAccount, source: "api" | "demo" = "demo") => {
      setAccount(next);
      try {
        const payload: StoredAccount = { ...next, source };
        window.sessionStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify(payload),
        );
      } catch {
        // Storage can be unavailable in private mode; state still works.
      }
    },
    [],
  );

  const signOut = useCallback(() => {
    setAccount(null);
    try {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    void apiFetch("/api/auth/keluar", {
      method: "POST",
    }).catch(() => null);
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
