# Testing strategy

Every PR: lint, typecheck, unit + integration tests, copy lint, and (mobile) a Maestro smoke flow on CI emulators for changed screens. Coverage target: 80% lines for `services/astro-engine` and matching code in `services/api`; pragmatic elsewhere.

## Pyramid
| Layer | Tools | Scope |
| --- | --- | --- |
| Unit (TS) | Vitest or Jest | API services, ranking math, reason selection, shared schemas, hooks |
| Unit (Python) | pytest + hypothesis | koota functions, cancellations, curve, pada index, tara, manglik |
| Golden | pytest + Vitest | `docs/matching/golden-test-cases.md` rows asserted in **both** the engine and the API's in-memory lookup |
| Property | hypothesis | symmetry: symmetric table == avg(directed[a][b], directed[b][a]); bounds 0 ≤ total ≤ 36; curve monotonic; Nadi same ⇒ 0 unless cancelled |
| Ephemeris accuracy | pytest (slow, nightly) | 50 reference birth inputs vs reference software; Moon lon within 0.01° (see vedic-engine §10) |
| Integration (API) | Testcontainers (Postgres+PostGIS, Redis) + supertest | auth, picks build, likes→match, chat, blocks invisibility, deletion |
| Contract | OpenAPI diff in CI; zod schemas shared | Breaking-change detector |
| Component (mobile) | React Native Testing Library | components in all states + a11y labels |
| Visual regression | Storybook for RN + screenshot tests (e.g. Loki or Chromatic via RN web) | design-system components light/dark, font scale 1.0 and 2.0 |
| E2E (mobile) | **Maestro** | onboarding happy path, unknown birth time path, pick → like → match → chat, report/block, delete account |
| Performance | Flashlight (Android), Xcode Instruments | swipe 60 fps, cold start |
| Accessibility | eslint-plugin-react-native-a11y, Maestro with large text, manual VoiceOver/TalkBack per milestone | see `docs/design/accessibility.md` |
| Load | k6 | chat WS 5k concurrent, picks build per tz bucket |

## Copy lint {#copy-lint}
A test (`packages/shared/test/copy-lint.test.ts`) scans **all user-facing strings** — `packages/shared/copy/**/*.json`, push templates, icebreaker and date-idea templates, prompt library — and fails if any banned term appears in a string whose key is not in an allow-listed namespace.

- **Banned terms (case-insensitive, word-boundary):** kundli, kundali, guna, gun milan, koota, kuta, nadi, bhakoot, dosha, dosh, manglik, mangal dosh, ashtakoota, rashi, nakshatra, horoscope matching, marriage, rishta, caste, gotra, inauspicious, bad luck.
- **Allow-listed namespaces:** `why.vedic.*` (Show Vedic terms), `help.howItWorks.*`, `settings.astrology.*`, `onboarding.vibeReveal.vedic.*` (the "How did we get this?" toggle).
- Also fails on hard-coded app names: any occurrence of a candidate name (Taara, Nakshi, Milan, Orbit) or the working name outside `config/app.json` (use `{appName}`).
- Also lints TSX for raw string literals in JSX (`i18next/no-literal-string` ESLint rule) so copy can't bypass the JSON files.
- Also flags fear words in the watch-out templates and Moon Mood copy (danger, warning, avoid, bad).

## Golden tests
- Source: `docs/matching/golden-test-cases.md`. Engine fixture: `services/astro-engine/tests/golden.py`; API fixture: `services/api/test/golden.spec.ts` (load the same JSON exported from the table).
- If rules change (e.g. South Indian Gana table), bump `rulesetHash`, regenerate the table and golden cases in the same PR, with reviewer sign-off from someone who checked against a reference source.

## Matching/ranking tests
- Worked example in `docs/matching/ranking.md` (X = 64.3, Y = 75.4 Balanced …) is a unit test.
- Slider weights table is a unit test.
- Fairness: simulation test with a synthetic pool asserts exposure caps (no candidate > cap impressions/day) and soft-gate relaxation steps.

## Test data
Seed script generates ~500 synthetic profiles in Bengaluru clusters with synthetic birth data covering all 108 padas; photos from a licensed/AI-generated set clearly marked as test data; **never real users' data in non-prod**.

## Maestro flows (minimum)
`onboarding_exact_time.yaml`, `onboarding_unknown_time.yaml`, `picks_like_note_match.yaml`, `why_you_matched_vedic_toggle.yaml`, `chat_icebreaker.yaml`, `report_block.yaml`, `astro_off_hides_scores.yaml`, `delete_account.yaml`. Run on Android emulator (API 34) and iOS simulator (latest) in CI nightly; smoke subset per PR.
