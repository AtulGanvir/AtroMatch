# Astro Match

A photo-first dating app for Android and iOS. A Vedic chart (sidereal, Lahiri) runs underneath and shows up as a Cosmic Match percentage, a plain-language reason, and a vibe tag. Sanskrit names stay one tap deep, in Why you matched.

## Layout

- `apps/mobile` — Expo SDK 58, React Native, TypeScript
- `apps/api` — NestJS, Prisma, Postgres/PostGIS, Redis
- `services/astro` — FastAPI and pyswisseph
- `packages/contracts` — shared response types
- `docs/adr` — M0 decisions and the Swiss Ephemeris licence

## Run it locally

Postgres 16 with PostGIS and Redis need to be running. Docker Compose does that when Docker is available:

```bash
cp .env.example .env
# put a real POSTGRES_PASSWORD and ASTRO_API_KEY in .env
docker compose up --build
```

Without Docker, the same processes run on the host. From `services/astro`:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
python scripts/fetch_ephe.py
ASTRO_ENV=development ASTRO_API_KEY=dev-astro-key .venv/bin/uvicorn app.main:app --port 8077
```

From `apps/api`, with `DATABASE_URL` and `REDIS_URL` set:

```bash
npm ci
npx prisma migrate deploy
npm test
npm run build
npm start
```

The API listens on port 8088. In development, `POST /v1/auth/otp` includes `devCode`. Numbers starting `+919800000` accept `000000` while `OTP_DEV_REVEAL=true`.

From `apps/mobile`:

```bash
npm ci
EXPO_PUBLIC_API_URL=http://127.0.0.1:8088 npx expo start --web --port 8099
```

`npx expo prebuild` generates the Android and iOS projects. `eas.json` is ready for Expo builds once you run `eas init` and replace the placeholder project id.

## Tests

```bash
cd services/astro && .venv/bin/python -m pytest
cd apps/api && npm test && npm run test:e2e   # e2e needs the API and the chart engine
node scripts/jargon-scan.mjs
cd apps/mobile && npx tsc --noEmit
```

Golden koota cases and the jargon sweep live in `services/astro/tests`. The ranking worked example (Candidate Y at 75.4 on Balanced, 68.6 on Stars-first) is in `apps/api/src/domain/ranking.test.ts`.

## Before production

Read `docs/GO_LIVE.md` and `docs/adr/0002-swiss-ephemeris-licence.md`. Set `OTP_DEV_REVEAL=false`, `ASTRO_ENV=production`, and real keys. Do not ship the placeholder secrets.
