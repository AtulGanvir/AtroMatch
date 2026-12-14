import { Inject, Injectable } from "@nestjs/common";
import type { Match, Profile } from "@prisma/client";
import type { ChatMessage, DateIdea, MatchSummary, StoryCard, WhyMatch } from "../../../packages/contracts/src";
import { AstroClient } from "./astro.client";
import type { AppConfig } from "./config";
import { HOW_IT_WORKS, PROMPTS, chemistryReading, icebreakers, rolesFor } from "./domain/copy";
import { verifyRazorpaySignature } from "./domain/secrets";
import { screenMessage } from "./domain/screening";
import { fail } from "./http";
import { cardView } from "./present";
import { NotifyService } from "./notify.service";
import { PrismaService } from "./prisma.service";
import { PLANS } from "./domain/copy";

export interface MessageSink {
  emit(matchId: string, message: ChatMessage): void;
}

@Injectable()
export class SocialService {
  sink: MessageSink | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly astro: AstroClient,
    private readonly notify: NotifyService,
    @Inject("CONFIG") private readonly config: AppConfig,
  ) {}

  async like(userId: string, targetId: string, note?: string, photoId?: string, promptId?: string): Promise<{ matched: boolean; matchId?: string }> {
    if (userId === targetId) fail(400, "invalid_target", "You can't like your own profile.");
    await this.assertNotBlocked(userId, targetId);
    const trimmed = note?.trim() ?? "";
    if (trimmed) {
      const screened = screenMessage(trimmed);
      if (!screened.ok) fail(400, screened.code ?? "abuse", screened.message ?? "Rewrite that note.");
    }
    await this.prisma.like.upsert({
      where: { fromId_toId: { fromId: userId, toId: targetId } },
      update: { note: trimmed || null, photoId: photoId ?? null, promptId: promptId ?? null },
      create: { fromId: userId, toId: targetId, note: trimmed || null, photoId: photoId ?? null, promptId: promptId ?? null },
    });
    await this.prisma.analyticsEvent.create({ data: { userId, name: "pick_liked", props: { with_note: Boolean(trimmed), note_len_bucket: trimmed ? "short" : "none" } } });
    const reciprocal = await this.prisma.like.findUnique({ where: { fromId_toId: { fromId: targetId, toId: userId } } });
    if (!reciprocal) {
      await this.notify.send(targetId, "like", "Someone liked you", "You have a new like.");
      return { matched: false };
    }
    const match = await this.ensureMatch(userId, targetId);
    return { matched: true, matchId: match.id };
  }

  async pass(userId: string, targetId: string): Promise<void> {
    await this.prisma.pass.upsert({
      where: { fromId_toId: { fromId: userId, toId: targetId } },
      update: { createdAt: new Date() },
      create: { fromId: userId, toId: targetId },
    });
    await this.prisma.analyticsEvent.create({ data: { userId, name: "pick_passed", props: { method: "button" } } });
  }

  async incoming(userId: string) {
    const me = await this.prisma.profile.findUnique({ where: { userId } });
    const plus = Boolean(me?.plusUntil && me.plusUntil > new Date());
    const likes = await this.prisma.like.findMany({
      where: { toId: userId, from: { receivedLikes: { none: { fromId: userId } } } },
      include: { from: { include: { profile: { include: { photos: true, prompts: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    const visible = likes.filter((like) => like.from.profile);
    if (!plus && this.config.paymentsEnabled) {
      return { locked: true, count: visible.length, people: [] as MatchSummary["other"][] };
    }
    return {
      locked: false,
      count: visible.length,
      people: visible.map((like) =>
        cardView({
          profile: like.from.profile!,
          photos: like.from.profile!.photos,
          prompts: like.from.profile!.prompts,
          library: PROMPTS,
          viewerId: userId,
          secret: this.config.jwtSecret,
          base: this.config.mediaBase,
          distanceKm: 1,
          cosmic: null,
          headline: like.note,
          watchout: null,
          standout: false,
        }),
      ),
    };
  }

  async matches(userId: string): Promise<MatchSummary[]> {
    const rows = await this.prisma.match.findMany({
      where: { unmatchedAt: null, OR: [{ userA: userId }, { userB: userId }] },
      include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    });
    const summaries: MatchSummary[] = [];
    for (const match of rows) {
      const otherId = match.userA === userId ? match.userB : match.userA;
      const other = await this.prisma.profile.findUnique({ where: { userId: otherId }, include: { photos: true, prompts: true } });
      if (!other) continue;
      const last = match.messages[0];
      summaries.push({
        id: match.id,
        expiresAt: match.expiresAt.toISOString(),
        extended: match.extended,
        canExtend: !match.extended && !match.firstMessageAt && match.expiresAt > new Date(),
        other: cardView({
          profile: other,
          photos: other.photos,
          prompts: other.prompts,
          library: PROMPTS,
          viewerId: userId,
          secret: this.config.jwtSecret,
          base: this.config.mediaBase,
          distanceKm: 1,
          cosmic: null,
          headline: null,
          watchout: null,
          standout: false,
        }),
        lastMessage: last ? { body: last.body, at: last.createdAt.toISOString(), mine: last.senderId === userId } : null,
        unread: Boolean(last && last.senderId !== userId),
      });
    }
    return summaries;
  }

  async messages(userId: string, matchId: string): Promise<ChatMessage[]> {
    await this.matchFor(userId, matchId);
    const rows = await this.prisma.message.findMany({ where: { matchId }, orderBy: { createdAt: "asc" }, take: 200 });
    return rows.map((row) => ({ id: row.id, senderId: row.senderId, body: row.body, createdAt: row.createdAt.toISOString(), mine: row.senderId === userId }));
  }

  async send(userId: string, matchId: string, body: string): Promise<ChatMessage> {
    const match = await this.matchFor(userId, matchId);
    if (!match.firstMessageAt && match.expiresAt < new Date()) fail(409, "match_expired", "This match expired before anyone said hello.");
    const screened = screenMessage(body);
    if (!screened.ok) fail(400, screened.code ?? "abuse", screened.message ?? "Rewrite that message.");
    const otherId = match.userA === userId ? match.userB : match.userA;
    const other = await this.prisma.profile.findUnique({ where: { userId: otherId } });
    if (other?.messagePolicy === "verified_only") {
      const me = await this.prisma.profile.findUnique({ where: { userId } });
      if (!me?.verifiedAt) fail(403, "verified_only", "They only hear from verified profiles.");
    }
    if (other?.messagePolicy === "i_first" && !match.firstMessageAt) {
      const count = await this.prisma.message.count({ where: { matchId, senderId: otherId } });
      if (count === 0) fail(403, "they_message_first", "They asked to send the first message.");
    }
    const saved = await this.prisma.message.create({ data: { matchId, senderId: userId, body: body.trim() } });
    if (!match.firstMessageAt) {
      await this.prisma.match.update({ where: { id: matchId }, data: { firstMessageAt: saved.createdAt } });
    }
    await this.prisma.profile.update({ where: { userId: otherId }, data: { messagesReceived: { increment: 1 } } });
    await this.prisma.profile.update({ where: { userId }, data: { messagesReplied: { increment: 1 } } });
    const message: ChatMessage = { id: saved.id, senderId: userId, body: saved.body, createdAt: saved.createdAt.toISOString(), mine: false };
    this.sink?.emit(matchId, message);
    const me = await this.prisma.profile.findUnique({ where: { userId } });
    await this.notify.send(otherId, "message", me?.displayName ?? "New message", saved.body);
    await this.prisma.analyticsEvent.create({ data: { userId, name: "message_sent", props: { match_id: matchId, is_first: !match.firstMessageAt, len_bucket: body.trim().length < 40 ? "short" : "medium" } } });
    return { ...message, mine: true };
  }

  async extend(userId: string, matchId: string): Promise<Match> {
    const match = await this.matchFor(userId, matchId);
    if (match.extended || match.firstMessageAt) fail(409, "cannot_extend", "This match can't be extended.");
    const expiresAt = new Date(match.expiresAt.getTime() + 7 * 86_400_000);
    return this.prisma.match.update({ where: { id: matchId }, data: { extended: true, expiresAt } });
  }

  async unmatch(userId: string, matchId: string): Promise<void> {
    await this.matchFor(userId, matchId);
    await this.prisma.match.update({ where: { id: matchId }, data: { unmatchedAt: new Date(), unmatchedBy: userId } });
  }

  async met(userId: string, matchId: string, answer: "yes" | "no" | "not_yet"): Promise<void> {
    const match = await this.matchFor(userId, matchId);
    const data = match.userA === userId ? { metA: answer } : { metB: answer };
    await this.prisma.match.update({ where: { id: matchId }, data });
    await this.prisma.analyticsEvent.create({ data: { userId, name: "did_you_meet", props: { matchId, answer } } });
  }

  async why(userId: string, matchId: string): Promise<WhyMatch> {
    const report = await this.reportFor(userId, matchId);
    const me = await this.prisma.profile.findUnique({ where: { userId } });
    const match = await this.matchFor(userId, matchId);
    const otherId = match.userA === userId ? match.userB : match.userA;
    const other = await this.prisma.profile.findUnique({ where: { userId: otherId } });
    const showMine = me?.showMoonDetail !== false;
    const showTheirs = other?.showMoonDetail !== false;
    const bothOptIn = Boolean(me?.manglikOptIn && other?.manglikOptIn);
    return {
      cosmic: report.cosmic,
      total: report.total,
      max: report.max,
      headline: report.headline,
      watchout: report.watchout,
      kootas: report.kootas,
      cancellations: report.cancellations,
      you: { vibeTag: report.you.vibeTag, ...(showMine ? { nakshatra: report.you.nakshatra, rashi: report.you.rashi } : {}) },
      them: { vibeTag: report.them.vibeTag, ...(showTheirs ? { nakshatra: report.them.nakshatra, rashi: report.them.rashi } : {}) },
      manglikLine: bothOptIn ? report.manglikLine : null,
      howItWorks: HOW_IT_WORKS,
    };
  }

  async openers(userId: string, matchId: string): Promise<string[]> {
    const report = await this.reportFor(userId, matchId);
    return icebreakers(report.headline, report.them.vibeTag, report.you.vibeTag);
  }

  async story(userId: string, matchId: string): Promise<StoryCard[]> {
    const report = await this.reportFor(userId, matchId);
    return report.story.cards;
  }

  async dates(userId: string, matchId: string): Promise<DateIdea[]> {
    const report = await this.reportFor(userId, matchId);
    return report.dateIdeas.ideas;
  }

  async chemistry(userId: string, matchId: string): Promise<{ reading: string }> {
    await this.matchFor(userId, matchId);
    const unlocked = await this.prisma.chemistryUnlock.findUnique({ where: { userId_matchId: { userId, matchId } } });
    if (!unlocked && this.config.paymentsEnabled) fail(402, "payment_required", "Deep chemistry is a one-time reading for this match.");
    if (!unlocked && !this.config.paymentsEnabled && this.config.env === "production") {
      fail(403, "not_offered", "Deep chemistry isn't on sale yet.");
    }
    const report = await this.reportFor(userId, matchId);
    return { reading: chemistryReading(report.kootas) };
  }

  async mood(userId: string) {
    const me = await this.prisma.profile.findUnique({ where: { userId } });
    if (!me?.moonLon) fail(400, "incomplete", "Add your birth details to see today's mood.");
    const on = new Intl.DateTimeFormat("en-CA", { timeZone: me.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    try {
      return await this.astro.mood(me.moonLon, on, me.timezone);
    } catch {
      fail(503, "chart_unavailable", "Today's mood is briefly unavailable.");
    }
  }

  async block(userId: string, targetId: string): Promise<void> {
    if (userId === targetId) fail(400, "invalid_target", "You can't block yourself.");
    await this.prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId: userId, blockedId: targetId } },
      update: {},
      create: { blockerId: userId, blockedId: targetId },
    });
    await this.prisma.match.updateMany({
      where: { unmatchedAt: null, OR: [{ userA: userId, userB: targetId }, { userA: targetId, userB: userId }] },
      data: { unmatchedAt: new Date(), unmatchedBy: userId },
    });
  }

  async blocks(userId: string): Promise<Array<{ userId: string; displayName: string }>> {
    const rows = await this.prisma.block.findMany({ where: { blockerId: userId }, orderBy: { createdAt: "desc" } });
    const profiles = await this.prisma.profile.findMany({ where: { userId: { in: rows.map((row) => row.blockedId) } } });
    const names = new Map(profiles.map((profile) => [profile.userId, profile.displayName ?? "Someone"]));
    return rows.map((row) => ({ userId: row.blockedId, displayName: names.get(row.blockedId) ?? "Someone" }));
  }

  async unblock(userId: string, targetId: string): Promise<void> {
    await this.prisma.block.deleteMany({ where: { blockerId: userId, blockedId: targetId } });
  }

  async report(userId: string, input: { targetId: string; reason: string; detail?: string; messageId?: string }): Promise<{ ticket: string }> {
    const created = await this.prisma.report.create({
      data: { reporterId: userId, targetId: input.targetId, reason: input.reason, detail: input.detail ?? null, messageId: input.messageId ?? null },
    });
    return { ticket: created.id.slice(0, 8).toUpperCase() };
  }

  async contact(userId: string, message: string): Promise<{ ticket: string }> {
    return this.report(userId, { targetId: userId, reason: "contact", detail: message });
  }

  async review(id: string, action: "actioned" | "dismissed", note: string): Promise<void> {
    const report = await this.prisma.report.findUnique({ where: { id } });
    if (!report) fail(404, "not_found", "That report is gone.");
    await this.prisma.report.update({ where: { id }, data: { status: action, reviewedAt: new Date(), reviewerNote: note } });
    if (action === "actioned") {
      await this.prisma.user.update({ where: { id: report.targetId }, data: { status: "paused" } }).catch(() => undefined);
      await this.prisma.profile.update({ where: { userId: report.targetId }, data: { paused: true } }).catch(() => undefined);
    }
  }

  plans() {
    return PLANS.map(({ id, name, amountInr, detail }) => ({ id, name, amountInr, detail }));
  }

  async checkout(userId: string, planId: string, matchId?: string): Promise<{ status: string; provider: string; providerRef?: string }> {
    const plan = PLANS.find((item) => item.id === planId);
    if (!plan) fail(404, "not_found", "That plan doesn't exist.");
    if (!this.config.paymentsEnabled && this.config.env === "production") fail(403, "not_offered", "Paid plans aren't on yet.");
    if (this.config.paymentProvider === "razorpay") {
      if (!this.config.razorpayKeyId || !this.config.razorpayKeySecret) fail(500, "payments_unconfigured", "Payments are not configured.");
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          authorization: `Basic ${Buffer.from(`${this.config.razorpayKeyId}:${this.config.razorpayKeySecret}`).toString("base64")}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ amount: plan.amountInr * 100, currency: "INR", receipt: `${userId}:${planId}`, notes: { userId, planId, matchId: matchId ?? "" } }),
      });
      if (!response.ok) fail(502, "payment_failed", "The payment provider didn't start the order.");
      const order = (await response.json()) as { id: string };
      return { status: "requires_payment", provider: "razorpay", providerRef: order.id };
    }
    await this.grant(userId, planId, "dev", `dev_${Date.now()}`, matchId);
    return { status: "active", provider: "dev" };
  }

  async razorpayWebhook(body: { orderId?: string; paymentId?: string; signature?: string; userId?: string; planId?: string; matchId?: string }): Promise<void> {
    if (!body.orderId || !body.paymentId || !body.signature || !body.userId || !body.planId) fail(400, "invalid_body", "Incomplete payment confirmation.");
    if (!verifyRazorpaySignature(body.orderId, body.paymentId, body.signature, this.config.razorpayKeySecret)) {
      fail(400, "bad_signature", "Payment signature did not match.");
    }
    await this.grant(body.userId, body.planId, "razorpay", body.paymentId, body.matchId);
  }

  private async grant(userId: string, planId: string, provider: string, providerRef: string, matchId?: string): Promise<void> {
    const plan = PLANS.find((item) => item.id === planId);
    if (!plan) fail(404, "not_found", "That plan doesn't exist.");
    if (planId === "chemistry") {
      if (!matchId) fail(400, "invalid_body", "Deep chemistry is bought for one match.");
      await this.matchFor(userId, matchId);
      await this.prisma.chemistryUnlock.upsert({
        where: { userId_matchId: { userId, matchId } },
        update: {},
        create: { userId, matchId },
      });
      return;
    }
    const end = new Date(Date.now() + plan.days * 86_400_000);
    await this.prisma.subscription.create({
      data: { userId, planId, provider, providerRef, status: "active", currentPeriodEnd: end },
    });
    if (planId === "boost") {
      await this.prisma.profile.update({ where: { userId }, data: { boostUntil: end } });
    } else {
      await this.prisma.profile.update({ where: { userId }, data: { plusUntil: end } });
    }
  }

  private async ensureMatch(a: string, b: string): Promise<Match> {
    const [userA, userB] = [a, b].sort();
    const existing = await this.prisma.match.findUnique({ where: { userA_userB: { userA, userB } } });
    if (existing && !existing.unmatchedAt) return existing;
    const expiresAt = new Date(Date.now() + 7 * 86_400_000);
    const match = existing
      ? await this.prisma.match.update({ where: { id: existing.id }, data: { unmatchedAt: null, unmatchedBy: null, expiresAt, extended: false, firstMessageAt: null } })
      : await this.prisma.match.create({ data: { userA, userB, expiresAt } });
    const [left, right] = await Promise.all([
      this.prisma.profile.findUnique({ where: { userId: a } }),
      this.prisma.profile.findUnique({ where: { userId: b } }),
    ]);
    await this.notify.send(a, "match", "It's a match", `${right?.displayName ?? "Someone"} matched with you.`);
    await this.notify.send(b, "match", "It's a match", `${left?.displayName ?? "Someone"} matched with you.`);
    await this.prisma.analyticsEvent.create({ data: { userId: a, name: "match_created", props: { matchId: match.id } } });
    return match;
  }

  private async matchFor(userId: string, matchId: string): Promise<Match> {
    const match = await this.prisma.match.findFirst({
      where: { id: matchId, unmatchedAt: null, OR: [{ userA: userId }, { userB: userId }] },
    });
    if (!match) fail(404, "not_found", "That match isn't available.");
    return match;
  }

  private async reportFor(userId: string, matchId: string) {
    const match = await this.matchFor(userId, matchId);
    const otherId = match.userA === userId ? match.userB : match.userA;
    const [me, them] = await Promise.all([
      this.prisma.profile.findUnique({ where: { userId } }),
      this.prisma.profile.findUnique({ where: { userId: otherId } }),
    ]);
    if (!me?.moonLon || !them?.moonLon) fail(400, "incomplete", "A chart is missing.");
    const roles = rolesFor(me.gender, them.gender);
    try {
      return await this.astro.compatibility(
        { moonLon: me.moonLon, role: roles.a, manglikStatus: me.manglikStatus ?? "none", manglikEstimated: me.manglikEstimated },
        { moonLon: them.moonLon, role: roles.b, manglikStatus: them.manglikStatus ?? "none", manglikEstimated: them.manglikEstimated },
      );
    } catch {
      fail(503, "chart_unavailable", "The reading is briefly unavailable.");
    }
  }

  private async assertNotBlocked(a: string, b: string): Promise<void> {
    const blocked = await this.prisma.block.findFirst({
      where: { OR: [{ blockerId: a, blockedId: b }, { blockerId: b, blockedId: a }] },
    });
    if (blocked) fail(403, "blocked", "That profile isn't available.");
  }
}
