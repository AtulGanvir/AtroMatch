# 10 · Lifestyle and interests

**Route:** `(onboarding)/lifestyle` · **Phase:** MVP

## Purpose
Collect preference signals (P component of ranking) and conversation material. Everything optional except ≥ 3 interests.

## Entry / exit
From 09 → 11.

## Wireframe (scrolling list of compact rows; each opens a sheet)
```
┌──────────────────────────────┐
│ ←                 ━━━━━━━━━━○│
│  A bit more about you        │  h1
│  All optional. Shown on your │
│  profile if you add them.    │
│                              │
│  Interests (pick 3–10)       │  h3
│  (Trekking)(Filter coffee✓)  │  chips grid, searchable "+ more"
│  (Indie music✓)(Startups)    │
│  (Cricket)(Yoga✓)(Biryani)…  │
│                              │
│  Height            5'6" ›    │  rows
│  Work              Add ›     │
│  Education         Add ›     │
│  Languages   English, Hindi ›│
│  Diet          Vegetarian ›  │
│  Drinking        Socially ›  │
│  Smoking            Never ›  │
│  Workout         Often ›     │
│  Religion  Prefer not to say›│
│                              │
│  [        Continue        ]  │
└──────────────────────────────┘
```

## Options (enums; exact keys in `packages/shared`)
- Diet: Vegetarian, Eggetarian, Non-vegetarian, Vegan, Jain, Other.
- Drinking / Smoking: Never, Socially, Regularly, Prefer not to say.
- Workout: Often, Sometimes, Never.
- Languages: multi-select (English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu, Odia, + search).
- Religion: optional list + "Spiritual", "Not religious", "Prefer not to say". Explicit-consent note: "Optional. We never use this to hide people from you unless you choose to."
- Each row has "Show on profile" toggle (default on).

## States
| State | Behaviour |
| --- | --- |
| Empty | Continue disabled until 3 interests: "Pick 3 interests" |
| Loading | Interests list skeleton chips |
| Error | Toast + retry |
| Success | → 11 |

## Accessibility
Chips are checkboxes with "selected" state; counter "4 of 10 selected" announced.

## Analytics
`onboarding_step_completed {step:10, fields_filled_count, interests_count}`.
