# Why you matched

**Route:** `why/[userId]` (sheet, medium → large; push on small screens) · **Phase:** MVP (free, never paywalled)

## Purpose
Explain the score transparently in plain English, with an optional toggle that reveals the Vedic (Ashtakoota) terms for believers. Spec of numbers: `docs/matching/cosmic-match-score.md`.

## Entry / exit
From cosmic badge on card, profile Cosmic section, chat header % chip, match celebration. Exit: close/swipe down.

## Wireframe
```
┌──────────────────────────────┐
│            ───               │  grabber
│  Why you two click           │  h1 Fraunces
│        ◯ 92%                 │  ring 160 (static if already revealed)
│     Cosmic Match             │
│  (✦ Magnetic Muse) + (✦ Curious Explorer) │  both vibe chips
│                              │
│  Show Vedic terms    [  ○ ]  │  toggle
│ ─────────────────────────────│
│ 🧠 Mindsets in sync   ▓▓▓▓▓ 5/5   │  koota rows (sorted by template order)
│ ♥ Emotional bond     ▓▓▓▓▓▓▓ 7/7  │
│ ∞ Long-term harmony  ▓▓▓▓▓▓▓▓ 8/8 │
│ 〰 Temperament        ▓▓▓▓▓░ 5/6   │
│ 🔥 Physical chemistry ▓▓░░ 2/4    │
│ ✦ Good for each other ▓▓▓ 3/3     │
│ 🧲 Mutual pull        ▓░ 1/2      │
│ ◇ Shared values      ░ 0/1      │
│ ─────────────────────────────│
│ 31 of 36 points              │  caption (raw; "adjusted 33" if different)
│ 💡 Tip: Different temperaments│  watch-out line (only after match)
│    — patience goes a long way│
│                              │
│ How this works ›             │  help article (Vedic terms allowed)
└──────────────────────────────┘
```
With **Show Vedic terms on**: row labels become "Graha Maitri · Mindset", "Bhakoot · Emotional bond", "Nadi · Long-term harmony", "Gana · Temperament", "Yoni · Physical chemistry", "Tara · Good for each other", "Vashya · Mutual pull", "Varna · Shared values"; a footer appears: "Ashtakoota: 31/36". When a cancellation applies (different example), it reads e.g. "Ashtakoota: 20/36 (adjusted 35/36 — Bhakoot balanced out by Graha Maitri; Nadi balanced out by different signs)" — see golden case Chitra p2 × Chitra p3. If both users opted in to manglik sharing: "Manglik: both none" or "one partial" etc. (neutral wording, no fear words).

## Rules
- Bars: fill = score/max with brand.primary; cancelled dosha rows show full bar in brand.primarySubtle with tag "balanced out".
- Order: fixed (Mindset, Emotional bond, Long-term harmony, Temperament, Physical chemistry, Good for each other, Mutual pull, Shared values) — heaviest kootas near top except Mindset first to lead with positivity. (Hypothesis: test sorted-by-score.)
- Watch-out line: only for mutual matches, max one, from `cosmic-match-score.md#watch-out`.
- Approx charts: "≈ 92%" and note "Based on an approximate birth time."
- Astrology Off viewer: reachable only via "Peek at the stars"; shows the same content.

## States
| State | UI |
| --- | --- |
| Loading | Ring skeleton + 8 row skeletons |
| Error | "Couldn't load the details." Retry |
| Missing chart (other user still computing) | "Their vibe is still being calculated — check back soon." |
| Success | As above |

## Motion / haptics
Bars grow staggered 50 ms; toggle cross-fades labels without layout shift; selection haptic on toggle.

## Accessibility
Each row: "Mindset, 5 out of 5". Toggle: "Show Vedic terms, off". Footer read in full.

## Analytics
`why_matched_opened {surface, cosmic_pct}`, `vedic_terms_toggled {on, surface:"why"}`, `how_it_works_opened`.
