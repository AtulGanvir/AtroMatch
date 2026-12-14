# Motion

Implementation: `react-native-reanimated` (v3+) worklets on the UI thread, `react-native-gesture-handler` for gestures, `@shopify/react-native-skia` for particles, rings and constellation drawing. Values come from `tokens.json → motion`.

## Principles
1. **Meaningful:** motion explains where things came from and went. No decorative loops on working screens.
2. **Fast by default:** most UI transitions ≤ 250 ms. Only the three "moments" (Cosmic reveal, Vibe reveal, Match celebration) are long.
3. **Interruptible:** every gesture-driven animation can be grabbed mid-flight; never block input during non-moment animations.
4. **60/120 fps:** animate only transform and opacity; no layout animation on lists > 20 items.
5. **Respect Reduce Motion** (`AccessibilityInfo.isReduceMotionEnabled` / Reanimated `useReducedMotion`): see fallbacks below.

## Durations and easing
| Token | ms | Typical use |
| --- | --- | --- |
| instant | 100 | press feedback, toggle thumb |
| fast | 150 | chip select, icon swap, fade small |
| base | 250 | screen element enter/exit, sheet content |
| moderate | 350 | page/stack transition (custom), card dismiss |
| slow | 500 | onboarding step hero |
| reveal | 900 | Cosmic ring fill + count-up |
| celebration | 1600 | Match celebration full sequence |

| Easing | Cubic-bezier | Use |
| --- | --- | --- |
| standard | (0.2, 0, 0, 1) | most transitions |
| emphasized | (0.05, 0.7, 0.1, 1) | hero entrances, ring fill |
| decelerate | (0, 0, 0, 1) | elements entering |
| accelerate | (0.3, 0, 0.8, 0.15) | elements leaving |

Springs: `gentle` (d20 s180) sheets and cards settling; `snappy` (d18 s320) buttons, chips; `bouncy` (d12 s220) heart pop; `card` (d22 s260) swipe release.

## Choreographies

### Pick card — pass
- Gesture: horizontal pan on the card's top photo. Rotation = translateX / width × 8°. Pass hint (X icon) fades in from 0 to 1 between 10% and 35% width.
- Release: if |dx| > 35% width or velocity > 800 px/s → fly out with `accelerate` 250 ms to −120% width; else spring `card` back to 0.
- Next card: scale 0.96 → 1, opacity 0.6 → 1, `decelerate` 250 ms, starts at 50% of fly-out.
- Button pass: same fly-out without the drag.
- Reduce motion: cross-fade 150 ms.

### Like (on a photo or prompt)
1. 0 ms: heart scale 1 → 1.25 (bouncy), fill colour like.default; light haptic.
2. 0–300 ms: 6 rose particles burst radially 24 px, fade out (Skia).
3. If "Send like" directly: 200 ms later the card slides up 100% with `accelerate` 300 ms; next card rises.
4. If "Add a note": bottom sheet opens (`gentle` spring) with the liked item quoted.
- Reduce motion: heart fills without scale; card cross-fades.

### Cosmic Match reveal (profile detail / Why you matched)
- Trigger: first time a profile is opened in a session (subsequent opens show final state).
- 0–900 ms: ring stroke 0 → value (emphasized); number counts up in sync (tabular nums, rounded integer each frame).
- 600 ms: subtle gold glint travels along the ring tip (Skia, 300 ms).
- 900 ms: medium haptic; label "Cosmic Match" fades in (fast).
- 900–1140 ms: reason rows fade-up 8 px, staggered 80 ms.
- Reduce motion: final ring and number shown immediately; reasons fade 150 ms.

### Why you matched — koota bars
- Bars grow from 0 width, staggered 50 ms, base duration, standard easing. "Show Vedic terms" toggle cross-fades labels (fast) — no layout jump (both labels measured, max width reserved).

### Match celebration (full screen, ~1.6 s)
| t (ms) | Event |
| --- | --- |
| 0 | Background fades to night-sky gradient (base) |
| 100–600 | Both photos (circles 120) slide in from left/right edges with `emphasized`, overlapping by 24 |
| 500–1000 | Each person's vibe glyph draws above their photo (path trim 0→1) |
| 900–1300 | Gold constellation line connects the two glyphs; 30–40 star particles drift upward and fade (Skia) |
| 1000 | Success haptic |
| 1100–1400 | Title "It's a match" (Fraunces display) scales 0.9 → 1 + fades in; Cosmic % pill below |
| 1400–1600 | CTAs "Say hi" (primary) and "Keep browsing" (ghost) fade up |
- Tap anywhere after 600 ms skips to final state. Reduce motion: static composed final frame, fade 250 ms, haptic still fires (unless haptics disabled).

### Vibe reveal (onboarding 06)
| t (ms) | Event |
| --- | --- |
| 0–800 | Night-sky gradient; 40 ambient stars twinkle in (random opacity 0.2–0.8) |
| 800–2000 | User's constellation draws star by star (dots pop at 120 ms intervals, lines trim between them) |
| 2000 | Soft haptic |
| 2000–2600 | Tag name types in letter-by-letter (Fraunces display, 30 ms per letter) |
| 2600–2900 | Blurb fades up; CTAs appear |
- Total under 3 s; "Skip" (top-right) always visible. Reduce motion: final frame, fade 250 ms.

### Screen transitions
- Stack push: platform native (iOS slide, Android predictive-back-compatible fade-through/slide). Don't override except for the celebration (modal, fade).
- Bottom sheets: native (`@gorhom/bottom-sheet` with `gentle` spring) — detents medium (≈50%) and large.
- Tab switch: no animation of content; icon fills with fast cross-fade + selection haptic.

### Loading
- Skeleton shimmer: linear gradient sweep 1200 ms loop, 0.6 opacity; reduce motion → static placeholders.
- Pull-to-refresh: 5 dots connect as pull distance increases; spinner replaced by a rotating constellation while loading.
- Daily drop countdown: number flips digit-by-digit (fast) once per minute; never per second.

### Micro feedback
- Button press: scale 0.97, instant; release spring `snappy`.
- Chip select: background colour cross-fade fast + check icon scale-in.
- Toggle: native.
- Error shake on invalid OTP: translateX ±6 px, 3 cycles, 300 ms total; error haptic. Reduce motion: no shake, red border + text only.

## Performance budget
- Cold start to first meaningful paint ≤ 2.5 s on a mid-range Android (e.g. Snapdragon 6-series class) — hypothesis target, measure in M8.
- No dropped frames during card swipe on that device (measured with Perf Monitor/Flashlight).
- Particle counts capped at 40; Skia canvases unmounted after moments complete.
