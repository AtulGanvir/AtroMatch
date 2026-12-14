import { Inject, Injectable } from "@nestjs/common";
import type { Profile } from "@prisma/client";
import type { PickCard } from "../../../packages/contracts/src";
import { AstroClient, KootaIndex, type BatchRow } from "./astro.client";
import type { AppConfig } from "./config";
import { isManglik } from "./domain/cosmic";
import { PROMPTS, dropDate } from "./domain/copy";
import { diversify, preferenceFit, profileQuality, rankScore, responsiveness } from "./domain/ranking";
import { fail } from "./http";
import { cardView } from "./present";
import { PrismaService } from "./prisma.service";

@Injectable()
export class DiscoveryService {
  private readonly index: KootaIndex;

  constructor(
    private readonly prisma: PrismaService,
    private readonly astro: AstroClient,
    @Inject("CONFIG") private readonly config: AppConfig,
  ) {
    this.index = new KootaIndex(astro);
  }

  async picks(userId: string): Promise<{ dropsAtHour: number; cards: PickCard[] }> {
    const me = await this.prisma.profile.findUnique({ where: { userId }, include: { user: true } });
    if (!me || me.user.status !== "active" || me.paused) fail(409, "not_active", "Finish your profile, or unpause it, to see picks.");
    if (me.lat == null || me.lon == null || me.moonLon == null || !me.gender) fail(400, "incomplete", "Add your city and birth details first.");
    const today = dropDate(new Date(), me.timezone, this.config.picksAllowEarly ? 0 : this.config.dropHour);
    let drop = await this.prisma.dailyDrop.findUnique({ where: { userId_dropDate: { userId, dropDate: today } } });
    if (!drop) drop = await this.buildDrop(me, today);
    return { dropsAtHour: this.config.dropHour, cards: await this.hydrate(me, drop.candidateIds, drop.standoutIds) };
  }

