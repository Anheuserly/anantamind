"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useState } from "react";
import type { Models } from "appwrite";
import { getBrowserAccount, ID } from "@/lib/appwrite/client";
import { isAppwritePublicConfigured } from "@/lib/appwrite/config";

type AuthContextValue = {
  user: Models.User<Models.Preferences> | null;
  jwt: string | null;
  loading: boolean;
  isConfigured: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchJwt(): Promise<string | null> {
  try {
    const session = await getBrowserAccount().createJWT();
    return session.jwt;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
  const [jwt, setJwt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isConfigured = isAppwritePublicConfigured();

  const refreshSession = useCallback(async () => {
    if (!isConfigured) {
      setUser(null);
      setJwt(null);
      setLoading(false);
      return;
    }

    try {
      const [nextUser, nextJwt] = await Promise.all([getBrowserAccount().get(), fetchJwt()]);
      setUser(nextUser);
      setJwt(nextJwt);
    } catch {
      setUser(null);
      setJwt(null);
    } finally {
      setLoading(false);
    }
  }, [isConfigured]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const value: AuthContextValue = {
    user,
    jwt,
    loading,
    isConfigured,
    async signIn(email: string, password: string) {
      if (!isConfigured) {
        throw new Error("Appwrite public environment variables are missing.");
      }

      await getBrowserAccount().createEmailPasswordSession(email, password);
      setLoading(true);
      await refreshSession();
    },
    async signUp(name: string, email: string, password: string) {
      if (!isConfigured) {
        throw new Error("Appwrite public environment variables are missing.");
      }

      await getBrowserAccount().create(ID.unique(), email, password, name);
      await getBrowserAccount().createEmailPasswordSession(email, password);
      setLoading(true);
      await refreshSession();
    },
    async signOut() {
      if (!isConfigured) {
        return;
      }

      await getBrowserAccount().deleteSession("current");
      startTransition(() => {
        setUser(null);
        setJwt(null);
        setLoading(false);
      });
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider.");
  }

  return context;
}
