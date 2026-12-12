"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { apiFetch, getStoredToken } from "@/libs/api-client";

type SessionState = "checking" | "authenticated" | "anonymous";

type AuthGateProps = {
  children: ReactNode;
  requireAuth: boolean;
};

export function AuthGate({ children, requireAuth }: AuthGateProps) {
  const router = useRouter();
  const [session, setSession] = useState<SessionState>("checking");

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      if (!getStoredToken()) {
        setSession("anonymous");
        return;
      }

      const response = await apiFetch("/api/auth/me").catch(() => null);

      if (!cancelled) {
        setSession(response?.ok ? "authenticated" : "anonymous");
      }
    }

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const shouldRedirectToLogin =
    requireAuth && session === "anonymous";
  const shouldRedirectToApp =
    !requireAuth && session === "authenticated";

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace("/login");
    }

    if (shouldRedirectToApp) {
      router.replace("/dashboard");
    }
  }, [router, shouldRedirectToLogin, shouldRedirectToApp]);

  if (session === "checking" || shouldRedirectToLogin || shouldRedirectToApp) {
    return null;
  }

  return children;
}
