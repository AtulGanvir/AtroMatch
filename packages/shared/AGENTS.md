# packages/shared — shared TypeScript package

Read the root `AGENTS.md` first. No code exists yet — scaffold in M0.

## What lives here
Everything both the mobile app and the API must agree on:
```
packages/shared/
  src/
    config/        # typed re-export of /config/app.json (appName, ids, drop time) — the ONLY place the name is read
    schemas/       # zod schemas for API requests/responses (source of OpenAPI + client types)
    api-client/    # generated typed client
    tokens/        # generated from docs/design/tokens.json (light/dark themes, type, spacing, motion)
    astro/         # vibe tags table (27, from docs/matching/vibe-tags.md), koota label keys + icons, curve function, reason keys
    copy/          # i18next JSON per locale: en-IN.json (+ prompts, icebreakers, date ideas, notifications)
    content/       # curated content e.g. date-ideas.blr.json
  test/
    copy-lint.test.ts   # docs/engineering/testing.md#copy-lint
    tokens.test.ts      # contrast checks for every declared text/background pair
```

## Rules
1. **Single source of truth:** tokens are generated from `docs/design/tokens.json` by a build script; never edit generated files by hand.
2. The **Cosmic Match curve** function lives here (anchors from `docs/matching/cosmic-match-score.md`) so app and API render identical numbers; unit-test all spot-check values.
3. **Copy keys are namespaced**; Vedic terms only in `why.vedic.*`, `help.howItWorks.*`, `settings.astrology.*`, `onboarding.vibeReveal.vedic.*`.
4. `{appName}` interpolation for every mention of the product name.
5. No runtime dependencies beyond zod and i18n types; tree-shakeable ESM.
6. Semver inside the monorepo; breaking schema changes require API versioning.
