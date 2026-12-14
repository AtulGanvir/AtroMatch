# apps/mobile — Expo app (Android + iOS)

Read the root `AGENTS.md` first. This file adds rules for the mobile app only.

## What lives here
The single React Native codebase for Android and iOS, built with **Expo (latest stable SDK) + TypeScript strict + Expo Router**. No app code exists yet — scaffold it in milestone M0.

## Scaffold (M0)
- `npx create-expo-app@latest` (TypeScript template) inside this folder; Expo Router; dev client (`expo-dev-client`) because we use native modules (Skia, Reanimated, haptics, notifications).
- Install: react-native-reanimated, react-native-gesture-handler, @shopify/react-native-skia, expo-haptics, expo-image, expo-notifications, expo-secure-store, expo-image-picker, expo-web-browser, expo-splash-screen, expo-font, @react-native-community/datetimepicker, @gorhom/bottom-sheet, @shopify/flash-list, react-native-keyboard-controller, react-native-safe-area-context, phosphor-react-native, @tanstack/react-query, zustand, react-hook-form, zod, i18next + react-i18next, posthog-react-native, @sentry/react-native, socket.io-client.
- Fonts: Fraunces and Inter (SIL OFL) bundled via expo-font.
- `app.config.ts` reads name, bundle id, application id and scheme from `../../config/app.json` — **never hard-code the app name**.

## Folder layout (target)
```
apps/mobile/
  app/                 # Expo Router routes — exact tree in docs/ux/navigation.md
  src/
    components/        # design-system components (Button, VibeChip, CosmicRing, PickCard…)
    features/          # onboarding, picks, profile, why, chat, likes, settings, safety, extras
    theme/             # token consumption (from packages/shared/tokens), useTheme, typography
    motion/            # shared Reanimated presets, Skia effects (particles, constellation)
    haptics/           # haptics map (docs/design/design-system.md §8), respects user setting
    api/               # typed client from packages/shared + TanStack Query hooks
    realtime/          # socket client
    i18n/              # i18next setup, loads packages/shared/copy
    a11y/              # helpers: labels, reduce-motion hook, announce
    storage/           # SecureStore wrappers
  e2e/                 # Maestro flows (docs/engineering/testing.md)
```

## Rules
1. **Specs are law:** each screen implements `docs/ux/screens/<screen>.md` including **all four states** (loading, empty, error, success) and its copy, accessibility labels and analytics events.
2. **Tokens only:** colours, spacing, radii, type, motion come from `packages/shared/tokens` (compiled from `docs/design/tokens.json`). No literal hex, px, or ms in components (lint rule).
3. **Both themes and both platforms:** verify light + dark, iOS + Android, font scale 1.0 and 2.0 before marking a screen done. Platform differences per `docs/design/platform-guidelines.md`.
4. **Motion on the UI thread:** Reanimated worklets, Skia for particles/rings; honour reduce motion (`useReducedMotion`) with the fallbacks in `docs/design/motion.md`.
5. **Copy:** every user-facing string through i18next keys in `packages/shared/copy`; no JSX string literals; banned jargon only in allow-listed namespaces (copy lint).
6. **Gestures are never the only path:** every swipe has a button and an accessibility action.
7. **No PII in logs/analytics;** tokens in SecureStore only.
8. **Performance:** FlashList for lists, expo-image with blurhash placeholders, memoised cards; 60 fps swipe on a mid-range Android.
9. **Offline-tolerant:** TanStack Query persistence for picks/matches; queued likes/messages.
10. **Builds:** EAS Build profiles `development`, `preview`, `production`; EAS Submit; EAS Update channels per profile. OTA updates only for JS/asset changes allowed by store policies.

## Done means
Screen matches its spec and wireframe, passes component tests in all states, a11y labels checked with VoiceOver and TalkBack, Maestro flow updated, screenshots (light/dark, iOS/Android) attached to the PR.
