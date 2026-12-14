# Copywriting and voice

## Voice
**Warm, witty, modern, and kind — like a perceptive friend who happens to know astrology.** Never preachy, never fatalistic, never "auntie".

| We are | We are not |
| --- | --- |
| Playful about the stars | Mystical or ominous |
| Confident ("You two click on mindset") | Absolute ("You are destined") |
| Plain English | Sanskrit jargon on main screens |
| Encouraging ("Worth a conversation") | Judgemental ("Bad match", "Incompatible") |
| Inclusive (all genders, orientations) | Marriage-centric or family-centric |

## Rules
1. **Banned words on primary surfaces** (cards, picks, profile, chat, notifications, onboarding except 05/06 help text, paywall): kundli, kundali, guna, gun, koota, kuta, nadi, bhakoot, dosha, manglik, mangal dosh, ashtakoota, rashi, nakshatra, horoscope matching, marriage, rishta, family approval, caste, gotra. Allowed only in: Why you matched → Show Vedic terms; How this works (help article); Settings → Astrology. Enforced by the copy-lint test (`docs/engineering/testing.md#copy-lint`). Note: "horoscope" alone is allowed in help/marketing only.
2. **No fatalism or fear.** Never say "dosha", "danger", "inauspicious", "bad luck". The watch-out line is framed as a tip.
3. **Scores are invitations, not verdicts.** Low scores are never shown as red or labelled bad; under 50% we show reasons only on profile detail ("Different energies — could be interesting").
4. **Sentence case**, contractions OK, emoji sparingly (max one per message, never in error copy).
5. **Second person**, short sentences; buttons are verbs ("Send like", "Say hi").
6. **Names from config.** Write `{appName}` in copy files; never hard-code the working name.
7. **India-first English** (en-IN): "kilometres", ₹ before amounts, dates "15 Nov".

## Core strings (examples)
| Context | Copy |
| --- | --- |
| Score badge | "92% Cosmic Match" |
| Reason lines | Exactly the strings in `docs/matching/cosmic-match-score.md#reasons` (e.g. "Mindsets in sync" · "Strong physical chemistry" · "Deep emotional bond") |
| Watch-out tip (gentle honesty) | Only after a match, inside Why you matched; strings in `docs/matching/cosmic-match-score.md#watch-out` (e.g. "Your emotional styles differ — say what you need out loud.") |
| Why you matched header | "Why you two click" |
| Vedic toggle | "Show Vedic terms" |
| Astrology off reason | "You both love trekking and filter coffee" |
| Daily drop push | "Your 12 picks are here ✨" |
| Caught up | "That's everyone for today. New picks at 7 pm." |
| Match | "It's a match" / sub "You two are a 92% Cosmic Match" |
| Like note placeholder | "Say something about this…" |
| Birth time unknown | "No stress — most people don't know. We'll use a time window." |
| Birth data privacy | "Your birth details are private. We only show your vibe and match %." |
| Vibe reveal | "You're a Magnetic Muse" / "Charming, creative, loves beauty" |
| Error generic | "That didn't work. Check your connection and try again." |
| Empty Likes (free) | "Likes you get show up here. Your picks will also include people who liked you." |

## Low-score handling (by Cosmic Match %)
**Default** follows `docs/matching/cosmic-match-score.md §3` (card always shows % + reason line). The table below is an **A/B variant to test in M8 (Hypothesis)**, not the default:

| Range | Card | Profile detail |
| --- | --- | --- |
| ≥ 80 | % + 2 reasons | % + 3 reasons |
| 60–79 | % + 2 reasons | same |
| 50–59 | % + 1 reason | % + reasons ("Different energies, a few strong links") |
| < 50 | no % on card, interest-based reason instead | % shown in Why you matched only, framed "Opposites can attract" |
Hypothesis: hiding low % on cards reduces bias against otherwise good matches. Note the curve floor is 35%, so < 50% only occurs for adjusted totals below ~10.5/36.

## Localisation
- i18next keys in `packages/shared/copy/<locale>.json`; en-IN at MVP. Hindi, Kannada, Tamil, Telugu later (`docs/product/roadmap.md`).
- Vibe tag names will be transcreated, not translated literally.
