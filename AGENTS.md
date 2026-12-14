# AGENTS.md — Astro Match (working name)

You are a coding agent working on this repository. Read this file fully before writing code. It tells you **what we are building, with what, in what order, and the rules you must never break**. Every detail lives in `docs/`; this file points you to it.

---

## 1. The product in 60 seconds

- **What:** a photo-first dating app for urban Indians aged 22–32 dating with intent. One codebase, shipped to **Android and iOS**.
- **Twist:** a real Vedic astrology engine runs in the background (sidereal zodiac, **Lahiri** ayanamsa, Moon **nakshatra** and pada, **Ashtakoota** 36-point matching, **manglik** check). Users never need to know that. They see:
  - **Cosmic Match %** (e.g. "92% Cosmic Match") — `docs/matching/cosmic-match-score.md`
  - **Plain-English reasons** mapped from kootas ("Same temperament", "Strong long-term harmony")
  - A **vibe tag** derived from their Moon nakshatra ("Calm Soul") — `docs/matching/vibe-tags.md`
  - A **"Why you matched"** screen, one tap deep, with the full Vedic breakdown — `docs/ux/screens/why-you-matched.md`
- **Core loop:** 10–15 curated **daily picks** at 19:00 local → like a photo or prompt (with optional note) → match → chat with astrology icebreakers → date.
- **Positioning:** the person chooses. Astrology suggests and explains; it never decides. No family features.

Full context: `docs/product/vision.md`, `docs/product/positioning.md`, `docs/product/features.md`.

---

## 2. Non-negotiable product rules (enforced in code review)

1. **No jargon on primary surfaces.** The words *kundli, kundali, guna, koota, nadi, bhakoot, dosha, manglik, ashtakoota, rashi, nakshatra* must not appear on: daily picks, profile cards, match screen, chat, notifications, onboarding (except behind the explicit "The astrology behind this" link), or store listing. They may appear only inside **Why you matched → "Show Vedic terms"**, the **How this works** page, and **Astrology settings** (where dealbreakers are named in plain English first, Vedic term second). Add a lint/test that scans the copy files for banned words per surface (`docs/engineering/testing.md#copy-lint`).
2. **No family or parent features.** No parent accounts, no "share with family", no biodata export.
3. **No caste filter, ever.** Religion and language filters are optional. Varna is labelled "Shared values" and never shown as a caste word.
4. **Birth data is never public.** Birth date, time and place are never returned by any public API. Only derived, non-identifying values (vibe tag; moon sign and nakshatra inside Why you matched if the user allows).
5. **Manglik is private and opt-in.** Never public, never a default filter, never a negative badge.
6. **Astrology is tunable.** Every ranking path must respect the user's astrology weight (Off · Light · Balanced · Stars-first). With Off, the app must still be a great dating app.
7. **The core loop is never paywalled.** Daily picks, Cosmic Match + reasons, Why you matched, chat with matches, all safety tools are free.
8. **The app name is a placeholder.** Read it from `config/app.json` (`appName`, `scoreName`). Never hardcode "Astro Match" in code or copy files.
9. **Tokens, not hex.** All colours, spacing, radii, type and motion values come from `docs/design/tokens.json` (compiled into `packages/shared/tokens`). No literal hex values or magic numbers in components.
10. **Accessible by default.** WCAG 2.2 AA, Dynamic Type / font scaling, screen-reader labels, reduce-motion fallbacks. See `docs/design/accessibility.md`.
11. **Never invent data.** Do not add fake users, fake "someone viewed you" notifications, or fabricated stats in copy.

---

## 3. Stack (decided — see `docs/engineering/architecture.md` for rationale)

| Layer | Choice |
| --- | --- |
| Mobile (Android + iOS) | **Expo SDK (latest stable) + React Native + TypeScript (strict)**, Expo Router, React Native Reanimated, Gesture Handler, React Native Skia (celebrations, Cosmic ring), expo-haptics, expo-image, expo-notifications, TanStack Query, Zustand, react-hook-form + zod, i18n via i18next |
| API | **NestJS (TypeScript)** on Node LTS, REST + WebSocket (Socket.IO) gateway, zod/class-validator DTOs, OpenAPI generated |
| Astro engine | **Python 3.12 + FastAPI + pyswisseph** (Swiss Ephemeris), internal-only service |
| Data | **PostgreSQL 16 + PostGIS**, **Redis** (cache, rate limits, queues via BullMQ, pub/sub for chat), **S3-compatible object storage** in an India region for photos |
| Push | FCM (Android) and APNs (iOS), via expo-notifications device tokens sent from the API |
| Auth | Phone OTP (SMS provider TBD), JWT access + rotating refresh tokens |
| Verification | Selfie liveness vendor (TBD, behind an interface) |
| Analytics | PostHog (self-host or EU/IN cloud), event schema in `docs/engineering/analytics-events.md` |
| Monorepo | pnpm workspaces + Turborepo |
| CI/CD | GitHub Actions (or Harness CI) — lint, typecheck, test, build; EAS Build + EAS Submit for stores |
| Hosting | AWS **ap-south-1 (Mumbai)** for data residency |

