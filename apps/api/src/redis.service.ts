import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";
import type { AppConfig } from "./config";

@Injectable()
export class RedisService implements OnModuleDestroy {
  readonly client: Redis;

  constructor(@Inject("CONFIG") config: AppConfig) {
    this.client = new Redis(config.redisUrl, { maxRetriesPerRequest: 2, enableReadyCheck: true });
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }

  async allow(key: string, max: number, windowSeconds: number): Promise<boolean> {
    const count = await this.client.incr(key);
    if (count === 1) await this.client.expire(key, windowSeconds);
    return count <= max;
  }
}
