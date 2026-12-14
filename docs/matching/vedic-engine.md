# Vedic engine (astro-engine service)

The engine turns birth details into derived chart data and scores pairs on the classical **Ashtakoota** (eight-koota, 36-point) system, plus a **manglik** check. Everything here is implementation-grade; tables are the defaults the code must ship with. Where classical sources disagree, the chosen convention is stated and the alternative is kept as a config option.

> User-facing copy never uses these terms on primary surfaces (see `AGENTS.md` §2). Code may.

## 1. Conventions (defaults)
| Item | Default | Alternatives (config) |
| --- | --- | --- |
| Zodiac | **Sidereal** | — (tropical is never used) |
| Ayanamsa | **Lahiri (Chitrapaksha)** — `swe.set_sid_mode(swe.SIDM_LAHIRI)` | Raman, KP (later, enthusiasts only) |
| Ephemeris | Swiss Ephemeris files (`sepl_*.se1`, `semo_*.se1`) via pyswisseph; Moshier fallback only in dev | — |
| Houses (lagna, manglik) | **Whole-sign** from sidereal ascendant | — |
| Koota inputs | **Moon** nakshatra, pada, rashi only | — |
| Vashya grouping | **Whole-sign** (Sagittarius = Manava, Capricorn = Jalachara), as used by AstroSage-style software; keeps the 108×108 table exact | Classical half-sign split at 15° (needs Moon degree; breaks pure pada lookup because Purva Ashadha p1 and Uttara Ashadha p1/p2 straddle 15°) |
| Gana table | North Indian table below (groom rows) | Muhurta Chintamani transposition (see note) |
| Yoni table | Standard symmetric 14×14 below | Maitreya variant (Horse–Deer 3, Buffalo–Lion 2) |
| Role orientation | "Bride" = role A, "Groom" = role B for asymmetric kootas (Varna, Vashya, Tara direction, Gana, Bhakoot direction) | — |
| Same-gender / non-binary pairs | Compute both orientations (A as bride, B as groom; and swapped) and **average each koota** | — |

## 2. Inputs → chart
1. **Place** → latitude, longitude (geocoder) and IANA timezone (e.g. `Asia/Kolkata`).
2. **Local datetime** → UTC using the **historical** tz database offset for that date and place (handles pre-1947 and diaspora births, DST abroad).
3. `jd_ut = swe.julday(...)`; `moon = swe.calc_ut(jd_ut, swe.MOON, swe.FLG_SWIEPH | swe.FLG_SIDEREAL)` → sidereal longitude λ in [0, 360).
4. Derived values:
   - `nakshatraIndex = floor(λ / (360/27))` → 0..26
   - `pada = floor((λ mod 13.3333…) / 3.3333…) + 1` → 1..4
   - `padaIndex = nakshatraIndex*4 + (pada-1)` → 0..107
   - `rashiIndex = floor(λ / 30)` → 0..11 (equivalently `padaIndex // 9`)
5. **Lagna** (only with exact or rough time): `swe.houses_ex(jd_ut, lat, lon, b'W', swe.FLG_SIDEREAL)` → ascendant sign.
6. **Mars sign** for manglik: `swe.calc_ut(jd_ut, swe.MARS, flags)`.

Persist: `moonLongitude`, `nakshatraIndex`, `pada`, `padaIndex`, `rashiIndex`, `lagnaSign?`, `marsSign`, `manglik` (see §6), `birthTimeConfidence`, `engineVersion`, `ayanamsa`. Raw birth inputs are stored encrypted separately (`docs/engineering/security-privacy.md`).

## 3. Unknown birth time
The koota score depends only on the Moon's nakshatra and rashi. The Moon spends about one day in each nakshatra (13°20′) and about 2.25 days in each sign, so for most people the date alone fixes the score.

