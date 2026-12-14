import type { Photo as PhotoRow, Profile, Prompt as PromptRow } from "@prisma/client";
import type { Photo, PickCard, Prompt, SelfProfile } from "../../../packages/contracts/src";
import { mediaUrl } from "./domain/secrets";

export function photosFor(rows: PhotoRow[], viewerId: string, secret: string, base: string): Photo[] {
  return [...rows]
    .filter((row) => row.moderation === "approved")
    .sort((a, b) => a.position - b.position)
    .map((row) => ({ id: row.id, position: row.position, url: mediaUrl(row.id, viewerId, secret, base) }));
}

export function promptsFor(rows: PromptRow[], library: Record<string, string>): Prompt[] {
  return [...rows]
    .sort((a, b) => a.position - b.position)
    .map((row) => ({
      id: row.id,
      key: row.promptKey,
      prompt: library[row.promptKey] ?? row.promptKey,
      answer: row.answer,
      position: row.position,
    }));
}

export function selfView(
  profile: Profile,
  phone: string,
  status: string,
  photoRows: PhotoRow[],
  promptRows: PromptRow[],
  library: Record<string, string>,
  secret: string,
  base: string,
): SelfProfile {
  return {
    id: profile.userId,
    phone,
    status: status === "active" ? "active" : profile.paused ? "paused" : "onboarding",
    onboardingStep: profile.onboardingStep,
    displayName: profile.displayName,
    gender: profile.gender as SelfProfile["gender"],
    showMe: profile.showMe as SelfProfile["showMe"],
    intent: profile.intent as SelfProfile["intent"],
    ageYears: profile.ageYears,
    verified: Boolean(profile.verifiedAt),
    vibeTag: profile.vibeTag,
    vibeBlurb: profile.vibeBlurb,
    chartApproximate: profile.chartApproximate,
    timePrecision: profile.timePrecision as SelfProfile["timePrecision"],
    nakshatraIndex: profile.nakshatraIndex,
    rashiIndex: profile.rashiIndex,
    pada: profile.pada,
    manglikStatus: profile.manglikStatus,
    manglikEstimated: profile.manglikEstimated,
    photos: photosFor(photoRows, profile.userId, secret, base),
    prompts: promptsFor(promptRows, library),
    heightCm: profile.heightCm,
    work: profile.work,
    education: profile.education,
    languages: profile.languages,
    diet: profile.diet,
    drinking: profile.drinking,
    smoking: profile.smoking,
    religion: profile.religion,
    hideReligion: profile.hideReligion,
    cityLabel: profile.cityLabel,
    timezone: profile.timezone,
    astrologyWeight: profile.astrologyWeight as SelfProfile["astrologyWeight"],
    minCosmic: profile.minCosmic,
    nadiDealbreaker: profile.nadiDealbreaker,
    manglikOptIn: profile.manglikOptIn,
    showVibe: profile.showVibe,
    showMoonDetail: profile.showMoonDetail,
    messagePolicy: profile.messagePolicy as SelfProfile["messagePolicy"],
    readReceipts: profile.readReceipts,
    showPreview: profile.showPreview,
    maxDistanceKm: profile.maxDistanceKm,
    ageMin: profile.ageMin,
    ageMax: profile.ageMax,
    onlyVerified: profile.onlyVerified,
    paused: profile.paused,
    birthEdits: profile.birthEdits,
    notifications: {
      picks: profile.notifPicks,
      likes: profile.notifLikes,
      matches: profile.notifMatches,
      messages: profile.notifMessages,
      quietStart: profile.quietStart,
      quietEnd: profile.quietEnd,
    },
    plusUntil: profile.plusUntil?.toISOString() ?? null,
  };
}

export function cardView(input: {
  profile: Profile;
  photos: PhotoRow[];
  prompts: PromptRow[];
  library: Record<string, string>;
  viewerId: string;
  secret: string;
  base: string;
  distanceKm: number;
  cosmic: number | null;
  headline: string | null;
  watchout: string | null;
  standout: boolean;
}): PickCard {
  const vibe = input.profile.showVibe ? input.profile.vibeTag : null;
  return {
    id: input.profile.userId,
    displayName: input.profile.displayName ?? "Member",
    ageYears: input.profile.ageYears ?? 0,
    distanceKm: Math.max(1, Math.round(input.distanceKm)),
    verified: Boolean(input.profile.verifiedAt),
    vibeTag: vibe,
    cosmic: input.cosmic,
    headline: input.headline,
    watchout: input.watchout,
    standout: input.standout,
    photos: photosFor(input.photos, input.viewerId, input.secret, input.base),
    prompts: promptsFor(input.prompts, input.library),
    heightCm: input.profile.heightCm,
    work: input.profile.work,
    education: input.profile.education,
    languages: input.profile.languages,
    diet: input.profile.diet,
    drinking: input.profile.drinking,
    smoking: input.profile.smoking,
    intent: input.profile.intent as PickCard["intent"],
    cityLabel: input.profile.cityLabel,
  };
}
