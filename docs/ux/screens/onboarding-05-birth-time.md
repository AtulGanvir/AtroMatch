# 05 · Birth time

**Route:** `(onboarding)/birth-time` · **Phase:** MVP

## Purpose
Capture birth time precision without making people feel they failed if they don't know it.

## Entry / exit
From 04 → (compute chart) → 06.

## Wireframe
```
┌──────────────────────────────┐
│ ←                 ━━━━━○○○○○ │
│  What time were you born?    │  h1
│  Not sure? No stress — most  │
│  people don't know.          │
│                              │
│  ◉ I know the time           │  radio cards
│     [ 06:45 AM          🕑 ] │  native time picker (appears when selected)
│  ○ Roughly                   │
│     (Morning)(Afternoon)     │  chips appear when selected
│     (Evening)(Night)         │
│  ○ I don't know              │
│                              │
│  ⓘ Why we ask                │  link → sheet
│                              │
│  [        Find my vibe    ]  │  primary
└──────────────────────────────┘
```
Follow-up (only when the engine reports the Moon changed nakshatra in the chosen window):
```
│  One quick question          │
│  Were you born closer to     │
│  morning or evening?         │
│  ( Morning )  ( Evening )    │
│  Skip                        │
```

## Interactions
- "Find my vibe" → `POST /v1/me/birth-data` → API calls astro engine; response includes `needs_followup` with split time label.
- "Why we ask" sheet: "Your vibe and Cosmic Match come from where the Moon was when you were born. The Moon moves quickly, so time helps — but your date usually decides it. Your details stay private." Plus link "How this works" (help article, where Vedic terms are allowed).
- Windows defined in `docs/matching/vedic-engine.md §3`.

## Motion / haptics
Radio card expand 250 ms standard; on submit, button turns into a small orbiting-dot loader ("Reading the stars…", ≤ 2 s typical).

## States
| State | Behaviour |
| --- | --- |
| Loading | "Reading the stars…" loader; if > 4 s, add "Almost there" |
| Error | "We couldn't calculate that. Try again." Retry; after 2 failures allow continue and compute async (vibe reveal waits with a placeholder) |
| Success | → 06 with chart summary |
| Follow-up | Inline question as above |

## Accessibility
Radio cards with full labels; time picker native. Loader announces "Calculating your vibe".

## Analytics
`birth_time_mode_selected {mode, followup_asked, followup_answered}`; `chart_computed {ms, approx}`.