| Mode | Engine behaviour | User sees |
| --- | --- | --- |
| Exact time | Normal | — |
| Roughly: morning 06:00–12:00, afternoon 12:00–17:00, evening 17:00–21:00, night 21:00–24:00 and 00:00–06:00 | Compute Moon at window start and end; if same pada → exact; else take the pada at the window midpoint and mark `approx` | "approx." note in Why you matched |
| I don't know | Compute Moon at 00:00:00 and 23:59:59 local. Same pada → exact. Same nakshatra but different pada → nakshatra exact, rashi exact unless the pada boundary is also a sign boundary; mark `approx` if rashi differs. Different nakshatra → ask one question "Morning or evening?" splitting at the transition time; if skipped, use the nakshatra occupying more of the day and mark `approx` | One extra question at most |
| Lagna and manglik without time | Lagna = null. Manglik computed from the **Moon** only, flagged `estimated` | "Manglik: estimated" inside Why you matched only |

A user may correct birth details **once** after onboarding (support can reset). Changing them recomputes the chart, vibe tag and all cached scores.

## 4. Nakshatra reference table
Spans are sidereal longitude. Sex is the yoni gender (used only for documentation; scoring uses the animal).

| # | Nakshatra | Span | Rashi by pada | Gana | Yoni animal (sex) | Nadi |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ashwini | 0°00′ – 13°20′ | Aries (p1–4) | Deva | Horse (M) | Adi |
| 2 | Bharani | 13°20′ – 26°40′ | Aries (p1–4) | Manushya | Elephant (M) | Madhya |
| 3 | Krittika | 26°40′ – 40°00′ | Aries (p1); Taurus (p2–4) | Rakshasa | Sheep (F) | Antya |
| 4 | Rohini | 40°00′ – 53°20′ | Taurus (p1–4) | Manushya | Serpent (M) | Antya |
| 5 | Mrigashira | 53°20′ – 66°40′ | Taurus (p1–2); Gemini (p3–4) | Deva | Serpent (F) | Madhya |
| 6 | Ardra | 66°40′ – 80°00′ | Gemini (p1–4) | Manushya | Dog (F) | Adi |
| 7 | Punarvasu | 80°00′ – 93°20′ | Gemini (p1–3); Cancer (p4) | Deva | Cat (F) | Adi |
| 8 | Pushya | 93°20′ – 106°40′ | Cancer (p1–4) | Deva | Sheep (M) | Madhya |
| 9 | Ashlesha | 106°40′ – 120°00′ | Cancer (p1–4) | Rakshasa | Cat (M) | Antya |
| 10 | Magha | 120°00′ – 133°20′ | Leo (p1–4) | Rakshasa | Rat (M) | Antya |
| 11 | Purva Phalguni | 133°20′ – 146°40′ | Leo (p1–4) | Manushya | Rat (F) | Madhya |
| 12 | Uttara Phalguni | 146°40′ – 160°00′ | Leo (p1); Virgo (p2–4) | Manushya | Cow (M) | Adi |
| 13 | Hasta | 160°00′ – 173°20′ | Virgo (p1–4) | Deva | Buffalo (F) | Adi |
| 14 | Chitra | 173°20′ – 186°40′ | Virgo (p1–2); Libra (p3–4) | Rakshasa | Tiger (F) | Madhya |
| 15 | Swati | 186°40′ – 200°00′ | Libra (p1–4) | Deva | Buffalo (M) | Antya |
| 16 | Vishakha | 200°00′ – 213°20′ | Libra (p1–3); Scorpio (p4) | Rakshasa | Tiger (M) | Antya |
| 17 | Anuradha | 213°20′ – 226°40′ | Scorpio (p1–4) | Deva | Deer (F) | Madhya |
| 18 | Jyeshtha | 226°40′ – 240°00′ | Scorpio (p1–4) | Rakshasa | Deer (M) | Adi |
| 19 | Mula | 240°00′ – 253°20′ | Sagittarius (p1–4) | Rakshasa | Dog (M) | Adi |
| 20 | Purva Ashadha | 253°20′ – 266°40′ | Sagittarius (p1–4) | Manushya | Monkey (M) | Madhya |
| 21 | Uttara Ashadha | 266°40′ – 280°00′ | Sagittarius (p1); Capricorn (p2–4) | Manushya | Mongoose (M) | Antya |
| 22 | Shravana | 280°00′ – 293°20′ | Capricorn (p1–4) | Deva | Monkey (F) | Antya |
| 23 | Dhanishta | 293°20′ – 306°40′ | Capricorn (p1–2); Aquarius (p3–4) | Rakshasa | Lion (F) | Madhya |
| 24 | Shatabhisha | 306°40′ – 320°00′ | Aquarius (p1–4) | Rakshasa | Horse (F) | Adi |
| 25 | Purva Bhadrapada | 320°00′ – 333°20′ | Aquarius (p1–3); Pisces (p4) | Manushya | Lion (M) | Adi |
| 26 | Uttara Bhadrapada | 333°20′ – 346°40′ | Pisces (p1–4) | Manushya | Cow (F) | Madhya |
| 27 | Revati | 346°40′ – 360°00′ | Pisces (p1–4) | Deva | Elephant (F) | Antya |