  private async buildDrop(me: Profile, dropDateKey: string) {
    const meters = me.maxDistanceKm * 1000;
    const rows = await this.prisma.$queryRaw<Array<{ userId: string; km: number }>>`
      SELECT p."userId" as "userId",
             ST_Distance(p.location, ST_SetSRID(ST_MakePoint(${me.lon}, ${me.lat}), 4326)::geography) / 1000 AS km
      FROM "Profile" p
      JOIN "User" u ON u.id = p."userId"
      WHERE u.status = 'active'
        AND p.paused = false
        AND p."userId" <> ${me.userId}
        AND p.location IS NOT NULL
        AND p."moonLon" IS NOT NULL
        AND p."ageYears" BETWEEN ${me.ageMin} AND ${me.ageMax}
        AND ST_DWithin(p.location, ST_SetSRID(ST_MakePoint(${me.lon}, ${me.lat}), 4326)::geography, ${meters})
        AND (${me.showMe} = 'everyone' OR (${me.showMe} = 'women' AND p.gender = 'woman') OR (${me.showMe} = 'men' AND p.gender = 'man'))
        AND (p."showMe" = 'everyone' OR (p."showMe" = 'women' AND ${me.gender} = 'woman') OR (p."showMe" = 'men' AND ${me.gender} = 'man'))
        AND (p."onlyVerified" = false OR ${Boolean(me.verifiedAt)} = true)
        AND (${me.onlyVerified} = false OR p."verifiedAt" IS NOT NULL)
        AND NOT EXISTS (
          SELECT 1 FROM "Block" b
          WHERE (b."blockerId" = ${me.userId} AND b."blockedId" = p."userId")
             OR (b."blockerId" = p."userId" AND b."blockedId" = ${me.userId})
        )
        AND NOT EXISTS (
          SELECT 1 FROM "Pass" s
          WHERE s."fromId" = ${me.userId} AND s."toId" = p."userId" AND s."createdAt" > NOW() - INTERVAL '30 days'
        )
        AND NOT EXISTS (SELECT 1 FROM "Like" l WHERE l."fromId" = ${me.userId} AND l."toId" = p."userId")
        AND NOT EXISTS (
          SELECT 1 FROM "Match" m
          WHERE m."unmatchedAt" IS NULL
            AND ((m."userA" = ${me.userId} AND m."userB" = p."userId") OR (m."userB" = ${me.userId} AND m."userA" = p."userId"))
        )
      ORDER BY km ASC
      LIMIT 200
    `;
    const distance = new Map(rows.map((row) => [row.userId, Number(row.km)]));
    const people = await this.prisma.profile.findMany({
      where: { userId: { in: rows.map((row) => row.userId) } },
      include: { photos: true, prompts: true },
    });
    const eligible = people.filter((person) => !this.dealbreaker(me, person));
    let scored: BatchRow[] = [];
    if (me.astrologyWeight !== "off" && eligible.length) {
      const roles = this.roles(me, eligible);
      scored = await this.scorePeople(me, eligible, roles.self, roles.other);
    }
    const byId = new Map(scored.map((row) => [row.id, row]));
    const poolLarge = rows.length >= 40;
    const ranked = eligible
      .map((person) => {
        const astro = byId.get(person.userId);
        if (me.nadiDealbreaker && astro?.nadiDosha) return null;
        if (me.minCosmic != null && me.astrologyWeight !== "off" && (astro?.cosmic ?? 0) < me.minCosmic) return null;
        const guna = astro?.total ?? 18;
        const penalty = Boolean(me.manglikOptIn && astro?.manglikMismatch && !me.manglikEstimated && !person.manglikEstimated);
        const score = rankScore({
          guna,
          weight: me.astrologyWeight as "off" | "light" | "balanced" | "stars",
          manglikPenalty: penalty,
          preference: preferenceFit({
            intent: me.intent,
            theirIntent: person.intent,
            distanceKm: distance.get(person.userId) ?? me.maxDistanceKm,
            maxDistanceKm: me.maxDistanceKm,
            diet: me.diet,
            theirDiet: person.diet,
            drinking: me.drinking,
            theirDrinking: person.drinking,
            smoking: me.smoking,
            theirSmoking: person.smoking,
            languages: me.languages,
            theirLanguages: person.languages,
          }),
          mutual: 0.5,
          responsiveness: responsiveness(person.lastActiveAt, new Date(), person.messagesReceived, person.messagesReplied),
          quality: profileQuality(person.photos.length, person.prompts.length, Boolean(person.verifiedAt)),
        });
        const boosted = person.boostUntil && person.boostUntil > new Date() ? score + 15 : score;
        if (poolLarge && boosted < 45) return null;
        return { id: person.userId, vibe: person.vibeTag, cosmic: astro?.cosmic ?? 0, rank: boosted };
      })
      .filter((row): row is { id: string; vibe: string | null; cosmic: number; rank: number } => row != null)
      .sort((a, b) => b.rank - a.rank);
    const chosen = diversify(ranked, 12);
    const created = await this.prisma.dailyDrop.upsert({
      where: { userId_dropDate: { userId: me.userId, dropDate: dropDateKey } },
      update: { candidateIds: chosen.map((row) => row.id), standoutIds: chosen.filter((row) => row.standout).map((row) => row.id) },
      create: {
        userId: me.userId,
        dropDate: dropDateKey,
        candidateIds: chosen.map((row) => row.id),
        standoutIds: chosen.filter((row) => row.standout).map((row) => row.id),
      },
    });
    return created;
  }

  private async hydrate(me: Profile, ids: string[], standouts: string[]): Promise<PickCard[]> {
    if (!ids.length || me.moonLon == null) return [];
    const people = await this.prisma.profile.findMany({
      where: { userId: { in: ids } },
      include: { photos: true, prompts: true },
    });
    const order = new Map(ids.map((id, index) => [id, index]));
    let reports: BatchRow[] = [];
    if (me.astrologyWeight !== "off") {
      const roles = this.roles(me, people);
      reports = await this.scorePeople(me, people, roles.self, roles.other);
    }
    const byId = new Map(reports.map((row) => [row.id, row]));
    return people
      .sort((a, b) => (order.get(a.userId) ?? 0) - (order.get(b.userId) ?? 0))
      .map((person) => {
        const astro = byId.get(person.userId);
        const km = this.km(me.lat ?? 0, me.lon ?? 0, person.lat ?? me.lat ?? 0, person.lon ?? me.lon ?? 0);
        return cardView({
          profile: person,
          photos: person.photos,
          prompts: person.prompts,
          library: PROMPTS,
          viewerId: me.userId,
          secret: this.config.jwtSecret,
          base: this.config.mediaBase,
          distanceKm: km,
          cosmic: me.astrologyWeight === "off" ? null : (astro?.cosmic ?? null),
          headline: this.reasonLine(me, person, km, astro?.headline ?? null),
          watchout: null,
          standout: standouts.includes(person.userId),
        });
      });
  }

