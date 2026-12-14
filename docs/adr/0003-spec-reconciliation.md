# ADR 0003 — Reconciling the v0.1 spec with the code that already shipped

## What changed to match the spec

- Koota math now follows `docs/matching/vedic-engine.md`: whole-sign vashya, the directional gana and vashya tables, the published yoni matrix, and nadi cancellation only for same rashi/different nakshatra or same nakshatra/different rashi. The golden cases in `docs/matching/golden-test-cases.md` are executed verbatim.
- Cosmic Match uses the adjusted total and the published curve. Cards use the strong-phrase reason lines. The watch-out line is only returned for Why you matched.
- Colours, type scale and motion durations in the app theme are the dark values from `docs/design/tokens.json`. UI text is Inter. Display text stays Fraunces.
- The product name and score name are read from `config/app.json`.

## What we kept, and why

- **Prisma**, not Drizzle. Already in production in this repo (`docs/adr/0001-m0-decisions.md`).
- **npm**, not pnpm + Turborepo. The three packages already install and typecheck with npm. A workspace migration would not change behaviour.
- **In-process jobs**, not BullMQ. The daily drop is built on the first request inside the user's timezone window. A queue is the right next step once there is more than one API instance.
- **First-party analytics events**, not PostHog. Event names follow `docs/engineering/analytics-events.md`. PostHog is the vendor to attach when `POSTHOG_KEY` exists; the capture call is the same function.
- **No Skia yet.** Celebration and vibe reveal use the token durations and opacity. Skia rings are specified and not required for the score to be correct. Adding Skia would pull a native module the web export cannot run.
- **Maestro flows are in `apps/mobile/e2e`.** This environment has no Android emulator or iOS simulator, so the flows are not executed here.
- **Copy** is a typed module in `packages/shared`, not i18next. The jargon scan still covers mobile source. Hindi and the other locales are explicitly later in the roadmap.