Nadi pattern check: Adi = 1, 6, 7, 12, 13, 18, 19, 24, 25; Madhya = 2, 5, 8, 11, 14, 17, 20, 23, 26; Antya = 3, 4, 9, 10, 15, 16, 21, 22, 27.

## 5. The eight kootas
Max points: Varna 1 · Vashya 2 · Tara 3 · Yoni 4 · Graha Maitri 5 · Gana 6 · Bhakoot 7 · Nadi 8 = **36**.

### 5.1 Varna (1) — user label "Shared values"
| Rashi | Varna (rank) |
| --- | --- |
| Cancer, Scorpio, Pisces | Brahmin (4) |
| Aries, Leo, Sagittarius | Kshatriya (3) |
| Taurus, Virgo, Capricorn | Vaishya (2) |
| Gemini, Libra, Aquarius | Shudra (1) |

Score = **1** if rank(groom) ≥ rank(bride), else **0**. Varna names are never shown to users.

### 5.2 Vashya (2) — "Mutual pull"
Groups (whole-sign default): **Chatushpada** (quadruped): Aries, Taurus · **Manava** (human): Gemini, Virgo, Libra, Sagittarius, Aquarius · **Jalachara** (water): Cancer, Capricorn, Pisces · **Vanachara** (wild): Leo · **Keeta** (insect): Scorpio.

Same rashi → 2. Otherwise (rows = groom, columns = bride):

| Groom ↓ / Bride → | Chatushpada | Manava | Jalachara | Vanachara | Keeta |
| --- | --- | --- | --- | --- | --- |
| Chatushpada | 2 | 1 | 1 | 0 | 1 |
| Manava | 1 | 2 | 0.5 | 0 | 1 |
| Jalachara | 1 | 0.5 | 2 | 1 | 1 |
| Vanachara | 0 | 0 | 0 | 2 | 0 |
| Keeta | 1 | 1 | 1 | 0 | 2 |

Note: sources disagree on table orientation and on Sagittarius/Capricorn grouping (see Astrova and Sahita pages in sources). Keep the table in config.

### 5.3 Tara / Dina (3) — "Good for each other"
- `c1 = ((groomNak − brideNak) mod 27) + 1` (count from bride's nakshatra to groom's, inclusive); `r1 = c1 mod 9`, with 0 → 9.
- `c2 = ((brideNak − groomNak) mod 27) + 1`; `r2 = c2 mod 9`, 0 → 9.
- Tara names: 1 Janma, 2 Sampat, 3 Vipat, 4 Kshema, 5 Pratyari, 6 Sadhaka, 7 Vadha, 8 Mitra, 9 Ati-mitra (Param mitra). **3, 5, 7 are inauspicious.**
- Score = 1.5 × (r1 auspicious) + 1.5 × (r2 auspicious) → 0, 1.5 or 3.

### 5.4 Yoni (4) — "Physical chemistry"
Animal per nakshatra in §4. Score from the symmetric table (rows and columns in the same order):