  private async scorePeople(
    me: Profile,
    people: Profile[],
    selfRole: "groom" | "bride" | "neutral",
    otherRole: "groom" | "bride" | "neutral",
  ): Promise<BatchRow[]> {
    const mePada = this.padaIndex(me);
    if (mePada == null) return [];
    try {
      await this.index.load();
    } catch {
      fail(503, "chart_unavailable", "Picks are briefly unavailable. Try again in a minute.");
    }
    return people.flatMap((person) => {
      const pada = this.padaIndex(person);
      if (pada == null) return [];
      const score = this.index.score(mePada, pada, selfRole, otherRole);
      if (!score) return [];
      const mismatch = isManglik(me.manglikStatus) !== isManglik(person.manglikStatus);
      return [{ id: person.userId, total: score.total, cosmic: score.cosmic, headline: score.headline, nadiDosha: score.nadiDosha, manglikMismatch: mismatch, topKoota: "gana" }];
    });
  }

  private padaIndex(profile: Profile): number | null {
    if (profile.nakshatraIndex == null || profile.pada == null) return null;
    return profile.nakshatraIndex * 4 + (profile.pada - 1);
  }

  private roles(me: Profile, people: Profile[]): { self: "groom" | "bride" | "neutral"; other: "groom" | "bride" | "neutral" } {
    if (me.gender === "man" && people.every((person) => person.gender === "woman")) return { self: "groom", other: "bride" };
    if (me.gender === "woman" && people.every((person) => person.gender === "man")) return { self: "bride", other: "groom" };
    return { self: "neutral", other: "neutral" };
  }

  private facts(subject: Profile, role: "groom" | "bride" | "neutral") {
    return {
      moonLon: subject.moonLon ?? 0,
      role,
      manglikStatus: subject.manglikStatus ?? "none",
      manglikEstimated: subject.manglikEstimated,
    };
  }

  private dealbreaker(me: Profile, them: Profile): boolean {
    if (me.dietDealbreaker && me.diet && them.diet && me.diet !== them.diet) return true;
    if (me.drinkDealbreaker && me.drinking && them.drinking && me.drinking !== them.drinking) return true;
    if (me.smokeDealbreaker && me.smoking && them.smoking && me.smoking !== them.smoking) return true;
    if (me.religionDealbreaker && me.religion && them.religion && me.religion !== them.religion) return true;
    return false;
  }

  private reasonLine(me: Profile, them: Profile & { languages: string[] }, km: number, astroLine: string | null): string | null {
    const preference = this.preferenceLine(me, them, km);
    if (me.astrologyWeight === "off") return preference;
    if (me.astrologyWeight === "light") {
      const first = astroLine?.split(" · ")[0];
      return [first, preference].filter(Boolean).join(" · ") || null;
    }
    return astroLine;
  }

  private preferenceLine(me: Profile, them: Profile, km: number): string | null {
    const bits: string[] = [];
    if (me.intent && me.intent === them.intent) bits.push("Same intent");
    if (me.diet && me.diet === them.diet) bits.push(`Both ${me.diet}`);
    const shared = me.languages.find((language) => them.languages.includes(language));
    if (shared) bits.push(`Both speak ${shared}`);
    if (!bits.length) bits.push(`Lives ${Math.max(1, Math.round(km))} km away`);
    return bits.slice(0, 2).join(" · ");
  }

  private km(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}
