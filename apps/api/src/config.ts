import { birthKey } from "./domain/secrets";

export interface AppConfig {
  env: string;
  port: number;
  redisUrl: string;
  jwtSecret: string;
  birthKey: Buffer;
  astroUrl: string;
  astroKey: string;
  otpDevReveal: boolean;
  mediaBase: string;
  paymentsEnabled: boolean;
  paymentProvider: "dev" | "razorpay";
  razorpayKeyId: string;
  razorpayKeySecret: string;
  otpProvider: "dev" | "msg91" | "twilio";
  msg91Key: string;
  msg91Sender: string;
  twilioSid: string;
  twilioToken: string;
  twilioFrom: string;
  storageProvider: "local" | "s3";
  s3Bucket: string;
  s3Region: string;
  localDir: string;
  livenessProvider: "dev" | "hyperverge";
  hypervergeAppId: string;
  hypervergeAppKey: string;
  hypervergeUrl: string;
  pushProvider: "dev" | "fcm";
  fcmServiceAccountJson: string;
  adminToken: string;
  dropHour: number;
  picksAllowEarly: boolean;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? "development";
  const production = nodeEnv === "production";
  const jwt = env.JWT_SECRET ?? "";
  if (production && jwt.length < 32) throw new Error("JWT_SECRET must be at least 32 characters in production");
  return {
    env: nodeEnv,
    port: Number(env.PORT ?? 8088),
    redisUrl: env.REDIS_URL ?? "redis://127.0.0.1:6379",
    jwtSecret: jwt || "dev-only-jwt-secret-change-me-32",
    birthKey: birthKey(env.BIRTH_DATA_KEY, nodeEnv),
    astroUrl: env.ASTRO_URL ?? "http://127.0.0.1:8077",
    astroKey: env.ASTRO_API_KEY ?? "dev-astro-key",
    otpDevReveal: env.OTP_DEV_REVEAL === "true" || (!production && env.OTP_DEV_REVEAL !== "false"),
    mediaBase: env.MEDIA_BASE_URL ?? `http://127.0.0.1:${env.PORT ?? 8088}`,
    paymentsEnabled: env.PAYMENTS_ENABLED === "true",
    paymentProvider: env.PAYMENT_PROVIDER === "razorpay" ? "razorpay" : "dev",
    razorpayKeyId: env.RAZORPAY_KEY_ID ?? "",
    razorpayKeySecret: env.RAZORPAY_KEY_SECRET ?? "",
    otpProvider: env.OTP_PROVIDER === "msg91" ? "msg91" : env.OTP_PROVIDER === "twilio" ? "twilio" : "dev",
    msg91Key: env.MSG91_AUTH_KEY ?? "",
    msg91Sender: env.MSG91_SENDER_ID ?? "",
    twilioSid: env.TWILIO_ACCOUNT_SID ?? "",
    twilioToken: env.TWILIO_AUTH_TOKEN ?? "",
    twilioFrom: env.TWILIO_FROM ?? "",
    storageProvider: env.STORAGE_PROVIDER === "s3" ? "s3" : "local",
    s3Bucket: env.S3_BUCKET ?? "",
    s3Region: env.S3_REGION ?? "ap-south-1",
    localDir: env.LOCAL_UPLOAD_DIR ?? "data/uploads",
    livenessProvider: env.LIVENESS_PROVIDER === "hyperverge" ? "hyperverge" : "dev",
    hypervergeAppId: env.HYPERVERGE_APP_ID ?? "",
    hypervergeAppKey: env.HYPERVERGE_APP_KEY ?? "",
    hypervergeUrl: env.HYPERVERGE_URL ?? "https://ind.idv.hyperverge.co/v1/photo/verifyLiveness",
    pushProvider: env.PUSH_PROVIDER === "fcm" ? "fcm" : "dev",
    fcmServiceAccountJson: env.FCM_SERVICE_ACCOUNT_JSON ?? "",
    adminToken: env.ADMIN_TOKEN ?? "",
    dropHour: Number(env.PICKS_DROP_HOUR ?? 19),
    picksAllowEarly: env.PICKS_ALLOW_EARLY === "true" || !production,
  };
}
