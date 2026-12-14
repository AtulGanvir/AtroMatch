# 12 · First picks

**Route:** `(onboarding)/first-picks` → `(tabs)/picks` · **Phase:** MVP

## Purpose
Deliver value immediately (no waiting for 19:00 on day 1), teach the core gestures, and ask for notifications at the right moment.

## Entry / exit
From 11. Exit to `(tabs)/picks` (replace stack — no back to onboarding).

## Wireframe — transition + coach
```
┌──────────────────────────────┐
│   ✦ Finding your first picks │  orbit loader (≤ 3 s)
│   ·   ·  ✦   ·               │
└──────────────────────────────┘
          ↓
┌──────────────────────────────┐
│  Today's picks       7 of 12 │  (real Picks screen)
│ ┌──────────────────────────┐ │
│ │ [photo 4:5]              │ │
│ │ Riya, 27 ✓      92% ◯    │ │
│ │ (Magnetic Muse)          │ │
│ │ Mindsets in sync · Deep  │ │
│ │ emotional bond           │ │
│ └──────────────────────────┘ │
│  ╭───────────────────────╮   │  coach mark 1 (tooltip)
│  │ Tap the % to see why   │   │
│  │ you two click. Got it  │   │
│  ╰───────────────────────╯   │
└──────────────────────────────┘
```
Coach marks (max 3, once each): 1) "Tap the % to see why you two click" 2) "Like a photo or answer — add a note to stand out" 3) "Not feeling it? Tap ✕ or swipe left".

## Notification pre-prompt
Shown after the first like (sheet): "Want to know when it's mutual?" [Turn on notifications] [Not now] → OS prompt only if accepted.

## States
| State | Behaviour |
| --- | --- |
| Loading | Orbit loader "Finding your first picks" (≤ 3 s target; if longer: "Almost there…") |
| Empty — small pool | "You're early! We're just starting in your area. We'll send picks as people join." + Share invite + Moon Mood. Never fabricate profiles |
| Error | "Couldn't load picks." Retry |
| Unverified | Picks visible but like buttons show "Verify to like" sheet → 08 |
| Success | Picks tab with coach marks |

## Analytics
`first_picks_shown {count, ms}`, `coach_mark_dismissed {id}`, `notification_permission {result, surface:"first_like"}`, `onboarding_completed {total_ms}`.
