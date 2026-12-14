# Golden test cases (astro engine)

These vectors are generated from the exact ruleset in `vedic-engine.md` (whole-sign Vashya, North Indian Gana table, standard Yoni table, MVP cancellations) and the curve in `cosmic-match-score.md`. The astro-engine **must reproduce them exactly**. If a convention changes, regenerate this file in the same PR and bump `rulesetVersion`.

Inputs are given as Moon nakshatra + pada (so they test koota math, not ephemeris). "Bride" = role A, "Groom" = role B (directed table).

## Directed pairs
| Bride (role A) | Groom (role B) | Varna | Vashya | Tara | Yoni | Graha Maitri | Gana | Bhakoot | Nadi | Raw total | Adjusted total | Cancellations | Cosmic Match |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mrigashira p1 (Taurus) | Chitra p1 (Virgo) | 1 | 1 | 3.0 | 2 | 5 | 1 | 0 | 0 | 13.0 | 20.0 | Bhakoot cancelled (Graha Maitri full) | 65% |
| Rohini p2 (Taurus) | Hasta p2 (Virgo) | 1 | 1 | 3.0 | 1 | 5 | 5 | 0 | 8 | 24.0 | 31.0 | Bhakoot cancelled (Graha Maitri full) | 90% |
| Ashwini p1 (Aries) | Ashwini p1 (Aries) | 1 | 2 | 3.0 | 4 | 5 | 6 | 7 | 0 | 28.0 | 28.0 | - | 84% |
| Uttara Bhadrapada p1 (Pisces) | Shravana p1 (Capricorn) | 0 | 2 | 1.5 | 2 | 3 | 5 | 7 | 8 | 28.5 | 28.5 | - | 85% |
| Magha p1 (Leo) | Krittika p2 (Taurus) | 0 | 0 | 1.5 | 1 | 0 | 6 | 7 | 0 | 15.5 | 15.5 | - | 57% |
| Anuradha p1 (Scorpio) | Jyeshtha p2 (Scorpio) | 1 | 2 | 3.0 | 4 | 5 | 1 | 7 | 8 | 31.0 | 31.0 | - | 90% |
| Ardra p1 (Gemini) | Mula p1 (Sagittarius) | 1 | 2 | 1.5 | 4 | 0.5 | 0 | 7 | 0 | 16.0 | 16.0 | - | 57% |
| Revati p4 (Pisces) | Uttara Ashadha p3 (Capricorn) | 0 | 2 | 1.5 | 2 | 3 | 6 | 7 | 0 | 21.5 | 21.5 | - | 69% |
| Krittika p1 (Aries) | Krittika p2 (Taurus) | 0 | 2 | 3.0 | 4 | 3 | 6 | 0 | 0 | 18.0 | 26.0 | Nadi cancelled | 80% |
| Chitra p2 (Virgo) | Chitra p3 (Libra) | 0 | 2 | 3.0 | 4 | 5 | 6 | 0 | 0 | 20.0 | 35.0 | Bhakoot cancelled (Graha Maitri full); Nadi cancelled | 97% |
| Pushya p1 (Cancer) | Ashlesha p1 (Cancer) | 1 | 2 | 3.0 | 2 | 5 | 1 | 7 | 8 | 29.0 | 29.0 | - | 86% |

## Symmetric pairs (same-gender / non-binary: per-koota average of both orientations)
| A | B | Varna | Vashya | Tara | Yoni | Graha Maitri | Gana | Bhakoot | Nadi | Raw total | Adjusted total | Cosmic Match |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Uttara Bhadrapada p1 | Shravana p1 | 0.5 | 2 | 1.5 | 2 | 3 | 5.5 | 7 | 8 | 29.5 | 29.5 | 87% |
| Anuradha p1 | Jyeshtha p2 | 1 | 2 | 3 | 4 | 5 | 1 | 7 | 8 | 31 | 31 | 90% |
| Mrigashira p1 | Chitra p1 | 1 | 1 | 3 | 2 | 5 | 1 | 0 | 0 | 13 | 20 | 65% |

## Cosmic Match curve spot checks (adjusted total → display)
| Adjusted total | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cosmic Match | 35% | 38% | 41% | 43% | 46% | 49% | 52% | 54% | 57% | 60% | 65% | 70% | 75% | 80% | 84% | 88% | 92% | 96% | 99% |

## Manglik cases (house counted whole-sign from reference sign; 1 = same sign)
| Case | Lagna | Moon sign | Mars sign | From lagna | From Moon | Grade |
| --- | --- | --- | --- | --- | --- | --- |
| A | Aries | Leo | Cancer | 4th → yes | 12th → yes | full |
| B | Aries | Cancer | Gemini | 3rd → no | 12th → yes | partial |
| C | unknown | Taurus | Libra | — | 6th → no | none, estimated |
| D | Libra | Virgo | Aries | 7th → yes | 8th → yes | full |
| E | Taurus | Gemini | Taurus | 1st → yes | 12th → yes | full |
| F | Leo | Aries | Virgo | 2nd → yes | 6th → no | partial |

Pair rule checks: A (full) × D (full) → neutral; B (partial) × C (none) → mismatch; C × a non-manglik → ok.

## Tara spot checks
| Bride nakshatra | Groom nakshatra | c1 → r1 | c2 → r2 | Score |
| --- | --- | --- | --- | --- |
| Uttara Bhadrapada (26) | Shravana (22) | 24 → 6 (Sadhaka, good) | 5 → 5 (Pratyari, bad) | 1.5 |
| Anuradha (17) | Jyeshtha (18) | 2 → 2 (good) | 27 → 9 (good) | 3 |
| Ashwini (1) | Ashwini (1) | 1 → 1 (Janma, good) | 1 → 1 (good) | 3 |