**Swiss Ephemeris licence:** AGPL-3.0 or the paid Swiss Ephemeris Professional Licence (CHF 700, per astro.com). Because the astro engine runs as a network service and the product is closed-source, **we must buy the Professional Licence before production**, or open-source the astro-engine service under AGPL. Until then, development use only. See `docs/product/risks.md`.

---

## 4. Repository layout (target)

```
astromatch/
├── AGENTS.md                ← you are here
├── README.md
├── config/app.json          ← app name + identifiers (placeholder name)
├── apps/
│   └── mobile/              ← Expo app (see apps/mobile/AGENTS.md)
├── services/
│   ├── api/                 ← NestJS API (see services/api/AGENTS.md)
│   └── astro-engine/        ← Python FastAPI + Swiss Ephemeris (see its AGENTS.md)
├── packages/
│   └── shared/              ← TS types, zod schemas, tokens, copy strings (see its AGENTS.md)
├── infra/                   ← IaC (later)
└── docs/
    ├── product/  ux/  ux/screens/  design/  matching/  engineering/  research/
```

---

## 5. Build order (milestones)

Work strictly in this order. Each milestone ends with its Definition of Done (section 6) passing.

| # | Milestone | Scope | Specs |
| --- | --- | --- | --- |
| M0 | Bootstrap | pnpm + Turborepo monorepo; Expo app shell with Expo Router and tab skeleton; NestJS skeleton with health check; FastAPI skeleton; `packages/shared` with tokens compiled from `docs/design/tokens.json` and `config/app.json` exposed as constants; CI (lint, typecheck, test); `.env.example` files | `docs/engineering/architecture.md` |
| M1 | Astro engine | Moon longitude (sidereal, Lahiri) → nakshatra, pada, rashi; unknown-time logic; lagna; manglik; all 8 kootas; cancellations; **precomputed 108×108 pada lookup table**; golden tests pass | `docs/matching/vedic-engine.md`, `docs/matching/golden-test-cases.md` |
| M2 | Auth + onboarding | Phone OTP; 12 onboarding screens; birth place geocoding + historical timezone; vibe reveal; photo upload; selfie verification (vendor behind interface, stub in dev); prompts; lifestyle; preferences + astrology weight | `docs/ux/onboarding.md`, `docs/ux/screens/onboarding-*.md` |
| M3 | Profiles | Profile read model; public vs private filtering; edit profile; photo moderation hook | `docs/ux/screens/profile-detail.md`, `docs/engineering/data-model.md` |
| M4 | Matching + daily picks | Candidate generation, dealbreakers, astro soft gate, ranking with weights, diversification, 19:00 drop job, Standouts, reasons generator, Cosmic Match curve, Why you matched API | `docs/matching/ranking.md`, `docs/matching/cosmic-match-score.md`, `docs/ux/screens/daily-picks.md` |
| M5 | Likes, matches, chat | Like with note; match creation; match celebration; chat over WebSocket; icebreakers; women-first messaging; match expiry | `docs/ux/screens/match-celebration.md`, `docs/ux/screens/chat.md` |
| M6 | Safety + notifications | Report, block, unmatch, moderation queue (minimal admin), message screening, push notifications with quiet hours | `docs/ux/screens/safety-center.md`, `docs/ux/notifications.md` |
| M7 | MVP extras + settings | Star Duo stories, Moon Mood, first-date suggestions; settings incl. astrology settings; data export; account deletion | `docs/product/features.md`, `docs/ux/screens/settings*.md` |
| M8 | Launch readiness | Accessibility audit, performance budgets, analytics events, privacy notice and consent records, store listings (no jargon), App Review notes (guideline 4.3(b)) | `docs/design/accessibility.md`, `docs/engineering/security-privacy.md` |

v2 and later features are listed in `docs/product/roadmap.md`. **Do not build them before M8 is done** unless explicitly asked.

---

## 6. Definition of Done (every PR)

