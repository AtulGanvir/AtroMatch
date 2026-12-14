# 06 · Vibe reveal

**Route:** `(onboarding)/vibe-reveal` · **Phase:** MVP (signature moment)

## Purpose
The first "wow": reveal the user's nakshatra vibe tag in plain English, make it shareable, and build motivation for the effortful steps (photos, verification).

## Entry / exit
From 05 after chart computed → 07. Share → native share sheet / Instagram Stories.

## Wireframe (final frame)
```
┌──────────────────────────────┐
│                         Skip │  (during animation only)
│   ·    ✦      ·     ·        │  night-sky gradient, ambient stars
│        ·  ✦───✦              │
│     ✦─────╯    ╲   ·         │  user's constellation glyph (large, 200)
│           ·     ✦            │
│                              │
│        YOUR VIBE             │  overline, gold
│     Magnetic Muse            │  displayXL Fraunces, text.inverse
│  Charming, creative, loves   │  bodyLg, text secondary (dark)
│  beauty.                     │
│   ( Creative family )        │  vibe chip
│                              │
│  You'll see vibes on every   │  caption
│  profile. Your birth details │
│  stay private.               │
│                              │
│  [   Share my vibe  ↗     ]  │  secondary (light outline)
│  [        Continue        ]  │  primary
│  How did we get this?        │  tertiary → sheet
└──────────────────────────────┘
```
Always rendered in dark theme (moment screen), regardless of system theme.

## Interactions
- Animation timeline: `docs/design/motion.md` → Vibe reveal. Tap "Skip" jumps to final frame.
- "Share my vibe" → generates a 1080×1920 story image (Skia offscreen) with constellation, tag, blurb, and "Find yours on {appName}" + QR/deep link `vibe/{tagKey}`. No birth data, no name unless user toggles "Add my first name".
- "How did we get this?" sheet: "Your vibe comes from your Moon's position at birth — one of 27 star groups in Vedic astrology." Toggle "Show Vedic terms" reveals "Moon nakshatra: Rohini, pada 2; Moon sign: Taurus" (allowed surface).
- Approximate chart with two possible nakshatras: show the chosen tag plus caption "Born near a star change — you might also relate to Curious Explorer."

## States
| State | Behaviour |
| --- | --- |
| Loading | If chart still computing (async fallback) → ambient sky with "Reading the stars…" up to 10 s, then error |
| Error | "Your vibe is taking a while. We'll show it on your profile soon." Continue allowed |
| Success | Final frame as above |
| Share failure | Toast "Couldn't open sharing" |

## Motion / haptics
Constellation draw, soft haptic at completion, light haptic on tag appearance. Reduce motion: static final frame with 250 ms fade.

## Accessibility
On completion announce: "Your vibe: Magnetic Muse. Charming, creative, loves beauty." Skip button labelled "Skip animation".

## Analytics
`vibe_revealed {tag_key, approx}`, `share_card_shared {surface:"onboarding", target}`, `vedic_terms_toggled {surface:"vibe_reveal", on}`.

## Acceptance
All 27 tag glyphs and blurbs from `docs/matching/vibe-tags.md`; share image renders < 1 s on mid-range Android.
