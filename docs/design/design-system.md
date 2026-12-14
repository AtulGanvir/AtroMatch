# Design system

Source of truth for values: `tokens.json`. This document explains intent, usage and components. Motion details: `motion.md`. Accessibility: `accessibility.md`. Platform differences: `platform-guidelines.md`.

## 1. Brand mood — "Midnight & Marigold"
- **Premium, warm, celestial — never kitsch.** Think a beautifully printed star map, a late-evening rooftop in Bengaluru, warm brass and ink. Not neon purple galaxies, crystal balls, tarot cards or zodiac clip-art.
- **People first.** Photography carries the emotion; the UI is calm, spacious and confident around it.
- **Quiet magic.** Astrology appears as fine gold lines, constellations and a softly glowing ring — small, deliberate moments, not wallpaper.
- **No religious imagery.** No deities, temples or religious symbols anywhere (sensitivity and inclusivity).
- Keywords: *intimate, assured, luminous, kind, unhurried.*

Mood references for designers (describe, don't copy): letterpress star charts; Indian textile block-print rhythm used as subtle line patterns; editorial magazine layouts; modern serif headlines with a clean grotesk UI.

## 2. Colour
Full palette in `tokens.json` (`color.light`, `color.dark`). Both themes are first-class; follow the system setting by default, with an in-app override.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Canvas | `#FBF7F2` warm ivory | `#0D0A1C` midnight | App background |
| Surface / elevated | `#FFFFFF` | `#171330` / `#221C40` | Cards, sheets |
| Text primary / secondary / tertiary | `#1B1630` / `#5A546E` / `#6B6580` | `#F4F1FF` / `#B9B3D3` / `#8C86A6` | Body hierarchy |
| Brand primary (Nebula Indigo) | `#5B3FD6` | `#A79BFF` | Primary buttons, links, focus, selected states |
| Accent (Marigold) | `#F2B54A` (fill) / `#8A5A00` (text) | `#F2B54A` | Cosmic details, Standouts, premium |
| Like (Rose) | `#C2334F` | `#FF7A93` | Like button, match moments |
| Status | success `#1F7A4D`, danger `#B42318` | `#4ADE9A`, `#FF8A80` | Feedback |
| Cosmic gradient | Indigo → Rose → Marigold | lighter variants | Cosmic ring, match celebration, vibe reveal only |
| Vibe families | Spark `#E8603C`, Calm `#2E8A7A`, Deep `#5B3FD6`, Creative `#C2334F`, Explorer `#B7791F` | lighter variants | Glyphs and chip tints only — **never as text colour** |

Verified contrast (WCAG 2.x ratios, computed): light text primary on canvas 16.4:1; secondary 6.7:1; tertiary 5.2:1; white on primary 6.7:1; white on like 5.4:1; ink on marigold 9.5:1; dark text primary on canvas 17.5:1; secondary 9.7:1; tertiary 5.6:1; ink on dark primary 8.2:1. Vibe glyph colours on light canvas 3.2–3.9:1 (meets 3:1 for non-text graphics only).

Rules: gradient only on the Cosmic ring, celebration and reveal; one accent moment per screen; photos never get colour overlays except the bottom scrim for text legibility (`bg.photoScrimBottom`).

## 3. Typography
- **Display: Fraunces** (variable serif, SIL OFL) — screen titles, the score number, vibe tag on reveal, celebration lines. Optical size axis on; soft, warm.
- **UI: Inter** (SIL OFL) — everything else. Tabular numerals for scores and counters.
- **Indic fallback:** Noto Sans Devanagari / Kannada / Tamil / Telugu (later, for regional languages).
- Scale (`font.scale`): displayXL 48/52 · display 36/42 · h1 28/34 · h2 22/28 · h3 18/24 · bodyLg 17/24 · body 15/22 · label 15/20 semibold · caption 13/18 · overline 11/14 uppercase · score 40/44 tabular.
- Dynamic Type / font scale: body styles scale to 200%; display styles cap at 150% and wrap. Never truncate names; allow two lines.
- Copy is sentence case. No ALL CAPS except overline.

## 4. Spacing, layout, radii, elevation
- **4-pt base grid** (`space`): 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- Screen padding 20; card gap 16; section gap 32; min touch target **48 dp / 44 pt** (we use 48 on both).
- **Radii:** xs 4 · sm 8 (chips inner) · md 12 (inputs) · lg 16 (buttons) · xl 24 · card 28 (pick cards, photos) · sheet 28 (top corners) · pill 999 (chips, tags).
- **Elevation:** light theme uses soft, warm shadows levels 0–4; dark theme uses lighter surfaces + a hairline top highlight; glow only during celebration.
- Content max width 560 (tablets centre content).

## 5. Iconography
- **Phosphor Icons** (MIT), regular weight, 1.5 px stroke, sizes 16/20/24/32. Duotone variant only for empty states and highlights.
- **Custom glyphs:** 27 vibe tag constellation glyphs (single-stroke, 24 px grid, rounded joins, 3–6 star dots each) and 8 koota icons (values, magnet, sparkle, flame, brain, wave, heart, infinity).
- Icons always paired with a label or an accessibility label.

## 6. Illustration and imagery
- **Style:** fine single-weight gold/indigo line art, constellation dots, subtle paper grain at 4–6% opacity; occasional block-print inspired borders. Spot colour only.
- **Empty states:** a small line illustration (e.g. a lone star with a dotted orbit) + one warm sentence + one action.
- **Photography (user photos):** full-bleed, 4:5 aspect on cards, rounded `card` radius; bottom scrim for name legibility; never filters.
- **Marketing/store:** real-looking diverse Indian people (licensed or shot), never stock "astrology" imagery.

## 7. Components (inventory)
Each component must support light/dark, all states (default, pressed, focused, disabled, loading, error where relevant), font scaling and screen-reader labels.

| Component | Spec |
| --- | --- |
| **Button** | Primary (filled brand.primary, label text.onPrimary, radius lg, height 52), Secondary (outline border.strong), Tertiary/ghost (text link colour), Destructive (danger), Like (circular 56, like colour, heart icon), Pass (circular 56, surface + border, X icon). Pressed: scale 0.97 + overlay 8%, `fast` duration. Loading: spinner replaces label, width locked. |
| **Icon button** | 48×48 hit area, 24 icon |
| **Vibe chip** | Pill, `vibeSubtle.<family>` background, glyph in `vibe.<family>`, label text.primary, caption-semibold. Tap → small sheet with blurb. |
| **Moon Mood chip** | Pill, outline border.default, moon-phase icon, caption |
| **Cosmic badge** | On cards: "92% Cosmic Match" — score in `label` semibold with a 16 px mini ring, on a translucent dark pill over photo (light text) or surface pill on profile |
| **Cosmic ring** | Circular progress with cosmic gradient, stroke 8, sizes 64/120/160, number in `score` style centred; reveal animation in `motion.md` |
| **Reason row** | Koota icon + plain-English label; up to 3 stacked with 8 spacing |
| **Koota row** (Why you matched) | Icon · label (or Vedic term when toggled) · bar (0–max, rounded) · "6/6"; cancelled shows a small "balanced out" tag |
| **Pick card** | Full-width, radius card, photo 4:5 with name/age/distance/verified overlay; below: vibe chip, cosmic badge, reason line; then prompts and remaining photos interleaved |
| **Prompt card** | Surface, radius xl, prompt in caption-secondary, answer in bodyLg; heart button bottom-right for like-with-note |
| **Photo tile** | 4:5, radius card; heart button bottom-right |
| **Text field** | Height 52, radius md, label above, helper/error below, clear button; error border danger + icon + text (not colour alone) |
| **Phone field** | Country code picker (+91 default) + number; numeric keyboard |
| **OTP field** | 6 boxes, auto-advance, SMS autofill (iOS one-time-code, Android SMS Retriever) |
| **Date / time pickers** | Native pickers (`platform-guidelines.md`) |
| **Place autocomplete** | Search field + results list with city, state, country |
| **Segmented control** | Astrology weight: Off · Light · Balanced · Stars-first; 4 segments with icon + label; animated thumb |
| **Slider** | Age range (dual thumb), distance |
| **Toggle** | Native-styled switch |
| **Bottom sheet** | Radius sheet, grabber, detents (medium/large), scrim |
| **Dialog** | For destructive confirms only |
| **Toast / snackbar** | Bottom, 4 s, action optional |
| **Tab bar** | 4 tabs: Picks · Likes · Chats · Profile; icons + labels; badge dots |
| **Top app bar** | Large title (iOS) / centre-aligned or small (Android) |
| **Progress stepper** | Onboarding: thin top progress bar with 12 steps, animated fill |
| **Skeleton** | Rounded placeholders with shimmer (respects reduce motion: static) |
| **Empty state** | Illustration 120, h3 title, body, one primary action |
| **Error state** | Icon, h3 "Something went wrong", body with cause if known, Retry button |
| **Verified badge** | Small check-seal in brand.primary with a11y label "Verified" |
| **Avatar** | Circular 32/40/56/96 |

## 8. Haptics
| Moment | iOS (expo-haptics) | Android |
| --- | --- | --- |
| Tab change, segment change | `selectionAsync` | `Haptics.selectionAsync` (maps to CLOCK_TICK) |
| Like sent | `impactAsync(Light)` | light impact |
| Pass | none | none |
| Match celebration peak | `notificationAsync(Success)` | success pattern |
| Cosmic ring completes | `impactAsync(Medium)` | medium impact |
| Vibe reveal | `impactAsync(Soft)` at glyph draw end, then `Light` | light |
| Error (form) | `notificationAsync(Error)` | error pattern |
| Long-press menus | `impactAsync(Medium)` | long-press default |

Haptics can be disabled in Settings → Accessibility. Never use haptics for passive events (incoming messages while in another screen).

## 9. Micro-interactions (summary — timings in `motion.md`)
- **Like:** heart pops (scale 1 → 1.25 → 1, bouncy spring), rose particles (6) burst outward 24 px, card slides up and away; note sheet if "Add a note" tapped.
- **Pass:** card slides left 100% with slight rotation (−6°), next card rises from 0.96 scale. Swipe-left gesture on the card header supported; threshold 35% width or velocity > 800.
- **Cosmic Match reveal (profile open):** ring draws from 0 to value with count-up number, then reasons fade-up staggered.
- **Match celebration:** two photos slide in from edges and overlap, vibe glyphs draw and a gold constellation line connects them, particle stars, success haptic, then "Say hi" CTA.
- **Vibe reveal (onboarding):** night-sky background, stars twinkle, the user's constellation draws line by line, tag name types in with Fraunces, blurb fades up, share card CTA.
- **Pull to refresh:** constellation dots connect as you pull.
- **Daily drop:** at 19:00 the Picks tab shows a soft gold shimmer on the tab icon once.
