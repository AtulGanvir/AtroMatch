# Moon Mood — MVP extra

**Route:** `moon-mood` (sheet) + chips on profile/picks/chat · **Phase:** MVP

## Purpose
A light daily status derived from today's Moon transit relative to the user's birth nakshatra (Tara cycle), shown as a friendly mood chip and used as an icebreaker seed. Mapping: `docs/matching/vibe-tags.md` (r = 1..9 → Reflective, Generous, Low-key, Cozy, Focused, Ambitious, Recharging, Social, Adventurous).

## Wireframe (sheet)
```
┌──────────────────────────────┐
│            ───               │
│   ☾  (moon phase illustration)│
│   Today's Moon Mood          │  overline
│   Adventurous                │  display Fraunces
│   "Up for adventure"         │
│   The Moon's in a lively spot│  body: 1–2 lines, positive, non-predictive
│   for you today. Good day to │
│   try something new.         │
│                              │
│   Not feeling it? Pick yours:│
│   (Reflective)(Cozy)(Social)…│  manual override chips (all 9)
│                              │
│   Show on my profile    [●]  │
│   Changes at midnight.       │
└──────────────────────────────┘
```

## Rules
- Computed server-side daily per user at 00:00 local (Moon nakshatra at local noon vs birth nakshatra; Tara count). Manual override lasts until midnight.
- Never negative, predictive, or "bad day" language; "Low-key" and "Recharging" phrased warmly.
- Hidden on others' views if "Show on my profile" is off.

## States
Loading (chip skeleton), unavailable (chip hidden), success.

## Analytics
`moon_mood_viewed`, `moon_mood_overridden {to}`, `moon_mood_visibility_toggled`.
