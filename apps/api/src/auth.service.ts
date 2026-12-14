import { Inject, Injectable } from "@nestjs/common";
import { randomInt, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import type { AppConfig } from "./config";
import { normalizePhone } from "./domain/phone";
import { sha256 } from "./domain/secrets";
import { fail } from "./http";
import type { OtpSender } from "./providers";
import { PrismaService } from "./prisma.service";
import { RedisService } from "./redis.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    @Inject("CONFIG") private readonly config: AppConfig,
    @Inject("OTP") private readonly otp: OtpSender,
  ) {}

  async requestOtp(phoneInput: string): Promise<{ sent: true; devCode?: string }> {
    const phone = normalizePhone(phoneInput);
    if (!phone) fail(400, "invalid_phone", "Enter a real mobile number.");
    const allowed = await this.redis.allow(`otp:${phone}`, 5, 3600);
    if (!allowed) fail(429, "rate_limited", "Too many codes. Try again in a little while.");
    const demo = this.config.otpDevReveal && phone.startsWith("+919800000");
    const code = demo ? "000000" : String(randomInt(0, 1_000_000)).padStart(6, "0");
    await this.prisma.otpChallenge.create({
      data: {
        phoneE164: phone,
        codeHash: sha256(`${code}:${this.config.jwtSecret}`),
        expiresAt: new Date(Date.now() + 5 * 60_000),
      },
    });
    await this.otp.send(phone, code);
    return this.config.otpDevReveal ? { sent: true, devCode: code } : { sent: true };
  }

  async verify(phoneInput: string, code: string): Promise<{ accessToken: string; refreshToken: string; userId: string }> {
    const phone = normalizePhone(phoneInput);
    if (!phone || !/^\d{6}$/.test(code)) fail(400, "invalid_code", "Enter the 6-digit code.");
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phoneE164: phone, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!challenge) fail(400, "invalid_code", "That code has expired. Request a new one.");
    if (challenge.attempts >= 5) fail(429, "rate_limited", "Too many tries. Request a new code.");
    if (challenge.codeHash !== sha256(`${code}:${this.config.jwtSecret}`)) {
      await this.prisma.otpChallenge.update({ where: { id: challenge.id }, data: { attempts: { increment: 1 } } });
      fail(400, "invalid_code", "That code doesn't match.");
    }
    await this.prisma.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: new Date() } });
    let user = await this.prisma.user.findUnique({ where: { phoneE164: phone } });
    if (user?.deletedAt) fail(403, "account_deleted", "This number was deleted. Contact support if that was a mistake.");
    if (!user) {
      user = await this.prisma.user.create({ data: { phoneE164: phone, profile: { create: {} } } });
    }
    const tokens = await this.issue(user.id);
    return { ...tokens, userId: user.id };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const row = await this.prisma.refreshToken.findUnique({ where: { tokenHash: sha256(refreshToken) } });
    if (!row || row.revokedAt || row.expiresAt < new Date()) fail(401, "unauthorized", "Sign in again.");
    await this.prisma.refreshToken.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
    return this.issue(row.userId);
  }

  async logout(refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  userIdFrom(token: string): string {
    try {
      const payload = jwt.verify(token, this.config.jwtSecret) as { sub?: string };
      if (!payload.sub) fail(401, "unauthorized", "Sign in again.");
      return payload.sub;
    } catch {
      fail(401, "unauthorized", "Sign in again.");
    }
  }

  private async issue(userId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = jwt.sign({ sub: userId }, this.config.jwtSecret, { expiresIn: "15m" });
    const refreshToken = randomBytes(32).toString("base64url");
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 86_400_000),
      },
    });
    return { accessToken, refreshToken };
  }
}
