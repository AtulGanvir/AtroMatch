import type { Intent } from "../../../../packages/contracts/src";

export const PROMPTS: Record<string, string> = {
  sunday: "My ideal Sunday is",
  vibe: "My vibe tag is accurate because",
  green: "A green flag I look for",
  together: "Together we could",
  learning: "I'm currently learning",
  disagree: "We can disagree about",
  care: "I feel cared for when",
  city: "The best part of my city is",
};

export const HOW_IT_WORKS =
  "Cosmic Match is one signal, not a verdict. It comes from the Moon positions in a sidereal chart, mapped onto a published curve so 18 of 36 reads as 60%. You can turn the whole layer off. Nothing here tells you what to do.";

export function icebreakers(headline: string, theirVibe: string, yourVibe: string): string[] {
  return [
    `${headline}. Who is calmer when plans change?`,
    `${yourVibe} meets ${theirVibe}. Who picks the place?`,
    `Your tag says ${theirVibe}. What does it get wrong?`,
  ];
}

export function chemistryReading(rows: Array<{ label: string; points: number; max: number }>): string {
  const lines = rows.map((row) => `${row.label}: ${row.points} of ${row.max}`);
  return `A longer look, still not a prediction. ${lines.join(". ")}. The rest is the two of you.`;
}

export function ageFromBirth(date: string, today = new Date()): { age: number; nextBump: string } {
  const [year, month, day] = date.split("-").map(Number);
  let age = today.getUTCFullYear() - year;
  const hadBirthday = today.getUTCMonth() + 1 > month || (today.getUTCMonth() + 1 === month && today.getUTCDate() >= day);
  if (!hadBirthday) age -= 1;
  const nextYear = hadBirthday ? today.getUTCFullYear() + 1 : today.getUTCFullYear();
  const next = new Date(Date.UTC(nextYear, month - 1, day));
  return { age, nextBump: next.toISOString().slice(0, 10) };
}

export function dropDate(now: Date, timeZone: string, dropHour: number): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  const hour = Number(value("hour"));
  const stamp = `${value("year")}-${value("month")}-${value("day")}`;
  if (hour >= dropHour) return stamp;
  const yesterday = new Date(now.getTime() - 86_400_000);
  const y = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(yesterday);
  return y;
}

export function inQuietHours(now: Date, timeZone: string, start: string, end: string): boolean {
  const hourMinute = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  const current = hourMinute.replace(":", "");
  const from = start.replace(":", "");
  const to = end.replace(":", "");
  if (from === to) return false;
  if (from < to) return current >= from && current < to;
  return current >= from || current < to;
}

export function rolesFor(a: string | null, b: string | null): { a: "groom" | "bride" | "neutral"; b: "groom" | "bride" | "neutral" } {
  if (a === "man" && b === "woman") return { a: "groom", b: "bride" };
  if (a === "woman" && b === "man") return { a: "bride", b: "groom" };
  return { a: "neutral", b: "neutral" };
}

export function intentLabel(intent: Intent | null): string {
  if (intent === "marriage") return "Marriage-minded";
  if (intent === "serious") return "Something serious";
  return "Dating with intent";
}

export const PLANS = [
  { id: "plus_week", name: "Plus weekly", amountInr: 99, detail: "See who liked you, a few extra picks, and one match extension.", days: 7 },
  { id: "plus_month", name: "Plus monthly", amountInr: 299, detail: "The weekly set, for a month.", days: 30 },
  { id: "boost", name: "Evening boost", amountInr: 149, detail: "Sit nearer the top of picks near you this evening. Fairness caps still apply.", days: 1 },
  { id: "chemistry", name: "Deep chemistry", amountInr: 199, detail: "A longer plain-language reading for one match. The short version stays free.", days: 0 },
] as const;
