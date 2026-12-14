/** Shared API shapes for the mobile app and the NestJS service. */

export type AstrologyWeight = "off" | "light" | "balanced" | "stars";
export type Intent = "dating" | "serious" | "marriage";
export type Gender = "woman" | "man" | "nonbinary";
export type ShowMe = "women" | "men" | "everyone";
export type TimePrecision = "exact" | "morning" | "afternoon" | "evening" | "night" | "unknown";
export type MessagePolicy = "anyone" | "i_first" | "verified_only";

export interface ApiError {
  error: { code: string; message: string };
}

export interface Photo {
  id: string;
  url: string;
  position: number;
}

export interface Prompt {
  id: string;
  key: string;
  prompt: string;
  answer: string;
  position: number;
}

export interface SelfProfile {
  id: string;
  phone: string;
  status: "onboarding" | "active" | "paused";
  onboardingStep: string;
  displayName: string | null;
  gender: Gender | null;
  showMe: ShowMe | null;
  intent: Intent | null;
  ageYears: number | null;
  verified: boolean;
  vibeTag: string | null;
  vibeBlurb: string | null;
  chartApproximate: boolean;
  timePrecision: TimePrecision | null;
  nakshatraIndex: number | null;
  rashiIndex: number | null;
  pada: number | null;
  manglikStatus: string | null;
  manglikEstimated: boolean;
  photos: Photo[];
  prompts: Prompt[];
  heightCm: number | null;
  work: string | null;
  education: string | null;
  languages: string[];
  diet: string | null;
  drinking: string | null;
  smoking: string | null;
  religion: string | null;
  hideReligion: boolean;
  cityLabel: string | null;
  timezone: string;
  astrologyWeight: AstrologyWeight;
  minCosmic: number | null;
  nadiDealbreaker: boolean;
  manglikOptIn: boolean;
  showVibe: boolean;
  showMoonDetail: boolean;
  messagePolicy: MessagePolicy;
  readReceipts: boolean;
  showPreview: boolean;
  maxDistanceKm: number;
  ageMin: number;
  ageMax: number;
  onlyVerified: boolean;
  paused: boolean;
  birthEdits: number;
  notifications: {
    picks: boolean;
    likes: boolean;
    matches: boolean;
    messages: boolean;
    quietStart: string;
    quietEnd: string;
  };
  plusUntil: string | null;
}

export interface PickCard {
  id: string;
  displayName: string;
  ageYears: number;
  distanceKm: number;
  verified: boolean;
  vibeTag: string | null;
  cosmic: number | null;
  headline: string | null;
  watchout: string | null;
  standout: boolean;
  photos: Photo[];
  prompts: Prompt[];
  heightCm: number | null;
  work: string | null;
  education: string | null;
  languages: string[];
  diet: string | null;
  drinking: string | null;
  smoking: string | null;
  intent: Intent | null;
  cityLabel: string | null;
}

export interface KootaRow {
  key: string;
  label: string;
  vedic: string;
  points: number;
  pointsLabel: string;
  max: number;
  cancelled: boolean;
  full: boolean;
}

export interface WhyMatch {
  cosmic: number;
  total: number;
  max: number;
  headline: string;
  watchout: string | null;
  kootas: KootaRow[];
  cancellations: string[];
  you: { vibeTag: string; nakshatra?: string; rashi?: string };
  them: { vibeTag: string; nakshatra?: string; rashi?: string };
  manglikLine: string | null;
  howItWorks: string;
}

export interface MatchSummary {
  id: string;
  expiresAt: string;
  extended: boolean;
  canExtend: boolean;
  other: PickCard;
  lastMessage: { body: string; at: string; mine: boolean } | null;
  unread: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  mine: boolean;
}

export interface MoonMood {
  title: string;
  body: string;
  tone: string;
  todayVibe: string;
  todayBlurb: string;
  date: string;
}

export interface StoryCard {
  kicker: string;
  title: string;
  body: string;
}

export interface DateIdea {
  title: string;
  why: string;
}

export interface Plan {
  id: string;
  name: string;
  amountInr: number;
  detail: string;
}
