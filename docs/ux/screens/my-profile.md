# My profile (Profile tab)

**Route:** `(tabs)/profile` · **Phase:** MVP

## Purpose
See yourself as others see you, track completeness, access your vibe, Moon Mood, settings, Plus.

## Wireframe
```
┌──────────────────────────────┐
│ Profile                  ⚙   │  settings icon
│        ┌──────┐              │
│        │avatar│ 96           │
│        └──────┘              │
│      Riya, 27 ✓              │
│  [ Edit profile ] [ Preview ]│  secondary buttons
│                              │
│  Profile strength  ▓▓▓▓▓░ 80%│  completeness bar + "Add a 3rd prompt"
│ ┌──────────────────────────┐ │
│ │ YOUR VIBE                │ │  dark mini-card (night sky)
│ │ ✦ Magnetic Muse          │ │
│ │ Charming, creative…      │ │
│ │ Share ↗                  │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ ☾ Moon Mood today: Cozy  │ │  → moon-mood sheet
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ ✦ {appName} Plus         │ │  upsell card (hidden if Plus)
│ └──────────────────────────┘ │
│  Safety center            ›  │
│  Help                     ›  │
└──────────────────────────────┘
```

## Interactions
Preview → renders own profile exactly as profile-detail (without Cosmic section, shows "Others see your Cosmic Match with them here"). Completeness = weighted checklist (photos 6, prompts 3, verified, interests, basics).

## States
| State | UI |
| --- | --- |
| Loading | Avatar circle + bars skeleton |
| Error | Retry |
| Unverified | Banner "Verify to appear in picks" → 08 |
| Paused | Banner "Your profile is paused" + Unpause |
| Success | As above |

## Analytics
`my_profile_viewed {completeness}`, `profile_preview_opened`, `vibe_share_tapped {surface:"profile"}`.
