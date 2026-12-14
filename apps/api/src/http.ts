import { HttpException } from "@nestjs/common";
import type { ZodType } from "zod";

export function fail(status: number, code: string, message: string): never {
  throw new HttpException({ error: { code, message } }, status);
}

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    fail(400, "invalid_body", parsed.error.issues[0]?.message ?? "Check that input.");
  }
  return parsed.data;
}
