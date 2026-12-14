# 11 · Preferences and astrology weight

**Route:** `(onboarding)/preferences` · **Phase:** MVP

## Purpose
Set who to show (age, distance, dealbreakers) and how much astrology counts — the key personalisation that keeps skeptics and believers both happy.

## Entry / exit
From 10 → 12. Same controls live in Settings (`settings.md`, `settings-astrology.md`).

## Wireframe
```
┌──────────────────────────────┐
│ ←                 ━━━━━━━━━━━│
│  Who should we show you?     │  h1
│                              │
│  Age              24 – 32    │
│  ●━━━━━━━━━━━━●              │  dual slider (18–80)
│  Distance        Up to 15 km │
│  ━━━━━━━●────────            │  slider (2–100 km)
│                              │
│  How do you feel about       │  h3
│  astrology?                  │
│  ○ Not for me                │  → Off
│  ○ Fun, not serious          │  → Light
│  ◉ I'm curious               │  → Balanced (default)
│  ○ I take it seriously       │  → Stars-first
│                              │
│  Astrology weight            │  caption
│  [ Off | Light |●Balanced| Stars-first ]  segmented, preset from answer
│  "Cosmic Match is one of     │  dynamic helper text
│   several things we weigh."  │
│                              │
│  Dealbreakers (optional)  ›  │  sheet: intent, smoking, kids (v2), diet, languages
│                              │
│  [    Show my first picks ]  │
└──────────────────────────────┘
```

## Helper text per weight (copy)
| Weight | Text | Ranking effect |
| --- | --- | --- |
| Off | "We'll hide Cosmic Match and match on everything else." | wA = 0 |
| Light | "Stars are a small tie-breaker." | wA = 0.15 |
| Balanced | "Cosmic Match is one of several things we weigh." | wA = 0.30 |
| Stars-first | "We'll lead with your strongest cosmic matches." + toggle "Only show 65%+ when possible" | wA = 0.50, soft gate |
Source of weights: `docs/matching/ranking.md`.

## Interactions
- Answering the attitude question presets the segmented control; user may override.
- Dealbreakers are hard filters; show a live estimate "About 1,200 people near you" only if pool size is accurate (else omit — never invent numbers).

## Motion / haptics
Segmented thumb slides (snappy spring) + selection haptic; helper text cross-fades 150 ms.

## States
| State | Behaviour |
| --- | --- |
| Loading | Save spinner |
| Error | Toast + retry |
| Warning — tiny pool | "Your filters are narrow — you may see fewer picks." (based on real count) |
| Success | → 12 |

## Accessibility
Sliders adjustable via swipe up/down with value announcements ("Age range 24 to 32"); segmented control announces "Astrology weight, Balanced, 3 of 4".

## Analytics
`astro_attitude_selected {answer}`, `astro_weight_set {value, surface:"onboarding"}`, `onboarding_step_completed {step:11}`.
