# Settings → Astrology

**Route:** `settings/astrology` · **Phase:** MVP · Vedic terms **allowed** on this screen.

## Purpose
Let each user tune how much astrology matters, see their own chart summary, and control sensitive astro data (manglik).

## Wireframe
```
┌──────────────────────────────┐
│ ← Astrology                  │
│ HOW MUCH SHOULD STARS COUNT? │
│ [ Off | Light |●Balanced| Stars-first ] │
│ Cosmic Match is one of       │
│ several things we weigh.     │
│ Only show 65%+ when possible [○]  (Stars-first only; soft gate)
│                              │
│ YOUR CHART                   │
│  Vibe        Magnetic Muse   │
│  Moon nakshatra  Rohini, pada 2 │
│  Moon sign       Taurus (Vrishabha) │
│  Birth time      Exact / Approx  │
│  Edit birth details (1 change left) › │
│                              │
│ SENSITIVE                    │
│  Share manglik status with   │
│  matches                [○]  │  default OFF
│  Shown only to matches who   │
│  also share theirs.          │
│  Your status: Not manglik    │  visible only to self; "estimated" if no time
│                              │
│ ADVANCED (v2)                │
│  South Indian porutham       │  later phase
│  Gana table: North / South   │  config only, not user-facing in MVP
│                              │
│  How this works ›            │
└──────────────────────────────┘
```

## Rules
- Weight changes take effect at the next daily drop (copy: "Applies from your next picks at 7 pm"), not mid-stack.
- Off: hides every % for this user (cards, chat header, celebration, notifications); reasons switch to preference reasons. The setting is personal: the other person in a pair still sees the pair's % if their own astrology is on (Hypothesis — revisit if Off users object). State this in the privacy copy on this screen: "Others may still see a Cosmic Match with you."
- Manglik sharing requires both opt-ins; status never appears on cards or in ranking unless the user enables "Consider manglik compatibility" (v2, Stars-first only).

## States
Loading skeleton; error with retry; chart missing → "Calculating…".

## Accessibility
Segmented control adjustable; Vedic terms pronounced via en-IN TTS — supply `accessibilityLabel` with spaced syllables if needed (test).

## Analytics
`astro_weight_set {value, surface:"settings"}`, `manglik_share_toggled {on}`, `soft_gate_toggled {on}`.
