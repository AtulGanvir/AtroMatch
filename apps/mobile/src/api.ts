import { Platform } from "react-native";
import type { DateIdea, MatchSummary, MoonMood, PickCard, SelfProfile, StoryCard, WhyMatch, ChatMessage, Plan } from "../../../packages/contracts/src";

const base = process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:8088";

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, token: string | null, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("content-type", "application/json");
  const response = await fetch(`${base}${path}`, { ...init, headers });
  const text = await response.text();
  const payload = text ? (JSON.parse(text) as T & { error?: { code: string; message: string } }) : ({} as T);
  if (!response.ok) {
    const error = (payload as { error?: { code: string; message: string } }).error;
    throw new ApiError(error?.code ?? "error", error?.message ?? "Something went wrong. Try again.");
  }
  return payload;
}

export const api = {
  requestOtp: (phone: string) => request<{ sent: true; devCode?: string }>("/v1/auth/otp", null, { method: "POST", body: JSON.stringify({ phone }) }),
  verify: (phone: string, code: string) =>
    request<{ accessToken: string; refreshToken: string }>("/v1/auth/verify", null, { method: "POST", body: JSON.stringify({ phone, code }) }),
  me: (token: string) => request<SelfProfile>("/v1/me", token),
  basics: (token: string, body: unknown) => request<SelfProfile>("/v1/me/basics", token, { method: "POST", body: JSON.stringify(body) }),
  birth: (token: string, body: unknown) => request<SelfProfile>("/v1/me/birth", token, { method: "POST", body: JSON.stringify(body) }),
  places: (token: string, q: string) => request<{ places: Array<{ id: string; label: string; latitude: number; longitude: number; timezone: string }> }>(`/v1/places?q=${encodeURIComponent(q)}`, token),
  upload: async (token: string, path: string, file: { uri: string; name: string; type: string }) => {
    const form = new FormData();
    if (Platform.OS === "web") {
      const fetched = await fetch(file.uri);
      form.append("file", await fetched.blob(), file.name);
    } else {
      form.append("file", file as unknown as Blob);
    }
    return request<SelfProfile>(path, token, { method: "POST", body: form });
  },
  prompts: (token: string, prompts: Array<{ key: string; answer: string }>) =>
    request<SelfProfile>("/v1/me/prompts", token, { method: "PUT", body: JSON.stringify({ prompts }) }),
  lifestyle: (token: string, body: unknown) => request<SelfProfile>("/v1/me/lifestyle", token, { method: "POST", body: JSON.stringify(body) }),
  preferences: (token: string, body: unknown) => request<SelfProfile>("/v1/me/preferences", token, { method: "POST", body: JSON.stringify(body) }),
  activate: (token: string) => request<SelfProfile>("/v1/me/activate", token, { method: "POST" }),
  picks: (token: string) => request<{ cards: PickCard[] }>("/v1/picks", token),
  like: (token: string, id: string, note?: string) =>
    request<{ matched: boolean; matchId?: string }>(`/v1/picks/${id}/like`, token, { method: "POST", body: JSON.stringify({ note }) }),
  pass: (token: string, id: string) => request<{ ok: true }>(`/v1/picks/${id}/pass`, token, { method: "POST", body: "{}" }),
  likes: (token: string) => request<{ locked: boolean; count: number; people: PickCard[] }>("/v1/likes", token),
  matches: (token: string) => request<MatchSummary[]>("/v1/matches", token),
  messages: (token: string, id: string) => request<ChatMessage[]>(`/v1/matches/${id}/messages`, token),
  send: (token: string, id: string, body: string) =>
    request<ChatMessage>(`/v1/matches/${id}/messages`, token, { method: "POST", body: JSON.stringify({ body }) }),
  why: (token: string, id: string) => request<WhyMatch>(`/v1/matches/${id}/why`, token),
  story: (token: string, id: string) => request<{ cards: StoryCard[] }>(`/v1/matches/${id}/story`, token),
  dates: (token: string, id: string) => request<{ ideas: DateIdea[] }>(`/v1/matches/${id}/dates`, token),
  icebreakers: (token: string, id: string) => request<string[]>(`/v1/matches/${id}/icebreakers`, token),
  mood: (token: string) => request<MoonMood>("/v1/mood", token),
  plans: (token: string) => request<{ plans: Plan[]; enabled: boolean }>("/v1/billing/plans", token),
  checkout: (token: string, planId: string, matchId?: string) =>
    request<{ status: string }>(`/v1/billing/checkout`, token, { method: "POST", body: JSON.stringify({ planId, matchId }) }),
  block: (token: string, userId: string) => request("/v1/safety/block", token, { method: "POST", body: JSON.stringify({ userId }) }),
  report: (token: string, targetId: string, reason: string) =>
    request("/v1/safety/report", token, { method: "POST", body: JSON.stringify({ targetId, reason }) }),
  logout: (refreshToken: string) => request("/v1/auth/logout", null, { method: "POST", body: JSON.stringify({ refreshToken }) }),
  remove: (token: string) => request("/v1/me", token, { method: "DELETE" }),
};
