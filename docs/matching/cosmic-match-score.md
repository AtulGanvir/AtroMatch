# Cosmic Match score, reasons and watch-out line

`scoreName` ("Cosmic Match") comes from `config/app.json`.

## 1. What it is
- **Cosmic Match %** = the **astrology-only** score for a pair, derived from the **adjusted** Ashtakoota total (cancellations applied; `vedic-engine.md` §6).
- It is **not** the ranking score. The ranking score blends astrology with preference fit, activity, quality and mutual-like likelihood and is **never shown** as a number (`ranking.md`).
- Same-gender and non-binary pairs use the symmetric (orientation-averaged) total.

## 2. The curve
Piecewise linear between anchor points, rounded to the nearest integer:

| Adjusted total (of 36) | 0 | 18 | 25 | 32 | 36 |
| --- | --- | --- | --- | --- | --- |
| Cosmic Match | 35% | 60% | 78% | 92% | 99% |

```
cosmic(g) = round(c0 + (g − g0) / (g1 − g0) × (c1 − c0))  for the segment g0 ≤ g ≤ g1
anchors = [(0,35), (18,60), (25,78), (32,92), (36,99)]
```

Why: a straight `g/36` would show the traditional 18-point floor as a discouraging 50%. The curve keeps ordering intact, makes 18 read as "okay" (60%), and reserves 92%+ for genuinely rare pairs (6.6% of pada pairs reach adjusted ≥ 32 under our ruleset — computed, not a population figure). The curve is **published** in How this works, and Why you matched always shows the raw `x/36` beside the %. Spot checks: `golden-test-cases.md`.

**Hypothesis to test:** whether users prefer the curved % or the raw x/36 for trust; A/B on Why you matched only.

## 3. Display rules
| Surface | Shows | When astrology is Off |
| --- | --- | --- |
| Daily pick card | "92% Cosmic Match" + one-line reason | Hidden; one-line reason comes from preferences ("Both vegetarian · Same intent") |
| Profile detail | % + 2–3 reasons + "Why you matched ›" | Hidden; "Why you matched" still available behind "Peek at the stars" |
| Match celebration | Both vibe tags + top reason | Vibe tags only |
| Chat header | Small % chip (tap → Why you matched) | Hidden |
| Why you matched | %, raw x/36 (and adjusted if different), 8 rows, watch-out line | Shown only if user taps "Peek" |
| Notifications | Only the top pick's % in the 19:00 drop notification | Omitted |

Approximate scores (birth time ambiguity) show "≈" before the % in Why you matched only.

## 4. Plain-English koota labels {#reasons}
| Koota (code) | Max | Plain-English label | Strong phrasing (ratio ≥ 0.75) | Icon (tokens) |
| --- | --- | --- | --- | --- |
| varna | 1 | Shared values | "Shared values" | `icon.values` |
| vashya | 2 | Mutual pull | "Natural mutual pull" | `icon.magnet` |
| tara | 3 | Good for each other | "Good for each other" | `icon.sparkle` |
| yoni | 4 | Physical chemistry | "Strong physical chemistry" | `icon.flame` |
| graha_maitri | 5 | Mindset | "Mindsets in sync" | `icon.brain` |
| gana | 6 | Temperament | "Same temperament" (same gana) / "Compatible temperaments" (score 5) | `icon.wave` |
| bhakoot | 7 | Emotional bond | "Deep emotional bond" | `icon.heart` |
| nadi | 8 | Long-term harmony | "Strong long-term harmony" | `icon.infinity` |

### Reason selection algorithm
1. For each koota compute `ratio = score / max` (adjusted: a cancelled dosha counts as full).
2. Candidates = kootas with `ratio ≥ 0.75`.
3. Sort by `ratio` desc, then by `max` desc (heavier kootas first), then fixed order nadi, bhakoot, gana, graha_maitri, yoni, tara, vashya, varna.
4. Card line = top **2** joined with " · ". Profile detail = top **3**.
5. If fewer than 2 astro candidates, fill with preference reasons (shared intent, diet, languages, interests, distance "Lives 3 km away").
6. Weighting by slider: at Light, use 1 astro + 1 preference reason; at Off, preference reasons only.
7. Never include a negative phrase in reasons.

## 5. Gentle honesty "watch out" line {#watch-out}
- Shown **only after a match**, only inside Why you matched (and optionally the chat's first-day tip), **at most one line**, never on cards or notifications.
- Triggered by the first matching rule (priority order), using adjusted scores (cancelled doshas do not trigger):

| Priority | Condition | Line |
| --- | --- | --- |
| 1 | nadi = 0 | "Different rhythms long-term — talk about routines early." |
| 2 | bhakoot = 0 | "Your emotional styles differ — say what you need out loud." |
| 3 | gana ≤ 1 | "Different temperaments — patience goes a long way." |
| 4 | graha_maitri ≤ 1 | "You see the world differently — expect great debates." |
| 5 | yoni ≤ 1 | "Chemistry may take a little time to build." |
| — | manglik mismatch and both users opted to see it | "One of you has a Mars-heavy chart — some people care about this; most don't." (shown only in Show Vedic terms mode) |

- Copy must stay warm and actionable. No "dosha", "bad", "incompatible", "danger".

## 6. API shape (per viewer–candidate pair)
```json
{
  "cosmicMatch": 92,
  "approximate": false,
  "rawTotal": 28.0,
  "adjustedTotal": 32.0,
  "reasons": ["Same temperament", "Strong long-term harmony"],
  "watchOut": null,
  "kootas": [{"key":"gana","score":6,"max":6,"label":"Temperament","cancelled":false}],
  "vibeTags": {"viewer":"calm_soul","candidate":"good_listener"}
}
```
`kootas`, `watchOut` and Vedic names are returned only by `GET /matches/{id}/why` or `GET /profiles/{id}/why` (after view), never in list endpoints.
