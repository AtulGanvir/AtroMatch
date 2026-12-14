import { Inject, Injectable } from "@nestjs/common";
import { inQuietHours } from "./domain/copy";
import type { PushSender } from "./providers";
import { PrismaService } from "./prisma.service";

@Injectable()
export class NotifyService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject("PUSH") private readonly push: PushSender,
  ) {}

  async send(userId: string, type: "picks" | "like" | "match" | "message", title: string, body: string): Promise<void> {
    await this.prisma.notification.create({ data: { userId, type, title, body } });
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) return;
    const enabled =
      (type === "picks" && profile.notifPicks) ||
      (type === "like" && profile.notifLikes) ||
      (type === "match" && profile.notifMatches) ||
      (type === "message" && profile.notifMessages);
    if (!enabled || inQuietHours(new Date(), profile.timezone, profile.quietStart, profile.quietEnd)) return;
    const devices = await this.prisma.pushDevice.findMany({ where: { userId } });
    await Promise.all(devices.map((device) => this.push.send(device.token, title, profile.showPreview ? body : "New activity")));
  }

  list(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 });
  }

  async read(userId: string, id: string): Promise<void> {
    await this.prisma.notification.updateMany({ where: { id, userId, readAt: null }, data: { readAt: new Date() } });
  }
}