| | Horse | Elephant | Sheep | Serpent | Dog | Cat | Rat | Cow | Buffalo | Tiger | Deer | Monkey | Mongoose | Lion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Horse | 4 | 2 | 2 | 3 | 2 | 2 | 2 | 1 | 0 | 1 | 1 | 3 | 2 | 1 |
| Elephant | 2 | 4 | 3 | 3 | 2 | 2 | 2 | 2 | 3 | 1 | 2 | 3 | 2 | 0 |
| Sheep | 2 | 3 | 4 | 2 | 1 | 2 | 1 | 3 | 3 | 1 | 2 | 0 | 3 | 1 |
| Serpent | 3 | 3 | 2 | 4 | 2 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 0 | 2 |
| Dog | 2 | 2 | 1 | 2 | 4 | 2 | 1 | 2 | 2 | 1 | 0 | 2 | 1 | 1 |
| Cat | 2 | 2 | 2 | 1 | 2 | 4 | 0 | 2 | 2 | 1 | 3 | 3 | 2 | 1 |
| Rat | 2 | 2 | 1 | 1 | 1 | 0 | 4 | 2 | 2 | 2 | 2 | 2 | 1 | 2 |
| Cow | 1 | 2 | 3 | 1 | 2 | 2 | 2 | 4 | 3 | 0 | 3 | 2 | 2 | 1 |
| Buffalo | 0 | 3 | 3 | 1 | 2 | 2 | 2 | 3 | 4 | 1 | 2 | 2 | 2 | 1 |
| Tiger | 1 | 1 | 1 | 2 | 1 | 1 | 2 | 0 | 1 | 4 | 1 | 1 | 2 | 1 |
| Deer | 1 | 2 | 2 | 2 | 0 | 3 | 2 | 3 | 2 | 1 | 4 | 2 | 2 | 1 |
| Monkey | 3 | 3 | 0 | 2 | 2 | 3 | 2 | 2 | 2 | 1 | 2 | 4 | 3 | 2 |
| Mongoose | 2 | 2 | 3 | 0 | 1 | 2 | 1 | 2 | 2 | 2 | 2 | 3 | 4 | 2 |
| Lion | 1 | 0 | 1 | 2 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 2 | 4 |

Sworn enemies (0): Horse–Buffalo, Elephant–Lion, Sheep–Monkey, Serpent–Mongoose, Dog–Deer, Cat–Rat, Cow–Tiger.

### 5.5 Graha Maitri (5) — "Mindset"
Rashi lords: Aries/Scorpio Mars · Taurus/Libra Venus · Gemini/Virgo Mercury · Cancer Moon · Leo Sun · Sagittarius/Pisces Jupiter · Capricorn/Aquarius Saturn.

Natural relationships (planet → how it sees others):

| Planet | Friends | Neutral | Enemies |
| --- | --- | --- | --- |
| Sun | Moon, Mars, Jupiter | Mercury | Venus, Saturn |
| Moon | Sun, Mercury | Mars, Jupiter, Venus, Saturn | — |
| Mars | Sun, Moon, Jupiter | Venus, Saturn | Mercury |
| Mercury | Sun, Venus | Mars, Jupiter, Saturn | Moon |
| Jupiter | Sun, Moon, Mars | Saturn | Mercury, Venus |
| Venus | Mercury, Saturn | Mars, Jupiter | Sun, Moon |
| Saturn | Mercury, Venus | Jupiter | Sun, Moon, Mars |

Scoring from the two one-way relations: same lord or friend+friend **5** · friend+neutral **4** · neutral+neutral **3** · friend+enemy **1** · neutral+enemy **0.5** · enemy+enemy **0**. Resulting lord×lord table (symmetric):

| | Sun | Moon | Mars | Mercury | Jupiter | Venus | Saturn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sun | 5 | 5 | 5 | 4 | 5 | 0 | 0 |
| Moon | 5 | 5 | 4 | 1 | 4 | 0.5 | 0.5 |
| Mars | 5 | 4 | 5 | 0.5 | 5 | 3 | 0.5 |
| Mercury | 4 | 1 | 0.5 | 5 | 0.5 | 5 | 4 |
| Jupiter | 5 | 4 | 5 | 0.5 | 5 | 0.5 | 3 |
| Venus | 0 | 0.5 | 3 | 5 | 0.5 | 5 | 5 |
| Saturn | 0 | 0.5 | 0.5 | 4 | 3 | 5 | 5 |

### 5.6 Gana (6) — "Temperament"
Gana per nakshatra in §4. Rows = groom, columns = bride:

| Groom ↓ / Bride → | Deva | Manushya | Rakshasa |
| --- | --- | --- | --- |
| Deva | 6 | 5 | 1 |
| Manushya | 6 | 6 | 0 |
| Rakshasa | 1 | 0 | 6 |

Note: classical and software sources disagree on the asymmetric cells (e.g. some score Rakshasa groom × Deva bride as 0, or transpose the table). This is the commonly used North Indian table; keep it in config. "Rakshasa" is never shown to users.

