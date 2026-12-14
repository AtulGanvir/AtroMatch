# Profile detail

**Route:** `profile/[userId]` (push) · **Phase:** MVP

## Purpose
Full profile of a pick, match or liker. Photos and prompts interleaved (photo-first), Cosmic section with the reveal, and like targets on every photo and prompt.

## Entry / exit
From pick card, Likes, chat header, match celebration. Exit: back; like → like-with-note; pass (picks context only); Why you matched → sheet/push.

## Anatomy (scroll order)
1. Photo 1 (hero, full-width 4:5) with name, age, verified, distance overlay.
2. **Cosmic section card**: Cosmic ring (120) with reveal animation, "Cosmic Match", top 3 reasons, vibe chip + Moon Mood chip, "Why you matched ›".
3. Prompt 1.
4. Photo 2.
5. Basics chips row: height · work · education · languages · diet · drinking · smoking · intent (only fields shown publicly).
6. Prompt 2, Photo 3, Prompt 3, Photos 4–6.
7. Interests chips (shared interests highlighted with brand.primarySubtle + check).
8. Footer: "Hide" · "Report" (text buttons).

```
┌──────────────────────────────┐
│ ←                        ⋯   │  transparent header over photo
│ [        photo 1         ]   │
│ Riya, 27 ✓ · 3 km        ♥   │  heart on photo bottom-right
│ ┌──────────────────────────┐ │
│ │   ◯ 92%   Cosmic Match   │ │  cosmic ring 120 + label
│ │   🧠 Mindsets in sync     │ │
│ │   ♥ Deep emotional bond   │ │
│ │   ✦ Strong physical chem. │ │
│ │ (✦ Magnetic Muse)(☾ Cozy)│ │
│ │   Why you matched  ›      │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ My ideal Sunday          │ │
│ │ Filter coffee, a long    │ │
│ │ walk in Cubbon Park…   ♥ │ │
│ └──────────────────────────┘ │
│ [        photo 2         ♥]  │
│ (5'6")(Designer)(Kannada…)   │
│  …                           │
│     ( ✕ )          ( ♥ )     │  sticky bottom bar (picks context only)
└──────────────────────────────┘
```

## Interactions
- ♥ on any photo/prompt → like-with-note sheet with that item quoted.
- Tap vibe chip → sheet: tag name, blurb, family, "Your vibes together: Creative + Explorer — try a pottery class" (first-date idea teaser).
- ⋯ menu: Share profile (v2), Hide, Report, Block.
- Photo tap → full-screen viewer with pinch-zoom and swipe between photos.

## Motion / haptics
Cosmic reveal (900 ms ring + count-up, reasons stagger) first time per session; medium haptic at completion. Reduce motion: static.

## States
| State | UI |
| --- | --- |
| Loading | Hero photo blurhash placeholder + skeleton blocks |
| Error | "This profile isn't available." (deleted/blocked/paused) + Back |
| Astrology Off (viewer) | Cosmic section replaced by "What you share" (shared interests/intent) and a subtle "Peek at the stars" link |
| Approx chart | ≈ shown only in Why you matched, not here |
| Success | As above |

## Accessibility
Each photo has a heart button labelled "Like Riya's photo 2". Cosmic section is one grouped element with the full score sentence; reveal announced once.

## Analytics
`profile_viewed {source, cosmic_pct}`, `profile_scrolled_depth {pct}`, `pick_liked`, `why_matched_opened {surface:"profile"}`, `vibe_chip_opened`.
