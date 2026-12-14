import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Put, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import { z } from "zod";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";
import { AstroClient } from "./astro.client";
import type { AppConfig } from "./config";
import { DiscoveryService } from "./discovery.service";
import { fail, parseBody } from "./http";
import { NotifyService } from "./notify.service";
import { ProfileService } from "./profile.service";
import { PrismaService } from "./prisma.service";
import { SocialService } from "./social.service";
import appConfigFile from "../../../config/app.json";

interface Authed {
  userId: string;
}

const phone = z.object({ phone: z.string().min(8).max(20) });
const basics = z.object({
  displayName: z.string().min(1).max(40),
  bornOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender: z.enum(["woman", "man", "nonbinary"]),
  showMe: z.enum(["women", "men", "everyone"]),
  intent: z.enum(["dating", "serious", "marriage"]),
});
const birth = z.object({
  time: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  timePrecision: z.enum(["exact", "morning", "afternoon", "evening", "night", "unknown"]),
  latitude: z.number().gte(-90).lte(90),
  longitude: z.number().gte(-180).lte(180),
  timezone: z.string().min(1).max(64),
  placeLabel: z.string().min(2).max(80),
  followup: z.enum(["morning", "evening", "skip"]).nullable().optional(),
});

@Controller()
export class RoutesController {
  constructor(
    private readonly auth: AuthService,
    private readonly profiles: ProfileService,
    private readonly discovery: DiscoveryService,
    private readonly social: SocialService,
    private readonly notify: NotifyService,
    private readonly astro: AstroClient,
    private readonly prisma: PrismaService,
    @Inject("CONFIG") private readonly config: AppConfig,
  ) {}

  @Get("health")
  health() {
    return { status: "ok" };
  }

  @Get("config")
  appConfig() {
    return {
      appName: appConfigFile.appName,
      scoreName: appConfigFile.scoreName,
      dailyPicksDropLocalTime: appConfigFile.dailyPicksDropLocalTime,
      features: { payments: this.config.paymentsEnabled },
    };
  }

  @Post("auth/otp")
  otp(@Body() body: unknown) {
    const input = parseBody(phone, body);
    return this.auth.requestOtp(input.phone);
  }

  @Post("auth/verify")
  verify(@Body() body: unknown) {
    const input = parseBody(phone.extend({ code: z.string().regex(/^\d{6}$/) }), body);
    return this.auth.verify(input.phone, input.code);
  }

  @Post("auth/refresh")
  refresh(@Body() body: unknown) {
    const input = parseBody(z.object({ refreshToken: z.string().min(20) }), body);
    return this.auth.refresh(input.refreshToken);
  }

  @Post("auth/logout")
  async logout(@Body() body: unknown) {
    const input = parseBody(z.object({ refreshToken: z.string().min(20) }), body);
    await this.auth.logout(input.refreshToken);
    return { ok: true };
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: Authed) {
    return this.profiles.me(req.userId);
  }

  @Post("me/basics")
  @UseGuards(AuthGuard)
  basics(@Req() req: Authed, @Body() body: unknown) {
    return this.profiles.basics(req.userId, parseBody(basics, body));
  }

  @Post("me/birth")
  @UseGuards(AuthGuard)
  birth(@Req() req: Authed, @Body() body: unknown) {
    return this.profiles.birth(req.userId, parseBody(birth, body));
  }

  @Get("places")
  @UseGuards(AuthGuard)
  async places(@Query("q") q = "") {
    const places = await this.astro.places(q);
    return { places };
  }