### 5.7 Bhakoot (7) — "Emotional bond"
`d = ((groomRashi − brideRashi) mod 12) + 1`. Score **0** (Bhakoot dosha) if d ∈ {2, 12, 6, 8, 5, 9} (the 2/12, 6/8, 5/9 relationships); else **7** (1/1, 3/11, 4/10, 7/7).

### 5.8 Nadi (8) — "Long-term harmony"
Same Nadi → **0** (Nadi dosha); different → **8**.

## 6. Cancellations (parihara) — MVP ruleset
Store both **raw total** (strict traditional) and **adjusted total** (cancellations applied). Cosmic Match uses the adjusted total; Why you matched shows both lines when they differ.

| Dosha | Cancelled when (MVP) | Effect on adjusted total |
| --- | --- | --- |
| Bhakoot (0/7) | Graha Maitri = 5 (same lord or mutual friends) | +7 restored |
| Nadi (0/8) | (a) same rashi but different nakshatra, or (b) same nakshatra but different rashi | +8 restored |

Config-only (off in MVP): Nadi cancellation for same nakshatra different pada; Gana dosha cancellation when Graha Maitri ≥ 4 or same rashi; additional classical exceptions. Each must be added with a golden test.

## 7. Manglik (Mangal dosha)
- Mars in house **1, 2, 4, 7, 8 or 12** counted from a reference sign (whole-sign).
- References: **lagna** (needs time) and **Moon** (always available).
- Grade: `none` (neither reference) · `partial` (exactly one of lagna/Moon) · `full` (both). Without birth time only the Moon is checked: grade is `none` or `partial` and `estimated = true`.
- Pair rule: both manglik (any grade ≥ partial) → **neutral** (traditional mutual cancellation); one manglik, one not → `mismatch`; neither → `ok`.
- Product use: **never public, never a default filter.** Only (a) an optional dealbreaker the user switches on, (b) an optional 0.85 multiplier on the astro signal if the user says they care (`docs/matching/ranking.md`), (c) a line in Why you matched if **both** users allow showing it.
- Further classical exceptions (Mars in own sign, exaltation, etc.) → later, config.

## 8. Precomputed lookup table
Because all eight kootas depend only on each person's Moon **pada index** (0..107) under the whole-sign Vashya convention, precompute at build time:

- `koota_pair_directed[bridePada][groomPada]` → 108 × 108 = **11,664** rows: eight koota scores, raw total, adjusted total, cancellation flags.
- `koota_pair_symmetric[a][b]` = per-koota average of directed[a][b] and directed[b][a] (used for same-gender and non-binary pairs; also a valid display for any pair if product chooses).
- A 27 × 27 nakshatra table is **not sufficient**, because rashi (Varna, Vashya, Graha Maitri, Bhakoot) changes inside 9 of the 27 nakshatras.
- Ship as a versioned artefact (`engineVersion`, `rulesetHash`); load into Postgres (`koota_pairs`) and into API memory (≈ 11,664 × 2 small rows). Scoring at request time is a lookup.
- Manglik is per-person and combined at runtime.

Reference distribution (computed by us over all 11,664 directed pada pairs with this ruleset, uniform weighting — **not** a population statistic): raw total median 21, P10 13, P90 28, 69% ≥ 18; adjusted total median 23.5, P25 18, P75 27.5, P90 30.5; 43% ≥ 25; 6.6% ≥ 32.

## 9. API (internal)
`POST /v1/chart` → derived chart from birth input · `POST /v1/vibe-tag-preview` (web tool; stores nothing) · `GET /v1/koota-table?version=` (artefact download for the API) · `POST /v1/moon-mood` (today's transit Moon nakshatra for a user). See `docs/engineering/api.md`.

## 10. Accuracy verification
- Golden tests in `golden-test-cases.md` (koota math; generated from this ruleset).
- Ephemeris cross-check: for 50 random birth inputs across 1960–2008 and multiple timezones, Moon sidereal longitude must match a reference Vedic software (e.g. Jagannatha Hora or another Lahiri implementation) within 0.01°; nakshatra and pada must match exactly except within 0.01° of a boundary (flag those).
