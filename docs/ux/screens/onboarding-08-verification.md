# 08 · Selfie verification

**Route:** `(onboarding)/verification` · **Phase:** MVP

## Purpose
Prove the person is real and matches their photos. Verified badge builds trust (key for women's safety).

## Entry / exit
From 07 → 09. "Do it later" → 09 (user can browse but is hidden from picks and can't like until verified; banner reminds).

## Wireframe — intro
```
┌──────────────────────────────┐
│ ←                 ━━━━━━━━○○ │
│        [ illustration:       │  line art: face outline + check seal
│          face + seal ]       │
│  Show you're really you      │  h1
│  A quick video selfie. Takes │
│  about 20 seconds. Only used │
│  to verify you — never shown.│
│                              │
│  ✓ Get the verified badge    │
│  ✓ Only verified people can  │
│    see and like you          │
│                              │
│  [       Start check      ]  │
│        Do it later           │  tertiary
└──────────────────────────────┘
```
## Wireframe — capture (vendor SDK or our camera UI)
```
┌──────────────────────────────┐
│ ✕                            │
│      ╭───────────────╮       │  oval guide, rest dimmed scrim
│      │   (camera)    │       │
│      ╰───────────────╯       │
│   Move closer · Good light   │  live guidance (caption, large)
└──────────────────────────────┘
```

## Interactions
- Camera permission pre-prompt ("We need your camera for a quick selfie check").
- Liveness flow per vendor (`VerificationProvider`), then server-side face match against main photo.
- Result: pass → badge; fail → retry (2 more); then "We'll review it manually within 24 hours" (Hypothesis SLA).

## Motion / haptics
Oval border animates to success colour + check draw 400 ms; success haptic. Failure: error haptic, no shake.

## States
| State | Behaviour |
| --- | --- |
| Loading | "Checking…" spinner up to 10 s |
| Error — permission denied | Explain + "Open settings" |
| Error — failed liveness | "We couldn't verify that. Try in brighter light, face the camera." Retry |
| Error — face mismatch | "Your selfie doesn't seem to match your photos. Update photos or try again." |
| Success | "You're verified ✓" → Continue |
| Pending manual | "Under review — we'll notify you." Continue |

## Accessibility
Spoken guidance via `AccessibilityInfo.announceForAccessibility` for each instruction; high-contrast oval.

## Analytics
`verification_started`, `verification_completed {result: pass|fail|manual, attempts}`.

## Privacy
Liveness video/frames deleted after decision (retain only decision, timestamps, face-match score) — see `docs/engineering/security-privacy.md`. Biometric processing needs explicit consent text on intro screen.
