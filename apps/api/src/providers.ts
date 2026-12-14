import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSign } from "node:crypto";
import type { AppConfig } from "./config";

export interface OtpSender {
  send(phone: string, code: string): Promise<void>;
}

export interface ObjectStore {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
}

export interface Checker {
  check(image: Buffer, contentType: string): Promise<{ ok: boolean; message: string }>;
}

export interface PushSender {
  send(token: string, title: string, body: string): Promise<void>;
}

const IMAGE = /^image\/(jpeg|png|webp)$/;

export function imageKind(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8) return "image/jpeg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

export class DevOtpSender implements OtpSender {
  async send(): Promise<void> {
    return undefined;
  }
}

export class Msg91Sender implements OtpSender {
  constructor(
    private readonly key: string,
    private readonly sender: string,
    private readonly fetchImpl: typeof fetch,
  ) {}

  async send(phone: string, code: string): Promise<void> {
    const response = await this.fetchImpl("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: { authkey: this.key, "content-type": "application/json" },
      body: JSON.stringify({
        sender: this.sender,
        mobiles: phone.replace("+", ""),
        message: `Your Astro Match code is ${code}. It expires in 5 minutes.`,
      }),
    });
    if (!response.ok) throw new Error(`MSG91 returned ${response.status}`);
  }
}

export class TwilioSender implements OtpSender {
  constructor(
    private readonly sid: string,
    private readonly token: string,
    private readonly from: string,
    private readonly fetchImpl: typeof fetch,
  ) {}

  async send(phone: string, code: string): Promise<void> {
    const body = new URLSearchParams({ To: phone, From: this.from, Body: `Your Astro Match code is ${code}` });
    const response = await this.fetchImpl(`https://api.twilio.com/2010-04-01/Accounts/${this.sid}/Messages.json`, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${this.sid}:${this.token}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (!response.ok) throw new Error(`Twilio returned ${response.status}`);
  }
}

export class LocalStore implements ObjectStore {
  constructor(private readonly root: string) {}

  async put(key: string, body: Buffer): Promise<void> {
    const target = this.path(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, body);
  }

  async get(key: string): Promise<Buffer | null> {
    try {
      return await readFile(this.path(key));
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.path(key), { force: true });
  }

  private path(key: string): string {
    if (key.includes("..")) throw new Error("bad key");
    return path.join(this.root, key);
  }
}

export class S3Store implements ObjectStore {
  private readonly client: S3Client;

  constructor(
    private readonly bucket: string,
    region: string,
  ) {
    this.client = new S3Client({ region });
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }));
  }

  async get(key: string): Promise<Buffer | null> {
    try {
      const result = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      const bytes = await result.Body?.transformToByteArray();
      return bytes ? Buffer.from(bytes) : null;
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}

export class DevImageChecker implements Checker {
  async check(image: Buffer, contentType: string): Promise<{ ok: boolean; message: string }> {
    const kind = imageKind(image);
    if (!kind || !IMAGE.test(contentType) || kind !== contentType) {
      return { ok: false, message: "Use a JPEG, PNG, or WebP photo." };
    }
    if (image.length < 1024 || image.length > 8_000_000) {
      return { ok: false, message: "That photo is too small or too large." };
    }
    return { ok: true, message: "ok" };
  }
}

export class HypervergeLiveness implements Checker {
  constructor(
    private readonly appId: string,
    private readonly appKey: string,
    private readonly url: string,
    private readonly fetchImpl: typeof fetch,
  ) {}

  async check(image: Buffer, contentType: string): Promise<{ ok: boolean; message: string }> {
    const form = new FormData();
    form.set("image", new Blob([new Uint8Array(image)], { type: contentType }), "selfie");
    const response = await this.fetchImpl(this.url, {
      method: "POST",
      headers: { appId: this.appId, appKey: this.appKey },
      body: form,
    });
    if (!response.ok) return { ok: false, message: "We couldn't confirm that selfie. Try again in good light." };
    const payload = (await response.json()) as { result?: { live?: string } };
    const live = payload.result?.live === "yes";
    return live
      ? { ok: true, message: "ok" }
      : { ok: false, message: "We need a live selfie, not a photo of a photo." };
  }
}

export class DevPush implements PushSender {
  async send(): Promise<void> {
    return undefined;
  }
}

export async function sendFcm(accountJson: string, token: string, title: string, body: string, fetchImpl: typeof fetch): Promise<void> {
  const account = JSON.parse(accountJson) as { client_email: string; private_key: string; project_id: string };
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const jwt = `${header}.${claim}.${signer.sign(account.private_key, "base64url")}`;
  const tokenResponse = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  if (!tokenResponse.ok) throw new Error("FCM auth failed");
  const access = (await tokenResponse.json()) as { access_token: string };
  const sent = await fetchImpl(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
    method: "POST",
    headers: { authorization: `Bearer ${access.access_token}`, "content-type": "application/json" },
    body: JSON.stringify({ message: { token, notification: { title, body } } }),
  });
  if (!sent.ok) throw new Error(`FCM returned ${sent.status}`);
}

export class FcmPush implements PushSender {
  constructor(
    private readonly accountJson: string,
    private readonly fetchImpl: typeof fetch,
  ) {}

  send(token: string, title: string, body: string): Promise<void> {
    return sendFcm(this.accountJson, token, title, body, this.fetchImpl);
  }
}

export interface Services {
  otp: OtpSender;
  store: ObjectStore;
  liveness: Checker;
  moderation: Checker;
  push: PushSender;
}

export function buildServices(config: AppConfig, fetchImpl: typeof fetch = fetch): Services {
  const otp =
    config.otpProvider === "msg91"
      ? new Msg91Sender(config.msg91Key, config.msg91Sender, fetchImpl)
      : config.otpProvider === "twilio"
        ? new TwilioSender(config.twilioSid, config.twilioToken, config.twilioFrom, fetchImpl)
        : new DevOtpSender();
  const store = config.storageProvider === "s3" ? new S3Store(config.s3Bucket, config.s3Region) : new LocalStore(config.localDir);
  const liveness =
    config.livenessProvider === "hyperverge"
      ? new HypervergeLiveness(config.hypervergeAppId, config.hypervergeAppKey, config.hypervergeUrl, fetchImpl)
      : new DevImageChecker();
  const moderation = new DevImageChecker();
  const push = config.pushProvider === "fcm" ? new FcmPush(config.fcmServiceAccountJson, fetchImpl) : new DevPush();
  return { otp, store, liveness, moderation, push };
}
