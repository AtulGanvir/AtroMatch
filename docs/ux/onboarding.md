# Onboarding (12 screens + splash)

Goal: from install to **first like in ≤ 6 minutes** (Hypothesis target), with ≥ 70% completion from phone verified → first picks (Hypothesis target; measure via `onboarding_step_completed`). Every step saves server-side so users can resume.

Principles
1. **Delight before effort:** vibe reveal (06) comes before photos and verification.
2. **Say why we need it:** each sensitive field has a one-line "why" and a privacy note.
3. **One decision per screen**, large primary CTA in the thumb zone, progress bar on top.
4. **Never dead-end:** "I don't know" exists for birth time; skip exists for extra prompts and most lifestyle fields.
5. **No jargon** — birth details are explained as "to find your vibe and Cosmic Match".

| # | Screen spec | Collects | Required | Skip? |
| --- | --- | --- | --- | --- |
| 00 | `screens/onboarding-00-splash.md` | — | — | — |
| 01 | `screens/onboarding-01-welcome.md` | Terms + privacy acceptance, 18+ confirmation | Yes | No |
| 02 | `screens/onboarding-02-phone.md` | Phone number + OTP | Yes | No |
| 03 | `screens/onboarding-03-basics.md` | First name, date of birth, gender, show me, intent | Yes | No |
| 04 | `screens/onboarding-04-birth-place.md` | Birth city (geocoded lat/long + timezone) | Yes | No |
| 05 | `screens/onboarding-05-birth-time.md` | Exact / roughly / I don't know (+ at most one follow-up) | Yes (mode) | "I don't know" |
| 06 | `screens/onboarding-06-vibe-reveal.md` | — (shows vibe tag, share card) | — | Skip animation |
| 07 | `screens/onboarding-07-photos.md` | 3–6 photos (min 3), drag to order | Yes | No |
| 08 | `screens/onboarding-08-verification.md` | Selfie liveness check | Yes, before appearing in picks | "Do it later" (can browse, can't be shown or like) |
| 09 | `screens/onboarding-09-prompts.md` | 1–3 prompts | 1 | Yes after 1 |
| 10 | `screens/onboarding-10-lifestyle.md` | Height, work, education, languages, diet, drinking, smoking, workout, religion (optional, never a default filter), interests (3–10) | Interests ≥ 3 | Others skippable |
| 11 | `screens/onboarding-11-preferences.md` | Age range, distance, astrology attitude → default weight (Off/Light/Balanced/Stars-first), dealbreakers | Yes (defaults pre-filled) | No |
| 12 | `screens/onboarding-12-first-picks.md` | Notification pre-prompt; first picks shown immediately | — | — |

## Data captured and privacy
| Field | Visibility | Note |
| --- | --- | --- |
| Date of birth | Age public; date private | Used for age + chart |
| Birth time + place | **Always private** | Encrypted (`docs/engineering/security-privacy.md`) |
| Vibe tag | Public | Derived from Moon nakshatra |
| Moon Mood | Public (hideable) | Daily |
| Manglik | Private; shown to a match only if **both** opt in (Settings → Astrology) | Never on cards |
| Religion | Optional; public if given; **not** a default filter | Sensitive; explicit consent |
| Caste / gotra | **Never collected** | Product rule |
| Phone | Private | Login only |

## Unknown birth time (05)
See `screens/onboarding-05-birth-time.md` and `docs/matching/vedic-engine.md §3`. Copy: "No stress — most people don't know." Analytics: `birth_time_mode_selected {mode: exact|rough|unknown, followup_asked}`.

## Verification (08)
- Liveness selfie through a vendor behind a `VerificationProvider` interface. Options to evaluate in M2: AWS Rekognition Face Liveness, HyperVerge, IDfy — compare price, latency, accuracy evidence on Indian faces, and DPDP terms.
- Selfie compared to profile photos (face match). Pass → "Photo verified" badge. Fail → retry ×2, then manual review queue.
- **Never ask for Aadhaar.** Optional government ID verification is v2 via a licensed vendor, after legal review.

## Resume and edge cases
- App killed mid-flow → reopen at the last incomplete step with entered data.
- Under 18 by DOB → kind block screen, no account; one DOB attempt per phone number (logged) to stop bypass.
- Birth place outside India → supported (global geocoder; historical timezone offsets handled by the engine).
- Changing birth details after 06 → confirmation dialog; recompute vibe; allowed once after onboarding.
- Network loss → banner "You're offline — we'll save when you're back"; CTA disabled with reason.

## Funnel analytics
`onboarding_step_viewed`, `onboarding_step_completed {step, duration_ms}`, `verification_completed {result}`, `birth_time_mode_selected`, `vibe_revealed {tag_key}`, `share_card_shared {surface:"onboarding"}`. Definitions in `docs/engineering/analytics-events.md`.
