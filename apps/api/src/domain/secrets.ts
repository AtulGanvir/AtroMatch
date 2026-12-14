import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const PLACEHOLDER = "replace-with-32-byte-base64";

export function birthKey(raw: string | undefined, env: string): Buffer {
  if (env === "production") {
    if (!raw || raw === PLACEHOLDER) {
      throw new Error("BIRTH_DATA_KEY must be a private 32-byte base64 value in production");
    }
    const key = Buffer.from(raw, "base64");
    if (key.length !== 32) throw new Error("BIRTH_DATA_KEY must decode to 32 bytes");
    return key;
  }
  if (raw && raw !== PLACEHOLDER) {
    const key = Buffer.from(raw, "base64");
    if (key.length === 32) return key;
  }
  return createHash("sha256").update("astromatch-dev-birth-key").digest();
}

export function encryptJson(value: unknown, key: Buffer): Buffer {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]);
}

export function decryptJson<T>(payload: Buffer, key: Buffer): T {
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const data = payload.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  return JSON.parse(plain) as T;
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  const left = Buffer.from(expected);
  const right = Buffer.from(signature);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function signMedia(photoId: string, viewerId: string, exp: number, secret: string): string {
  return createHmac("sha256", secret).update(`${photoId}.${viewerId}.${exp}`).digest("hex");
}

export function mediaUrl(photoId: string, viewerId: string, secret: string, base: string): string {
  const exp = Math.floor(Date.now() / 1000) + 600;
  const sig = signMedia(photoId, viewerId, exp, secret);
  return `${base}/v1/media/${photoId}?exp=${exp}&viewer=${viewerId}&sig=${sig}`;
}
