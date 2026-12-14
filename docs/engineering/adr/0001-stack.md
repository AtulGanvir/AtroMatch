# ADR 0001 — Stack: Expo/React Native, NestJS, Python astro engine

**Status:** Accepted (spec v0.1, 15 Nov 2026)

## Context
One team must ship Android and iOS from one codebase with premium motion, keep a TypeScript-heavy backend, and compute Vedic charts precisely.

## Decision
Expo + React Native + TypeScript for mobile; NestJS + PostgreSQL/PostGIS + Redis for the API; Python 3.12 + FastAPI + pyswisseph (Lahiri) as an isolated internal astro engine; AWS ap-south-1.

## Alternatives
Flutter (strong rendering, but Dart breaks TS sharing and no first-party OTA); Supabase/Firebase (fast start, weaker fit for custom ranking, encryption and portability); computing koota scores live (unnecessary — 108×108 lookup).

## Consequences
Shared types/tokens/copy via `packages/shared`; M0 must include a perf spike (60 fps swipe + Skia celebration on mid-range Android). Swiss Ephemeris licence decision required before production. Full rationale: `../architecture.md §3`.