- [ ] Matches the relevant spec in `docs/`; if you had to deviate, update the spec in the same PR and say why.
- [ ] TypeScript strict / mypy strict passes; no `any` without a comment.
- [ ] Unit tests for logic; golden tests for anything touching the astro engine or score; snapshot or interaction tests for UI states (empty, loading, error, success).
- [ ] Every screen implements **all four states** defined in its screen spec.
- [ ] Works on **both iOS and Android** (simulator/emulator at minimum), light and dark mode, font scale 100% and 200%, screen reader labels present.
- [ ] Copy comes from `packages/shared/copy` (no inline user-facing strings); banned-word copy lint passes.
- [ ] No hardcoded colours, sizes, durations; tokens only.
- [ ] Analytics events emitted as listed in `docs/engineering/analytics-events.md`.
- [ ] No secrets committed; PII not logged (birth data, phone numbers, messages).

---

## 7. Coding standards

- **TypeScript:** strict mode, ESLint (typescript-eslint, react-hooks), Prettier. Named exports. Feature folders (`features/picks`, `features/chat`), not type folders.
- **React Native:** function components, hooks; Reanimated worklets for gesture animation (never JS-thread animation for gestures); `expo-image` for photos; lists with FlashList; memoise heavy cards.
- **API:** NestJS modules per domain (`auth`, `profiles`, `astro`, `picks`, `matches`, `chat`, `safety`, `notifications`, `billing`, `admin`). DTO validation at the edge. Postgres via Prisma or Drizzle (pick one in M0 and document it). All times stored UTC; user timezone stored per user.
- **Python:** ruff + mypy strict; pure functions for koota math; no network calls inside scoring functions.
- **Naming:** domain terms in code may use Vedic names (`kootaScores.nadi`) — the jargon rule applies to **user-facing copy only**.
- **Commits/PRs:** conventional commits; one milestone sub-task per PR.

---

## 8. Testing

See `docs/engineering/testing.md`. Minimum: unit (Jest / pytest), API integration with a test Postgres, mobile component tests (React Native Testing Library), end-to-end flows with **Maestro** on both platforms, and the astro engine **golden test cases** in `docs/matching/golden-test-cases.md`.

---

## 9. Where to find each spec

| Need | File |
| --- | --- |
| Why this product, who for | `docs/product/vision.md`, `docs/product/positioning.md`, `docs/product/personas.md` |
| Competitors and what's unclaimed | `docs/product/competitors.md` |
| Full feature list with MVP / v2 / later | `docs/product/features.md`, `docs/product/roadmap.md` |
| Business | `docs/product/monetization.md`, `docs/product/launch-plan.md`, `docs/product/metrics.md`, `docs/product/risks.md` |
| Name candidates | `docs/product/naming.md` |
| UX flows | `docs/ux/user-journeys.md`, `docs/ux/onboarding.md`, `docs/ux/navigation.md` |
| Screen specs (states + wireframes) | `docs/ux/screens/*.md` (index: `docs/ux/screens/README.md`) |
| Copy voice and banned words | `docs/ux/copywriting-voice.md` |
| Notifications | `docs/ux/notifications.md` |
| Visual design | `docs/design/design-system.md`, `docs/design/tokens.json`, `docs/design/motion.md` |
| Accessibility, platform conventions | `docs/design/accessibility.md`, `docs/design/platform-guidelines.md` |
| Vedic rules and tables | `docs/matching/vedic-engine.md` |
| Score, ranking, vibe tags | `docs/matching/cosmic-match-score.md`, `docs/matching/ranking.md`, `docs/matching/vibe-tags.md` |
| Test vectors for the engine | `docs/matching/golden-test-cases.md` |
| Architecture, data, API | `docs/engineering/architecture.md`, `docs/engineering/data-model.md`, `docs/engineering/api.md` |
| Security, privacy, DPDP | `docs/engineering/security-privacy.md` |
| Testing, copy lint | `docs/engineering/testing.md` |
| Analytics | `docs/engineering/analytics-events.md` |
| Decisions (ADRs) | `docs/engineering/adr/README.md` |
| Package-level rules | `apps/mobile/AGENTS.md`, `services/api/AGENTS.md`, `services/astro-engine/AGENTS.md`, `packages/shared/AGENTS.md` |
| Sources | `docs/research/sources.md` |

---

## 10. When the spec is unclear

Pick the option that best honours section 2, implement it behind a small, well-named function or flag, and add a `> **Open question:**` note to the relevant spec file in the same PR. Never block on it. If it's an architectural choice, also add an ADR in `docs/engineering/adr/`.
