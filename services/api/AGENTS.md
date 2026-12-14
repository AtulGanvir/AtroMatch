# services/api — NestJS API + workers

Read the root `AGENTS.md` first. No code exists yet — scaffold in M0.

## What lives here
Public REST API, Socket.IO chat gateway, and BullMQ workers (picks builder, notifications, image pipeline, moderation, match expiry, account deletion, daily Moon Mood). Contracts: `docs/engineering/api.md`. Data: `docs/engineering/data-model.md`. Security: `docs/engineering/security-privacy.md`.

## Stack
NestJS (Node LTS, TypeScript strict), PostgreSQL 16 + PostGIS, Redis, BullMQ, Socket.IO with Redis adapter, S3 (MinIO locally), OpenAPI generation, Pino logs with PII redaction, OpenTelemetry, Sentry. ORM: Prisma **or** Drizzle — decide and record an ADR in `docs/engineering/adr/` during M0.

## Modules
auth · users · profiles · photos · prompts · places · preferences · astro (settings + calls to astro-engine) · picks · likes · matches · chat · notifications · safety (reports, blocks) · verification · billing · config · analytics (server events) · admin (later).

## Rules
1. **Contracts first:** define zod schemas / DTOs in `packages/shared`, generate OpenAPI, then implement. Breaking changes need `/v2`.
2. **Every read path applies blocks, pauses, bans and visibility settings** — enforced in a shared query helper and covered by integration tests.
3. **Koota scoring is a lookup**, never live computation: load `koota_pairs` (version pinned by `rulesetHash`) into memory at boot; refuse to start if the version doesn't match the DB.
4. **Ranking** exactly as `docs/matching/ranking.md` (weights, slider mapping, soft gate, diversification, exposure caps); the worked example is a unit test.
5. **Reasons and watch-out lines** exactly as `docs/matching/cosmic-match-score.md`; reason keys sent to the app, which renders copy.
6. **Astrology Off:** never send `cosmicPct` to a viewer whose weight is Off.
7. **Encryption:** highly sensitive fields (birth data, phone, messages) use the envelope-encryption helper; never log them; never return birth data in any response.
8. **Rate limits** on OTP, likes, messages, reports, place search.
9. **Idempotency:** likes, messages (clientId), purchases, webhooks.
10. **Time:** store UTC; compute drops and quiet hours in each user's IANA timezone.
11. **Testing:** Testcontainers integration tests; golden test fixture shared with astro-engine (`docs/engineering/testing.md`).

## Local dev
`docker compose up` (postgres+postgis, redis, minio, astro-engine) from repo root (compose file to be created in M0). Seed script creates synthetic Bengaluru users (never real data).
