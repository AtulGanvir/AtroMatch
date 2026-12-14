import type { AstrologyWeight } from "../../../../packages/contracts/src";

export const WEIGHTS: Record<AstrologyWeight, number> = {
  off: 0,
  light: 0.15,
  balanced: 0.3,
  stars: 0.5,
};

export interface RankInput {
  guna: number;
  weight: AstrologyWeight;
  manglikPenalty: boolean;
  preference: number;
  mutual: number;
  responsiveness: number;
  quality: number;
}

/** Published blend. The four non-astro weights keep their ratios in whatever remains. */
export function rankScore(input: RankInput): number {
  const astroWeight = WEIGHTS[input.weight];
  const scale = (1 - astroWeight) / 0.7;
  const astro = (input.guna / 36) * (input.manglikPenalty ? 0.85 : 1);
  const rest = 0.25 * input.preference + 0.2 * input.mutual + 0.15 * input.responsiveness + 0.1 * input.quality;
  return 100 * (astroWeight * astro + scale * rest);
}

export interface FitInput {
  intent: string | null;
  theirIntent: string | null;
  distanceKm: number;
  maxDistanceKm: number;
  diet: string | null;
  theirDiet: string | null;
  drinking: string | null;
  theirDrinking: string | null;
  smoking: string | null;
  theirSmoking: string | null;
  languages: string[];
  theirLanguages: string[];
}

export function preferenceFit(input: FitInput): number {
  const parts: number[] = [input.intent && input.theirIntent && input.intent === input.theirIntent ? 1 : 0.4];
  const cap = Math.max(input.maxDistanceKm, 1);
  parts.push(1 - Math.min(input.distanceKm / cap, 1));
  const lifestyles: Array<[string | null, string | null]> = [
    [input.diet, input.theirDiet],
    [input.drinking, input.theirDrinking],
    [input.smoking, input.theirSmoking],
  ];
  for (const [mine, theirs] of lifestyles) {
    if (mine && theirs) parts.push(mine === theirs ? 1 : 0.3);
  }
  if (input.languages.length && input.theirLanguages.length) {
    const shared = input.languages.some((language) => input.theirLanguages.includes(language));
    parts.push(shared ? 1 : 0.2);
  }
  return parts.reduce((sum, value) => sum + value, 0) / parts.length;
}

export function responsiveness(lastActiveAt: Date, now: Date, received: number, replied: number): number {
  const hours = (now.getTime() - lastActiveAt.getTime()) / 3_600_000;
  const activity = hours <= 24 ? 1 : hours <= 72 ? 0.7 : hours <= 168 ? 0.4 : 0.1;
  const reply = received >= 3 ? Math.min(replied / received, 1) : 0.5;
  return 0.6 * activity + 0.4 * reply;
}

export function profileQuality(photoCount: number, promptCount: number, verified: boolean): number {
  return Math.min(photoCount / 5, 1) * 0.5 + Math.min(promptCount / 3, 1) * 0.3 + (verified ? 0.2 : 0);
}

export function diversify<T extends { id: string; vibe: string | null; cosmic: number; rank: number }>(
  ranked: T[],
  limit = 12,
): Array<T & { standout: boolean }> {
  const cap = Math.max(1, Math.floor(limit * 0.4));
  const counts = new Map<string, number>();
  const chosen: T[] = [];
  for (const candidate of ranked) {
    const key = candidate.vibe ?? "none";
    const used = counts.get(key) ?? 0;
    if (used >= cap) continue;
    counts.set(key, used + 1);
    chosen.push(candidate);
    if (chosen.length === limit) break;
  }
  const standouts = [...chosen].sort((a, b) => b.cosmic - a.cosmic).slice(0, 2).map((item) => item.id);
  const marked = chosen.map((item) => ({ ...item, standout: standouts.includes(item.id) }));
  return marked.sort((a, b) => Number(b.standout) - Number(a.standout) || b.rank - a.rank);
}
