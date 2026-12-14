# Accessibility

Target: **WCAG 2.2 Level AA** on both platforms ([W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)), plus Apple and Android accessibility guidelines. Accessibility is part of the Definition of Done for every screen.

## Visual
- Contrast: text ≥ 4.5:1 (large ≥ 3:1); UI components and graphics ≥ 3:1. All token pairs in `design-system.md §2` are pre-checked; new pairs must be checked and recorded.
- Never colour alone: errors have icon + text; koota bars show numbers; cancelled koota has a text tag; vibe families are named, not only coloured.
- Dark mode and light mode both AA.
- Focus indicator: 2 px `border.focus` ring with 2 px offset for keyboard / switch control users.

## Text scaling
- Support iOS Dynamic Type (all sizes incl. accessibility sizes) and Android font scale up to 200%.
- Body styles scale fully; display styles cap at 1.5× and wrap. Layouts reflow to a single column; pick card overlays move below the photo when the scale > 1.3 so text never sits on a photo at large sizes.
- No fixed-height text containers; test at 200% on the smallest supported device (iPhone SE 3rd gen width 375 pt, Android 360 dp).

## Screen readers (VoiceOver, TalkBack)
- Every interactive element has `accessibilityRole`, `accessibilityLabel`, and `accessibilityHint` where the action isn't obvious.
- Grouping: a pick card's header is one element read as a sentence.
- Custom actions instead of gesture-only: pass, like, open Why you matched, report — available via `accessibilityActions` (VoiceOver rotor / TalkBack actions menu). **Swipe is never the only way.**
- Live regions: score reveal announces once at the end, not per count-up frame.

Label examples:
| Element | Label |
| --- | --- |
| Pick card header | "Riya, 27, 3 kilometres away, verified. 92 percent Cosmic Match. Reasons: Mindset in sync, Physical chemistry. Vibe: Magnetic Muse." |
| Cosmic badge | "92 percent Cosmic Match. Double-tap to see why you matched." |
| Like on photo | Label "Like Riya's photo", hint "Opens option to add a note" |
| Like on prompt | "Like Riya's answer to 'My ideal Sunday'" |
| Pass button | "Pass on Riya" |
| Koota row | "Temperament, 6 out of 6." / with Vedic terms on: "Gana, Temperament, 6 out of 6." |
| Cancelled koota | "Emotional bond, 0 out of 7, balanced out by Mindset." |
| Vibe chip | "Vibe: Magnetic Muse. Double-tap to learn more." |
| Astrology weight control | "Astrology weight, Balanced, 3 of 4" (adjustable role, swipe up/down to change) |
| Verified badge | "Photo verified" |
| Daily drop countdown | "Next picks in 2 hours 14 minutes" (updates announced at most every 15 min) |

## Motion and haptics
- Honour Reduce Motion (iOS) / Remove animations (Android): fallbacks in `motion.md`.
- No flashing > 3 times per second. Particle effects have no strobing.
- In-app Settings → Accessibility: "Reduce celebration effects", "Haptics" on/off.

## Input
- Touch targets ≥ 48×48 (we use 48 on both platforms; Apple minimum is 44 pt).
- Target spacing ≥ 8.
- Forms: visible labels (not placeholder-only), inline errors, OTP autofill, `textContentType`/`autoComplete` set (tel, one-time-code, name, birthdate where available).
- Timeouts: OTP resend timer is visible; no hard session timeouts during onboarding.
- WCAG 2.2 new criteria: Dragging Movements (2.5.7) — sliders also accept tap/arrow; Target Size (2.5.8); Accessible Authentication (3.3.8) — OTP autofill and paste allowed; Redundant Entry (3.3.7) — never re-ask birth data; Consistent Help (3.2.6) — Help in the same place in Settings.

## Content
- Plain language, reading age ≈ 12; no astrology jargon on primary surfaces (also good for cognitive accessibility).
- Images: user photos get alt text "Photo 2 of 6 of Riya" plus optional user-written description (v2).
- Language attribute set per locale for correct pronunciation (en-IN default).

## Testing
- Automated: `eslint-plugin-react-native-a11y`; unit tests assert labels on core components; Maestro flows run with large font scale on CI (one device each).
- Manual each milestone: VoiceOver (iOS) and TalkBack (Android) full onboarding → pick → like → match → chat; 200% font; dark mode; reduce motion. Record results in the PR.
