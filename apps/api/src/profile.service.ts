import { Inject, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { SelfProfile } from "../../../packages/contracts/src";
import { AstroClient } from "./astro.client";
import type { AppConfig } from "./config";
import { PROMPTS, ageFromBirth } from "./domain/copy";
import { decryptJson, encryptJson } from "./domain/secrets";
import { fail } from "./http";
import { selfView } from "./present";
import type { Checker, ObjectStore } from "./providers";
import { PrismaService } from "./prisma.service";

interface BirthRecord {
  date: string;
  time: string | null;
  timePrecision: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  placeLabel?: string;
}

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly astro: AstroClient,
    @Inject("CONFIG") private readonly config: AppConfig,
    @Inject("STORE") private readonly store: ObjectStore,
    @Inject("MODERATION") private readonly moderation: Checker,
    @Inject("LIVENESS") private readonly liveness: Checker,
  ) {}

  async me(userId: string): Promise<SelfProfile> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: { include: { photos: true, prompts: true } } },
    });
    if (!user?.profile || user.deletedAt) fail(404, "not_found", "We couldn't find that account.");
    return selfView(user.profile, user.phoneE164, user.status, user.profile.photos, user.profile.prompts, PROMPTS, this.config.jwtSecret, this.config.mediaBase);
  }

  async basics(userId: string, input: { displayName: string; bornOn: string; gender: string; showMe: string; intent: string }): Promise<SelfProfile> {
    const { age, nextBump } = ageFromBirth(input.bornOn);
    if (age < 18 || age > 90) fail(400, "age_gate", "Astro Match is for adults 18 and over.");
    const profile = await this.own(userId);
    const prior = profile.birthCipher ? decryptJson<BirthRecord>(Buffer.from(profile.birthCipher), this.config.birthKey) : null;
    const cipher = encryptJson({ ...(prior ?? {}), date: input.bornOn, time: prior?.time ?? null, timePrecision: prior?.timePrecision ?? "unknown" }, this.config.birthKey);
    await this.prisma.profile.update({
      where: { userId },
      data: {
        displayName: input.displayName.trim(),
        gender: input.gender,
        showMe: input.showMe,
        intent: input.intent,
        ageYears: age,
        nextAgeBumpOn: new Date(nextBump),
        birthCipher: new Uint8Array(cipher),
        onboardingStep: "birth",
      },
    });
    return this.me(userId);
  }

  async birth(
    userId: string,
    input: {
      time: string | null;
      timePrecision: string;
      latitude: number;
      longitude: number;
      timezone: string;
      placeLabel: string;
      followup?: "morning" | "evening" | "skip" | null;
    },
  ): Promise<SelfProfile | { needsFollowup: true; question: string; options: string[] }> {
    const profile = await this.own(userId);
    if (!profile.birthCipher) fail(400, "missing_basics", "Add your name and birthday first.");
    if (profile.moonLon != null && profile.birthEdits >= 1) {
      fail(409, "birth_locked", "Birth details can be corrected once. That correction is already used.");
    }
    const prior = decryptJson<BirthRecord>(Buffer.from(profile.birthCipher), this.config.birthKey);
    let chart;
    try {
      chart = await this.astro.chart({
        date: prior.date,
        time: input.time,
        timePrecision: input.timePrecision,
        latitude: input.latitude,
        longitude: input.longitude,
        timezone: input.timezone,
        followup: input.followup ?? null,
      });
    } catch (error) {
      fail(502, "chart_unavailable", error instanceof Error ? error.message : "The chart service is unavailable.");
    }
    if (chart.needsFollowup) {
      return { needsFollowup: true, question: chart.question ?? "Were you born closer to morning or evening?", options: chart.options ?? ["morning", "evening"] };
    }
    const cipher = encryptJson(
      {
        date: prior.date,
        time: input.time,
        timePrecision: input.timePrecision,
        latitude: input.latitude,
        longitude: input.longitude,
        timezone: input.timezone,
        placeLabel: input.placeLabel,
      },
      this.config.birthKey,
    );
    await this.prisma.profile.update({
      where: { userId },
      data: {
        birthCipher: new Uint8Array(cipher),
        timePrecision: input.timePrecision,
        chartApproximate: chart.approximate,
        vibeTag: chart.vibeTag,
        vibeBlurb: chart.vibeBlurb,
        nakshatraIndex: chart.nakshatraIndex,
        pada: chart.pada,
        rashiIndex: chart.rashiIndex,
        moonLon: chart.moonLon,
        manglikStatus: chart.manglikStatus,
        manglikEstimated: chart.manglikEstimated,
        birthEdits: profile.moonLon == null ? 0 : profile.birthEdits + 1,
        onboardingStep: "photos",
      },
    });
    await this.prisma.auditLog.create({ data: { actorId: userId, action: "birth_written", subjectId: userId } });
    return this.me(userId);
  }

  async addPhoto(userId: string, file: { buffer: Buffer; mimetype: string } | undefined): Promise<SelfProfile> {
    if (!file) fail(400, "missing_photo", "Choose a photo.");
    const count = await this.prisma.photo.count({ where: { userId } });
    if (count >= 6) fail(400, "too_many_photos", "Six photos is the maximum.");
    const verdict = await this.moderation.check(file.buffer, file.mimetype);
    if (!verdict.ok) fail(400, "photo_rejected", verdict.message);
    const id = crypto.randomUUID();
    const key = `${userId}/${id}`;
    await this.store.put(key, file.buffer, file.mimetype);
    await this.prisma.photo.create({
      data: { id, userId, storageKey: key, position: count, width: 0, height: 0, moderation: "approved" },
    });
    await this.prisma.profile.update({ where: { userId }, data: { onboardingStep: "selfie" } });
    return this.me(userId);
  }

  async deletePhoto(userId: string, photoId: string): Promise<SelfProfile> {
    const photo = await this.prisma.photo.findFirst({ where: { id: photoId, userId } });
    if (!photo) fail(404, "not_found", "That photo is already gone.");
    await this.store.delete(photo.storageKey);
    await this.prisma.photo.delete({ where: { id: photoId } });
    const rest = await this.prisma.photo.findMany({ where: { userId }, orderBy: { position: "asc" } });
    await Promise.all(rest.map((row, index) => this.prisma.photo.update({ where: { id: row.id }, data: { position: index } })));
    return this.me(userId);
  }

  async selfie(userId: string, file: { buffer: Buffer; mimetype: string } | undefined): Promise<SelfProfile> {
    if (!file) fail(400, "missing_photo", "Take a selfie to continue.");
    const photos = await this.prisma.photo.count({ where: { userId, moderation: "approved" } });
    if (photos < 1) fail(400, "missing_photo", "Add a profile photo before the selfie check.");
    const verdict = await this.liveness.check(file.buffer, file.mimetype);
    if (!verdict.ok) fail(400, "liveness_failed", verdict.message);
    await this.prisma.profile.update({ where: { userId }, data: { verifiedAt: new Date(), onboardingStep: "prompts" } });
    return this.me(userId);
  }

  async prompts(userId: string, items: Array<{ key: string; answer: string }>): Promise<SelfProfile> {
    if (items.length !== 3) fail(400, "invalid_prompts", "Pick three prompts.");
    const keys = new Set(items.map((item) => item.key));
    if (keys.size !== 3 || items.some((item) => !PROMPTS[item.key] || item.answer.trim().length < 2 || item.answer.trim().length > 180)) {
      fail(400, "invalid_prompts", "Each prompt needs a short answer of your own.");
    }
    await this.prisma.prompt.deleteMany({ where: { userId } });
    await this.prisma.prompt.createMany({
      data: items.map((item, index) => ({ userId, promptKey: item.key, answer: item.answer.trim(), position: index })),
    });
    await this.prisma.profile.update({ where: { userId }, data: { onboardingStep: "lifestyle" } });
    return this.me(userId);
  }

  async lifestyle(userId: string, input: Record<string, unknown>): Promise<SelfProfile> {
    await this.prisma.profile.update({
      where: { userId },
      data: {
        heightCm: numberOrNull(input.heightCm),
        work: textOrNull(input.work),
        education: textOrNull(input.education),
        languages: Array.isArray(input.languages) ? input.languages.map(String).slice(0, 6) : [],
        diet: textOrNull(input.diet),
        drinking: textOrNull(input.drinking),
        smoking: textOrNull(input.smoking),
        religion: textOrNull(input.religion),
        hideReligion: input.hideReligion !== false,
        onboardingStep: "preferences",
      },
    });
    return this.me(userId);
  }

  async preferences(userId: string, input: Record<string, unknown>): Promise<SelfProfile> {
    const city = input.city as { label?: string; latitude?: number; longitude?: number; timezone?: string } | undefined;
    const data: Prisma.ProfileUpdateInput = {
      astrologyWeight: String(input.astrologyWeight ?? "balanced"),
      minCosmic: input.minCosmic == null ? null : Number(input.minCosmic),
      nadiDealbreaker: Boolean(input.nadiDealbreaker),
      manglikOptIn: Boolean(input.manglikOptIn),
      showVibe: input.showVibe !== false,
      showMoonDetail: input.showMoonDetail !== false,
      messagePolicy: String(input.messagePolicy ?? "anyone"),
      ageMin: Number(input.ageMin ?? 22),
      ageMax: Number(input.ageMax ?? 35),
      maxDistanceKm: Number(input.maxDistanceKm ?? 50),
      onlyVerified: Boolean(input.onlyVerified),
      dietDealbreaker: Boolean(input.dietDealbreaker),
      drinkDealbreaker: Boolean(input.drinkDealbreaker),
      smokeDealbreaker: Boolean(input.smokeDealbreaker),
      religionDealbreaker: Boolean(input.religionDealbreaker),
      readReceipts: Boolean(input.readReceipts),
      showPreview: input.showPreview !== false,
      paused: Boolean(input.paused),
      onboardingStep: "ready",
    };
    if (input.notifications && typeof input.notifications === "object") {
      const notes = input.notifications as Record<string, unknown>;
      data.notifPicks = notes.picks !== false;
      data.notifLikes = notes.likes !== false;
      data.notifMatches = notes.matches !== false;
      data.notifMessages = notes.messages !== false;
      if (typeof notes.quietStart === "string") data.quietStart = notes.quietStart;
      if (typeof notes.quietEnd === "string") data.quietEnd = notes.quietEnd;
    }
    if (city?.latitude != null && city.longitude != null && city.timezone && city.label) {
      data.lat = city.latitude;
      data.lon = city.longitude;
      data.timezone = city.timezone;
      data.cityLabel = city.label;
    }
    await this.prisma.profile.update({ where: { userId }, data });
    if (city?.latitude != null && city.longitude != null) await this.pin(userId, city.longitude, city.latitude);
    return this.me(userId);
  }

  async activate(userId: string): Promise<SelfProfile> {
    const profile = await this.own(userId);
    const photos = await this.prisma.photo.count({ where: { userId, moderation: "approved" } });
    const prompts = await this.prisma.prompt.count({ where: { userId } });
    if (!profile.displayName || !profile.moonLon || !profile.verifiedAt || photos < 3 || prompts < 3 || profile.lat == null) {
      fail(400, "incomplete", "Finish photos, the selfie check, prompts, birth details, and your city first.");
    }
    await this.prisma.user.update({ where: { id: userId }, data: { status: "active" } });
    await this.prisma.profile.update({ where: { userId }, data: { onboardingStep: "done", paused: false } });
    await this.prisma.analyticsEvent.create({ data: { userId, name: "onboarding_completed", props: {} } });
    return this.me(userId);
  }

  async exportAccount(userId: string): Promise<Record<string, unknown>> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: { include: { photos: true, prompts: true } } },
    });
    if (!user?.profile) fail(404, "not_found", "We couldn't find that account.");
    const birth = user.profile.birthCipher ? decryptJson(Buffer.from(user.profile.birthCipher), this.config.birthKey) : null;
    await this.prisma.auditLog.create({ data: { actorId: userId, action: "export", subjectId: userId } });
    return {
      phone: user.phoneE164,
      profile: await this.me(userId),
      birth,
    };
  }

  async deleteAccount(userId: string): Promise<void> {
    const photos = await this.prisma.photo.findMany({ where: { userId } });
    await Promise.all(photos.map((photo) => this.store.delete(photo.storageKey)));
    await this.prisma.message.updateMany({ where: { senderId: userId }, data: { body: "[deleted]" } });
    await this.prisma.auditLog.create({ data: { actorId: userId, action: "delete_account", subjectId: userId } });
    await this.prisma.user.delete({ where: { id: userId } });
  }

  async readPhoto(photoId: string, viewerId: string, exp: number, sig: string): Promise<{ body: Buffer; type: string }> {
    const { signMedia } = await import("./domain/secrets");
    if (exp < Math.floor(Date.now() / 1000) || signMedia(photoId, viewerId, exp, this.config.jwtSecret) !== sig) {
      fail(403, "forbidden", "That photo link has expired.");
    }
    const photo = await this.prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo) fail(404, "not_found", "That photo is gone.");
    const allowed = await this.canSee(viewerId, photo.userId);
    if (!allowed) fail(403, "forbidden", "You can't view that photo.");
    const body = await this.store.get(photo.storageKey);
    if (!body) fail(404, "not_found", "That photo is gone.");
    const type = body[0] === 0xff ? "image/jpeg" : body[0] === 0x89 ? "image/png" : "image/webp";
    return { body, type };
  }

  private async canSee(viewerId: string, ownerId: string): Promise<boolean> {
    if (viewerId === ownerId) return true;
    const blocked = await this.prisma.block.findFirst({
      where: { OR: [{ blockerId: viewerId, blockedId: ownerId }, { blockerId: ownerId, blockedId: viewerId }] },
    });
    if (blocked) return false;
    const linked = await this.prisma.match.findFirst({
      where: {
        unmatchedAt: null,
        OR: [
          { userA: viewerId, userB: ownerId },
          { userA: ownerId, userB: viewerId },
        ],
      },
    });
    if (linked) return true;
    const drop = await this.prisma.dailyDrop.findFirst({
      where: { userId: viewerId, candidateIds: { has: ownerId } },
      orderBy: { createdAt: "desc" },
    });
    if (drop) return true;
    const like = await this.prisma.like.findFirst({ where: { fromId: ownerId, toId: viewerId } });
    return Boolean(like);
  }

  private async own(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) fail(404, "not_found", "We couldn't find that account.");
    return profile;
  }

  private pin(userId: string, longitude: number, latitude: number): Promise<number> {
    return this.prisma.$executeRaw`
      UPDATE "Profile"
      SET location = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
      WHERE "userId" = ${userId}
    `;
  }
}

function textOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 80) : null;
}

function numberOrNull(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
