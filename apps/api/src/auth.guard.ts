import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { PrismaService } from "./prisma.service";
import { RedisService } from "./redis.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined>; userId?: string }>();
    const header = request.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const userId = this.auth.userIdFrom(token);
    request.userId = userId;
    const fresh = await this.redis.client.set(`seen:${userId}`, "1", "EX", 900, "NX");
    if (fresh) {
      await this.prisma.profile.update({ where: { userId }, data: { lastActiveAt: new Date() } }).catch(() => undefined);
    }
    return true;
  }
}
