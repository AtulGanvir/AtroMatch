# 00 · Splash

**Route:** native splash → `app/index.tsx` redirect · **Phase:** MVP

## Purpose
Brand first impression while fonts, tokens, session and remote config load. Must feel instant.

## Entry / exit
- Entry: cold start.
- Exit: no session → `(onboarding)/welcome`; onboarding incomplete → resume step; complete → `(tabs)/picks`. Pending deep link replayed afterwards.

## Wireframe
```
┌──────────────────────────┐
│                          │
│                          │
│            ✦             │  logo mark (gold single-line constellation)
│                          │
│        {appName}         │  Fraunces 28, light text (iOS; Android 12+ icon only)
│                          │
└──────────────────────────┘
 background: midnight #0D0A1C in both themes
```

## Behaviour
- expo-splash-screen, hidden when the root layout is ready.
- If our own loading exceeds 600 ms after the native splash, show the mark with a 1.2 s breathing opacity loop (0.7↔1).
- Preload: fonts, tokens, secure-store session, feature flags, today's Moon Mood if logged in.

## States
| State | Behaviour |
| --- | --- |
| Loading | Mark, breathing after 600 ms |
| Error (config/network) | Continue with cached config; never block here |
| Success | Fade out 250 ms into next route |
| Forced update | If `minSupportedVersion` > current → full screen "Update to keep matching" + store link |

## Motion / haptics
Cross-fade only; reduce motion → no breathing loop. No haptics.

## Accessibility
Not announced; first screen's title gets focus.

## Analytics
`app_opened {cold, ms_to_interactive}`.

## Platform notes
Android 12+ SplashScreen API (adaptive icon only). iOS launch screen via Expo config.

## Acceptance
Cold start to interactive ≤ 2.5 s on a reference mid-range Android (Hypothesis target).
