# API

Public API served by `services/api` (NestJS) at `https://api.<domain>/v1`. JSON, camelCase, ISO-8601 UTC timestamps. OpenAPI generated from DTOs and published to `packages/shared` as typed client + zod schemas. Errors: RFC 9457 problem+json `{type, title, status, detail, code}`.

Auth: `Authorization: Bearer <access JWT>` (15 min) + rotating refresh token (30 days, stored in Expo SecureStore). Rate limits in Redis per user + IP; 429 with `Retry-After`.

## Auth
| Method | Path | Body / notes |
| --- | --- | --- |
| POST | /auth/otp/request | `{phone}` → 204. Limits: 5/hour/number, 10/hour/device |
| POST | /auth/otp/verify | `{phone, code, deviceId}` → `{accessToken, refreshToken, user: {id, onboardingStep, isNew}}` |
| POST | /auth/refresh | `{refreshToken}` → new pair (old revoked; reuse detection revokes family) |
| POST | /auth/logout | revoke current session |

## Me / onboarding
| Method | Path | Notes |
| --- | --- | --- |
| GET | /me | profile + settings + entitlements + onboardingStep |
| PATCH | /me/profile | basics, lifestyle, interests, visibility flags |
| POST | /me/consents | `{kind, version, granted}` |
| GET | /places?q= | birth place autocomplete (GeoNames-backed) |
| POST | /me/birth-data | `{date, timeMode, time?, roughWindow?, placeId}` → `{vibeTag, approx, needsFollowup?: {question, options}}`; birth data never echoed back |
| POST | /me/birth-data/followup | `{answer}` → `{vibeTag, approx}` |
| GET | /me/chart-summary | own vibe tag, nakshatra/pada/rashi (self only), manglik (self only), approx |
| POST | /me/photos/upload-url | `{position, contentType}` → pre-signed PUT URL + photoId |
| POST | /me/photos/{id}/complete | triggers moderation pipeline |
| PATCH | /me/photos/order | `{photoIds[]}` |
| DELETE | /me/photos/{id} | min 3 enforced after onboarding |
| PUT | /me/prompts | `[{promptId, answer, position}]` |
| PUT | /me/preferences | age, distance, dealbreakers |
| PUT | /me/astro-settings | `{weight, softGate, shareManglik, showMoonMood}` |
| POST | /me/verification/session | → vendor session token |
| POST | /me/verification/complete | `{sessionId}` → `{result}` |
| GET / PUT | /me/moon-mood | today's mood; PUT `{overrideKey|null}` |
| POST | /me/pause · /me/unpause | |
| POST | /me/data-export | async export request |
| DELETE | /me | account deletion (re-auth with OTP within last 10 min) |

## Discovery
| Method | Path | Notes |
| --- | --- | --- |
| GET | /picks/today | `{dropAt, nextDropAt, picks: [PickCard]}` |
| POST | /picks/{pickId}/pass | |
| POST | /picks/rewind | Plus |
| GET | /profiles/{userId} | ProfileDetail (respects blocks, visibility) |
| GET | /profiles/{userId}/compatibility | `{cosmicPct, approx, rawTotal, adjustedTotal, kootas: [{key, score, max, cancelled}], reasons: [key], watchOut?: key (matches only), vibeTags: {me, them}, manglik?: {...} (both opted in)}` — shape in `docs/matching/cosmic-match-score.md` |
| POST | /likes | `{toUserId, targetType, targetId, note?}` → `{matched: bool, matchId?}` |
| GET | /likes/received | Plus: full list; free: `{count}` |
| GET | /first-date-ideas?matchId= | 3–5 ideas |

`PickCard` = `{pickId, userId, firstName, age, distanceKm?, verified, mainPhoto {url, blurhash}, vibeTag {key, label, family}, moonMood?, cosmicPct? (absent when viewer astro Off), reasons: [{key, label, icon}], promptTeaser?, likesYou: bool}`.

## Matches and chat
| Method | Path | Notes |
| --- | --- | --- |
| GET | /matches | new matches + conversations with lastMessage, unread, expiresAt |
| POST | /matches/{id}/extend | Plus, once |
| DELETE | /matches/{id} | unmatch |
| GET | /matches/{id}/messages?before=&limit=50 | paginated |
| POST | /matches/{id}/messages | `{clientId, body}` (fallback to WS) |
| GET | /matches/{id}/icebreakers | 3 suggestions |
| POST | /matches/{id}/read | `{upToMessageId}` |
| POST | /matches/{id}/star-duo | returns allowed + card data (no names/photos) |

### WebSocket (Socket.IO, namespace `/chat`, JWT in handshake auth)
Client → server: `message:send {matchId, clientId, body}`, `typing {matchId, on}`, `read {matchId, upToMessageId}`.
Server → client: `message:new {message}`, `message:ack {clientId, id, createdAt}`, `typing {matchId, userId, on}`, `read {matchId, userId, upToMessageId}`, `match:new {matchId}`, `match:ended {matchId}`.
Scale-out via Redis adapter; presence in Redis with 60 s TTL.

## Safety
| Method | Path | Notes |
| --- | --- | --- |
| POST | /reports | `{reportedUserId, category, details?, messageIds?, alsoBlock}` |
| POST | /blocks | `{userId}` |
| DELETE | /blocks/{userId} | |
| GET | /blocks | |

## Notifications and devices
| Method | Path | Notes |
| --- | --- | --- |
| POST | /devices | `{platform, pushToken, appVersion}` |
| PUT | /me/notification-settings | categories, quiet hours, previews |

## Billing
| Method | Path | Notes |
| --- | --- | --- |
| GET | /entitlements | current entitlements |
| POST | /billing/webhooks/revenuecat | or App Store Server Notifications v2 + Play RTDN endpoints; signature verified |

## Config
`GET /config` → `{minSupportedVersion, features: {...}, dailyPicksDropLocalTime, appName}` (appName from `config/app.json`).

## Internal: astro engine (`services/astro-engine`, private network only, mTLS or VPC + shared secret)
Source of truth: `docs/matching/vedic-engine.md §9`.
| Method | Path | Notes |
| --- | --- | --- |
| POST | /v1/chart | `{utcInstant | {startUtc, endUtc}, lat, lon, mode}` → chart fields (see `data-model.md → charts`) |
| POST | /v1/vibe-tag-preview | Public web tool via API proxy; stores nothing; rate limited |
| GET | /v1/koota-table?version= | full directed + symmetric artefact (JSON/CSV, ~23k rows) + `rulesetHash` |
| POST | /v1/moon-mood | `{dateLocal, tz, birthNakshatras: [...]}` batch → tara r + mood key |
| GET | /healthz | |

## Versioning
`/v1` prefix; additive changes only within v1; breaking changes → `/v2` with 6-month overlap. Mobile sends `X-App-Version`; server can force-upgrade via `/config.minSupportedVersion`.
