# 04 · Birth place

**Route:** `(onboarding)/birth-place` · **Phase:** MVP

## Purpose
Get birth city for latitude/longitude and historical timezone — needed to compute the Moon position in sidereal zodiac.

## Entry / exit
From 03 → 05.

## Wireframe
```
┌──────────────────────────────┐
│ ←                 ━━━━○○○○○○ │
│  Where were you born?        │  h1
│  City is enough. This stays  │  body secondary
│  private — it helps us find  │
│  your vibe.            🔒    │
│                              │
│  [ 🔍 Search city          ] │  autofocus
│  ──────────────────────────  │
│  Nagpur                      │  result row: city (label)
│  Maharashtra, India          │  region, country (caption)
│  ──────────────────────────  │
│  Nagpur Rural…               │
│                              │
│  Not in the list? Use a      │  tertiary → manual: nearest big city
│  nearby big city             │
└──────────────────────────────┘
```

## Interactions
- Debounced (250 ms) autocomplete against our API `GET /v1/places?q=` (backed by GeoNames dump in Postgres for cost/control; Google Places optional). Min 2 characters.
- Selecting a result stores `{place_id, name, admin1, country, lat, lon, tz_id}`; Continue enabled.
- Popular Indian cities shown before typing (top 10).

## States
| State | Behaviour |
| --- | --- |
| Loading | 3 skeleton rows |
| Empty results | "No matches. Try the nearest bigger town." |
| Error | "Search isn't working right now." + Retry |
| Success | Selected row shows check; Continue |

## Accessibility
Results list announces count ("5 results"). Lock icon has label "Private".

## Analytics
`onboarding_step_completed {step:4, country}` (no city in analytics).

## Data
Birth place stored encrypted in `birth_data` (see `docs/engineering/data-model.md`). Never displayed on profile.
