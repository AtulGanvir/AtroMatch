# services/astro-engine — Python FastAPI + Swiss Ephemeris

Read the root `AGENTS.md` first. No code exists yet — build in milestone M1. The full specification is `docs/matching/vedic-engine.md`; golden cases are `docs/matching/golden-test-cases.md`.

## Responsibilities
1. Compute a person's chart from birth input: sidereal Moon longitude (Lahiri), nakshatra (1–27), pada (1–4), pada index (0–107), rashi, lagna (if time known), Mars houses and manglik grade, approx flags, follow-up question for unknown times.
2. Generate the **108×108 directed and symmetric koota tables** (11,664 rows each) with eight koota scores, raw and adjusted totals, cancellation flags and Cosmic %; export as a versioned artefact with `engineVersion` and `rulesetHash`.
3. Vibe tag preview (stateless) and daily Moon Mood batch (Tara count from transit Moon).

## Stack
Python 3.12, FastAPI, pydantic v2, `pyswisseph` with bundled ephemeris files (`sepl_18.se1`, `semo_18.se1` — Moshier fallback not allowed in prod), `zoneinfo`/tzdata for historical offsets, pytest + hypothesis, ruff + mypy strict, uv or poetry for deps. Docker image, internal network only.

## Rules
1. **Ayanamsa:** `swe.set_sid_mode(swe.SIDM_LAHIRI)`; use `swe.calc_ut(jd, swe.MOON, swe.FLG_SIDEREAL | swe.FLG_SWIEPH)`.
2. **Conventions are config** (`ruleset.yaml`): Vashya whole-sign + groom rows, North Indian Gana (groom rows), standard Yoni matrix, MVP cancellations (Bhakoot by Graha Maitri = 5; Nadi by same rashi/different nakshatra or same nakshatra/different rashi). Changing any value changes `rulesetHash` and requires regenerating tables and golden cases.
3. **Pure functions** for every koota (`varna(a,b)`, `vashya(a,b)`, …) taking pada indices; no I/O.
4. **Golden tests must pass** byte-for-byte; property tests per `docs/engineering/testing.md`.
5. **Accuracy check** vs reference software (vedic-engine §10) runs nightly.
6. **Privacy:** never log birth inputs; no persistence (the API stores results).
7. **Licence:** Swiss Ephemeris is AGPL-3.0 or Professional Licence (CHF 700). This service must not ship to production until the licence decision is made (buy, or publish this service's source under AGPL). Keep this service self-contained so either path is possible.

## Endpoints
`POST /v1/chart`, `POST /v1/vibe-tag-preview`, `GET /v1/koota-table?version=`, `POST /v1/moon-mood`, `GET /healthz` — shapes in `docs/engineering/api.md` (internal section).
