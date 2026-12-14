import { Module } from "@nestjs/common";
import { AstroClient } from "./astro.client";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";
import { ChatGateway } from "./chat.gateway";
import { loadConfig, type AppConfig } from "./config";
import { DiscoveryService } from "./discovery.service";
import { NotifyService } from "./notify.service";
import { PrismaService } from "./prisma.service";
import { ProfileService } from "./profile.service";
import { buildServices, type Checker, type ObjectStore, type OtpSender, type PushSender } from "./providers";
import { RedisService } from "./redis.service";
import { RoutesController } from "./routes.controller";
import { SocialService } from "./social.service";

@Module({
  controllers: [RoutesController],
  providers: [
    {
      provide: "CONFIG",
      useFactory: (): AppConfig => loadConfig(),
    },
    {
      provide: "SERVICES",
      inject: ["CONFIG"],
      useFactory: (config: AppConfig) => buildServices(config),
    },
    { provide: "OTP", inject: ["SERVICES"], useFactory: (services: { otp: OtpSender }) => services.otp },
    { provide: "STORE", inject: ["SERVICES"], useFactory: (services: { store: ObjectStore }) => services.store },
    { provide: "LIVENESS", inject: ["SERVICES"], useFactory: (services: { liveness: Checker }) => services.liveness },
    { provide: "MODERATION", inject: ["SERVICES"], useFactory: (services: { moderation: Checker }) => services.moderation },
    { provide: "PUSH", inject: ["SERVICES"], useFactory: (services: { push: PushSender }) => services.push },
    {
      provide: AstroClient,
      inject: ["CONFIG"],
      useFactory: (config: AppConfig) => new AstroClient(config.astroUrl, config.astroKey),
    },
    PrismaService,
    RedisService,
    AuthService,
    AuthGuard,
    ProfileService,
    DiscoveryService,
    NotifyService,
    SocialService,
    ChatGateway,
  ],
})
export class AppModule {}