  @Post("me/photos")
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 8_000_000 } }))
  photo(@Req() req: Authed, @UploadedFile() file?: { buffer: Buffer; mimetype: string }) {
    return this.profiles.addPhoto(req.userId, file ? { buffer: file.buffer, mimetype: file.mimetype } : undefined);
  }

  @Delete("me/photos/:id")
  @UseGuards(AuthGuard)
  deletePhoto(@Req() req: Authed, @Param("id") id: string) {
    return this.profiles.deletePhoto(req.userId, id);
  }

  @Post("me/verification")
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 8_000_000 } }))
  selfie(@Req() req: Authed, @UploadedFile() file?: { buffer: Buffer; mimetype: string }) {
    return this.profiles.selfie(req.userId, file ? { buffer: file.buffer, mimetype: file.mimetype } : undefined);
  }

  @Put("me/prompts")
  @UseGuards(AuthGuard)
  prompts(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ prompts: z.array(z.object({ key: z.string(), answer: z.string() })).length(3) }), body);
    return this.profiles.prompts(req.userId, input.prompts);
  }

  @Post("me/lifestyle")
  @UseGuards(AuthGuard)
  lifestyle(@Req() req: Authed, @Body() body: unknown) {
    return this.profiles.lifestyle(req.userId, (body ?? {}) as Record<string, unknown>);
  }

  @Post("me/preferences")
  @UseGuards(AuthGuard)
  preferences(@Req() req: Authed, @Body() body: unknown) {
    return this.profiles.preferences(req.userId, (body ?? {}) as Record<string, unknown>);
  }

  @Post("me/activate")
  @UseGuards(AuthGuard)
  activate(@Req() req: Authed) {
    return this.profiles.activate(req.userId);
  }

  @Get("me/export")
  @UseGuards(AuthGuard)
  export(@Req() req: Authed) {
    return this.profiles.exportAccount(req.userId);
  }

  @Delete("me")
  @UseGuards(AuthGuard)
  async remove(@Req() req: Authed) {
    await this.profiles.deleteAccount(req.userId);
    return { ok: true };
  }

  @Get("picks")
  @UseGuards(AuthGuard)
  picks(@Req() req: Authed) {
    return this.discovery.picks(req.userId);
  }

  @Post("picks/:id/like")
  @UseGuards(AuthGuard)
  like(@Req() req: Authed, @Param("id") id: string, @Body() body: unknown) {
    const input = parseBody(z.object({ note: z.string().max(180).optional(), photoId: z.string().optional(), promptId: z.string().optional() }), body ?? {});
    return this.social.like(req.userId, id, input.note, input.photoId, input.promptId);
  }

  @Post("picks/:id/pass")
  @UseGuards(AuthGuard)
  async pass(@Req() req: Authed, @Param("id") id: string) {
    await this.social.pass(req.userId, id);
    return { ok: true };
  }

  @Get("likes")
  @UseGuards(AuthGuard)
  likes(@Req() req: Authed) {
    return this.social.incoming(req.userId);
  }

  @Get("matches")
  @UseGuards(AuthGuard)
  matches(@Req() req: Authed) {
    return this.social.matches(req.userId);
  }

  @Get("matches/:id/messages")
  @UseGuards(AuthGuard)
  messages(@Req() req: Authed, @Param("id") id: string) {
    return this.social.messages(req.userId, id);
  }

  @Post("matches/:id/messages")
  @UseGuards(AuthGuard)
  send(@Req() req: Authed, @Param("id") id: string, @Body() body: unknown) {
    const input = parseBody(z.object({ body: z.string().min(1).max(2000) }), body);
    return this.social.send(req.userId, id, input.body);
  }

  @Post("matches/:id/extend")
  @UseGuards(AuthGuard)
  extend(@Req() req: Authed, @Param("id") id: string) {
    return this.social.extend(req.userId, id);
  }

  @Post("matches/:id/unmatch")
  @UseGuards(AuthGuard)
  async unmatch(@Req() req: Authed, @Param("id") id: string) {
    await this.social.unmatch(req.userId, id);
    return { ok: true };
  }

  @Post("matches/:id/met")
  @UseGuards(AuthGuard)
  async met(@Req() req: Authed, @Param("id") id: string, @Body() body: unknown) {
    const input = parseBody(z.object({ answer: z.enum(["yes", "no", "not_yet"]) }), body);
    await this.social.met(req.userId, id, input.answer);
    return { ok: true };
  }

  @Get("matches/:id/why")
  @UseGuards(AuthGuard)
  why(@Req() req: Authed, @Param("id") id: string) {
    return this.social.why(req.userId, id);
  }

  @Get("matches/:id/icebreakers")
  @UseGuards(AuthGuard)
  icebreakers(@Req() req: Authed, @Param("id") id: string) {
    return this.social.openers(req.userId, id);
  }

  @Get("matches/:id/story")
  @UseGuards(AuthGuard)
  async story(@Req() req: Authed, @Param("id") id: string) {
    return { cards: await this.social.story(req.userId, id) };
  }

  @Get("matches/:id/dates")
  @UseGuards(AuthGuard)
  async dates(@Req() req: Authed, @Param("id") id: string) {
    return { ideas: await this.social.dates(req.userId, id) };
  }

  @Get("matches/:id/chemistry")
  @UseGuards(AuthGuard)
  chemistry(@Req() req: Authed, @Param("id") id: string) {
    return this.social.chemistry(req.userId, id);
  }

  @Get("mood")
  @UseGuards(AuthGuard)
  mood(@Req() req: Authed) {
    return this.social.mood(req.userId);
  }

  @Get("notifications")
  @UseGuards(AuthGuard)
  notifications(@Req() req: Authed) {
    return this.notify.list(req.userId);
  }

  @Post("notifications/:id/read")
  @UseGuards(AuthGuard)
  async readNote(@Req() req: Authed, @Param("id") id: string) {
    await this.notify.read(req.userId, id);
    return { ok: true };
  }

  @Post("devices")
  @UseGuards(AuthGuard)
  async device(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ platform: z.enum(["ios", "android", "web"]), token: z.string().min(8).max(4096) }), body);
    await this.prisma.pushDevice.upsert({
      where: { userId_token: { userId: req.userId, token: input.token } },
      update: { platform: input.platform },
      create: { userId: req.userId, platform: input.platform, token: input.token },
    });
    return { ok: true };
  }

  @Post("safety/block")
  @UseGuards(AuthGuard)
  async block(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ userId: z.string().uuid() }), body);
    await this.social.block(req.userId, input.userId);
    return { ok: true };
  }

  @Get("safety/blocks")
  @UseGuards(AuthGuard)
  blocks(@Req() req: Authed) {
    return this.social.blocks(req.userId);
  }

  @Delete("safety/blocks/:id")
  @UseGuards(AuthGuard)
  async unblock(@Req() req: Authed, @Param("id") id: string) {
    await this.social.unblock(req.userId, id);
    return { ok: true };
  }

  @Post("safety/report")
  @UseGuards(AuthGuard)
  async report(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(
      z.object({ targetId: z.string().uuid(), reason: z.string().min(2).max(40), detail: z.string().max(500).optional(), messageId: z.string().uuid().optional() }),
      body,
    );
    return this.social.report(req.userId, input);
  }

  @Post("safety/contact")
  @UseGuards(AuthGuard)
  contact(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ message: z.string().min(4).max(500) }), body);
    return this.social.contact(req.userId, input.message);
  }

  @Get("billing/plans")
  @UseGuards(AuthGuard)
  plans() {
    return { plans: this.social.plans(), enabled: this.config.paymentsEnabled || this.config.env !== "production" };
  }

  @Post("billing/checkout")
  @UseGuards(AuthGuard)
  checkout(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ planId: z.string(), matchId: z.string().uuid().optional() }), body);
    return this.social.checkout(req.userId, input.planId, input.matchId);
  }

  @Post("billing/webhook")
  webhook(@Body() body: unknown) {
    return this.social.razorpayWebhook((body ?? {}) as { orderId?: string; paymentId?: string; signature?: string; userId?: string; planId?: string; matchId?: string });
  }

  @Post("events")
  @UseGuards(AuthGuard)
  async event(@Req() req: Authed, @Body() body: unknown) {
    const input = parseBody(z.object({ name: z.string().min(2).max(40), props: z.record(z.string(), z.unknown()).optional() }), body);
    await this.prisma.analyticsEvent.create({ data: { userId: req.userId, name: input.name, props: JSON.parse(JSON.stringify(input.props ?? {})) } });
    return { ok: true };
  }

  @Post("admin/reports/:id")
  review(@Param("id") id: string, @Headers("x-admin-token") token: string | undefined, @Body() body: unknown) {
    if (!this.config.adminToken || (token ?? "") !== this.config.adminToken) fail(401, "unauthorized", "Admin token required.");
    const input = parseBody(z.object({ action: z.enum(["actioned", "dismissed"]), note: z.string().max(500).default("") }), body);
    return this.social.review(id, input.action, input.note ?? "");
  }

  @Get("media/:id")
  async media(@Param("id") id: string, @Query("viewer") viewer: string, @Query("exp") exp: string, @Query("sig") sig: string, @Res() res: Response) {
    const file = await this.profiles.readPhoto(id, viewer, Number(exp), sig);
    res.setHeader("content-type", file.type);
    res.setHeader("cache-control", "private, max-age=60");
    res.send(file.body);
  }
}
