# Match celebration

**Route:** `match/[matchId]` (full-screen modal, fade) · **Phase:** MVP (signature moment)

## Purpose
Make a mutual like feel magical and immediately move people to chat.

## Entry / exit
Triggered when a like completes a match (in-app) or tapping a match push. Exit: "Say hi" → chat; "Keep browsing" → back; Share (Star Duo) → star-duo-story.

## Wireframe (final frame; always dark theme)
```
┌──────────────────────────────┐
│                         ✕    │
│    ·   ✦      ·    ✦   ·     │  night sky + drifting particles
│     ✦──✦           ✦──✦      │  two constellation glyphs
│       ╲   ✧────────✧  ╱      │  gold line connecting
│     ┌─────┐       ┌─────┐    │
│     │ you │◖◗     │Riya │    │  overlapping circular photos 120
│     └─────┘       └─────┘    │
│        It's a match          │  display Fraunces
│   You two are a 92% Cosmic   │  bodyLg
│   Match · Mindsets in sync   │  top reason
│ (Magnetic Muse)(Curious Explorer) │
│  [         Say hi         ]  │  primary
│  [  Share your Star Duo ↗ ]  │  secondary (only if both allow sharing)
│        Keep browsing         │  tertiary
└──────────────────────────────┘
```

## Rules
- Timeline: `docs/design/motion.md → Match celebration` (~1.6 s). Tap after 600 ms skips to final frame.
- Astrology Off (for viewer): no %, shows vibe tags only + preference reason ("You both love trekking").
- If the match arrives while user is mid-chat elsewhere → in-app banner instead of full screen; full screen shown next time they open Picks/Chats (once).
- Notes: if the other person liked with a note, show it as a quote bubble under the title: "Riya: 'Okay, which Cubbon Park bench is best?'".

## States
| State | UI |
| --- | --- |
| Loading | If match data not ready, show sky + photos placeholders ≤ 1 s |
| Error | Fall back to simple "It's a match" sheet with Say hi |
| Success | As above |

## Motion / haptics
Success haptic at 1000 ms. Reduce motion: static final frame, fade 250 ms; haptic still (unless disabled). "Reduce celebration effects" setting removes particles.

## Accessibility
Announce "It's a match with Riya. 92 percent Cosmic Match." Focus moves to "Say hi".

## Analytics
`match_created {cosmic_pct, initiator_with_note, source}`, `match_celebration_cta {cta: say_hi|share|browse}`.
