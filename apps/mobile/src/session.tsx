import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import type { SelfProfile } from "../../../packages/contracts/src";
import { api } from "@/api";

interface SessionValue {
  ready: boolean;
  token: string | null;
  refreshToken: string | null;
  profile: SelfProfile | null;
  setSession: (access: string, refresh: string) => Promise<void>;
  refreshProfile: () => Promise<SelfProfile | null>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

async function read(key: string): Promise<string | null> {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function write(key: string, value: string | null): Promise<void> {
  if (Platform.OS === "web") {
    if (value == null) globalThis.localStorage?.removeItem(key);
    else globalThis.localStorage?.setItem(key, value);
    return;
  }
  if (value == null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<SelfProfile | null>(null);

  async function refreshProfile(access = token): Promise<SelfProfile | null> {
    if (!access) return null;
    const next = await api.me(access);
    setProfile(next);
    return next;
  }

  async function setSession(access: string, refresh: string) {
    setToken(access);
    setRefreshToken(refresh);
    await write("access", access);
    await write("refresh", refresh);
    await refreshProfile(access);
  }

  async function signOut() {
    if (refreshToken) await api.logout(refreshToken).catch(() => undefined);
    setToken(null);
    setRefreshToken(null);
    setProfile(null);
    await write("access", null);
    await write("refresh", null);
  }

  useEffect(() => {
    void (async () => {
      const access = await read("access");
      const refresh = await read("refresh");
      setToken(access);
      setRefreshToken(refresh);
      if (access) await refreshProfile(access).catch(() => undefined);
      setReady(true);
    })();
  }, []);

  return <SessionContext.Provider value={{ ready, token, refreshToken, profile, setSession, refreshProfile, signOut }}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("Session missing");
  return value;
}

export function destination(profile: SelfProfile | null, token: string | null): string {
  if (!token || !profile) return "/welcome";
  if (profile.status === "active") return "/picks";
  switch (profile.onboardingStep) {
    case "birth":
      return "/birth";
    case "photos":
      return "/photos";
    case "selfie":
      return "/selfie";
    case "prompts":
      return "/prompts";
    case "lifestyle":
      return "/lifestyle";
    case "preferences":
    case "ready":
      return "/preferences";
    default:
      return "/basics";
  }
}
