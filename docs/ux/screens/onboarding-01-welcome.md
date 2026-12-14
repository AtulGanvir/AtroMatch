# 01 · Welcome

**Route:** `(onboarding)/welcome` · **Phase:** MVP

## Purpose
Explain the promise in one breath and get consent to start: "Dating with a little cosmic chemistry."

## Entry / exit
- Entry: no session.
- Exit: "Get started" → 02 phone. "I already have an account" → 02 phone (login mode). Links → Terms / Privacy (in-app browser).

## Wireframe
```
┌──────────────────────────────┐
│                              │
│   ┌──────────────────────┐   │  hero: 3 stacked photo cards (illustrative, licensed)
│   │  [photo]   92% ◯     │   │  with a Cosmic badge + vibe chip, slowly parallax
│   │  Riya, 27 · Magnetic │   │
│   └──────────────────────┘   │
│                              │
│  Dating, with a little       │  display (Fraunces 36)
│  cosmic chemistry.           │
│  Real people. Real photos.   │  bodyLg text.secondary
│  A match score that explains │
│  itself.                     │
│                              │
│  [      Get started       ]  │  primary button
│   I already have an account  │  tertiary
│                              │
│  By continuing you agree to  │  caption, links underlined
│  our Terms and Privacy Policy│
│  and confirm you're 18+.     │
└──────────────────────────────┘
```

## Components
Hero carousel (3 cards, auto-advance 4 s, pause on touch), Button primary, Button tertiary, legal caption with links.

## Interactions
- Swipe hero cards horizontally (optional).
- Tapping Terms/Privacy opens `expo-web-browser`.

## Motion / haptics
Hero cards parallax 8 px on device tilt (disabled with reduce motion); title fades up 250 ms on mount; button press scale 0.97.

## States
| State | Behaviour |
| --- | --- |
| Loading | n/a (static assets bundled) |
| Error | Legal links fail → toast "Couldn't open the page" |
| Success | Navigate to 02 |
| Empty | n/a |

## Copy
Title "Dating, with a little cosmic chemistry." Sub "Real people. Real photos. A match score that explains itself." CTA "Get started".

## Accessibility
Hero carousel is decorative (`accessibilityElementsHidden` except a single summary label "Example profiles showing match percentages"). Auto-advance stops when a screen reader is on.

## Analytics
`onboarding_step_viewed {step:1}`, `onboarding_step_completed {step:1}`, `login_mode_selected`.

## Platform notes
Status bar light content on dark hero in dark mode; edge-to-edge on Android.

## Acceptance
Consent timestamp + policy versions stored at account creation (`consents` table).
