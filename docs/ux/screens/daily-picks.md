# Daily picks (Picks tab)

**Route:** `(tabs)/picks` · **Phase:** MVP · Ranking: `docs/matching/ranking.md`

## Purpose
The home of the product: a curated set of **10–15 picks per day**, dropped at 19:00 local, each with a Cosmic Match %, plain-English reasons, and a vibe tag. Slow, intentional, premium — not endless swiping.

## Entry / exit
- Entry: default tab; 19:00 push; deep link `picks`.
- Exit: tap card body/% → profile detail (push); tap % → profile detail scrolled to Cosmic section; like → like-with-note sheet; pass → next card.

## Layout
Vertical **one-card-at-a-time stack** (Hinge-style full profile scroll inside the card is in profile detail; the pick card is the summary). Header shows progress.

```
┌──────────────────────────────┐
│ Today's picks        3 of 12 │  h2 + caption counter
│ ☾ Moon Mood: Adventurous  ›  │  user's own mood chip (tap → moon-mood sheet)
│ ┌──────────────────────────┐ │
│ │                          │ │  photo 4:5, radius card
│ │        [ photo ]         │ │
│ │                          │ │
│ │ ░░░░░░░░░░░░░░░░░░░░░░░░ │ │  bottom scrim
│ │ Riya, 27  ✓  · 3 km      │ │  h2 inverse + verified + caption
│ │ (✦ Magnetic Muse)        │ │  vibe chip (on-photo variant)
│ │              ┌─────────┐ │ │
│ │              │◯ 92%    │ │ │  cosmic badge (tap target 48)
│ │              │Cosmic   │ │ │
│ │              └─────────┘ │ │
│ └──────────────────────────┘ │
│  🧠 Mindsets in sync ·       │  reason line (top 2), icons from tokens
│  ♥ Deep emotional bond       │
│  "My ideal Sunday: filter    │  first prompt teaser (1 line, truncated)
│   coffee and Cubbon Park"    │
│                              │
│     ( ✕ )          ( ♥ )     │  pass 56 / like 56 floating above tab bar
├──────────────────────────────┤
│  ✦Picks   ♥Likes  💬Chats  ◯Me│  tab bar
└──────────────────────────────┘
```
Stand-out row (v2): a horizontally scrolling "Standouts" strip of high-score profiles above the stack.

## Interactions
- **Pass:** ✕ button or swipe left on the card (threshold 35% width or velocity > 800 px/s). No swipe-right-to-like (likes are intentional, on a specific photo/prompt or via ♥ which likes the main photo).
- **Like:** ♥ → like-with-note sheet pre-targeted to the main photo.
- **Tap card** → profile detail with shared element transition of the photo (iOS/Android native-stack compatible; fallback cross-fade).
- **Long-press card** → quick actions sheet: Hide, Report.
- **Rewind** last pass (Plus) via a small ↺ button in the header.
- Picks list fixed per drop; unused picks expire at the next drop. People who liked you are mixed in, marked "Likes you" (free users see them here — core loop not gated).

## Motion / haptics
Card pass/like choreography in `docs/design/motion.md`. Like → light haptic. Counter digit flips. New drop at 19:00 while open: banner "Your new picks are here" + gold shimmer on tab icon; tapping reloads with cards fanning in (staggered 40 ms).

## States
| State | UI |
| --- | --- |
| Loading | Skeleton card (photo block, 2 text lines, badge circle) with shimmer |
| Empty — caught up | Illustration (moon + orbit), "That's everyone for today." "New picks at 7 pm" + live countdown (updates each minute), Moon Mood card, "Try first-date ideas with your matches" link if any matches |
| Empty — new area / thin pool | "You're early in {city}! We'll send picks as people join." + Invite friends; never pad with fake or out-of-filter profiles without telling ("We widened your distance to 25 km — change in Settings") |
| Empty — unverified | Picks visible; like replaced with "Verify to like" |
| Empty — paused account | "Your profile is paused." Unpause button |
| Error | "Couldn't load your picks." Retry; offline banner if offline (cached picks still swipeable, actions queued) |
| Success | Card stack as above |

## Copy
Header "Today's picks"; counter "3 of 12"; caught-up "That's everyone for today."; badge "92% Cosmic Match" (astrology Off: badge hidden, reason line uses preference reasons e.g. "Both vegetarian · Same intent").

## Accessibility
Card header grouped into one label (see `docs/design/accessibility.md`). Custom actions on card: "Like", "Pass", "Open profile", "Why you matched", "Report". Pass/like buttons labelled with the person's name. Countdown announced at most every 15 min.

## Analytics
`pick_viewed {pick_id, position, cosmic_pct, astro_weight}`, `pick_liked {target: photo|prompt, with_note}`, `pick_passed {method: button|swipe}`, `picks_caught_up {count}`, `why_matched_opened {surface:"card"}`.

## Platform notes
iOS: large title collapses on scroll of caught-up screen. Android: predictive back from profile detail shows the card behind.

## Acceptance
- Drop time from `config/app.json → dailyPicksDropLocalTime`; picks count 10–15 (Plus +10).
- 60 fps swipe on reference mid-range Android.
- Never shows blocked/reported users, users outside dealbreakers, or unverified users.
