# Vibe tags, vibe families, Moon Mood and first-date ideas

A **vibe tag** is derived from the user's **Moon nakshatra** (birth star). It is a flattering, non-predictive personality chip shown on the profile. Names are based on each nakshatra's traditional symbol and presiding deity. **All names are proposals — test with users before launch** and never ship a tag that reads negative.

## 1. The 27 tags
| # | Nakshatra | Key | Vibe tag | Basis (symbol / deity) | Blurb (≤ 40 chars) | Family |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ashwini | `quick_spark` | Quick Spark | Horse head / Ashwini Kumaras | Fast, fresh, first to act | Spark |
| 2 | Bharani | `bold_heart` | Bold Heart | Yoni / Yama | Intense, honest, all in | Spark |
| 3 | Krittika | `fire_starter` | Fire Starter | Flame, razor / Agni | Sharp, driven, lights up rooms | Spark |
| 4 | Rohini | `magnetic_muse` | Magnetic Muse | Chariot / Brahma | Charming, creative, loves beauty | Creative |
| 5 | Mrigashira | `curious_explorer` | Curious Explorer | Deer head / Soma | Always seeking the next story | Explorer |
| 6 | Ardra | `storm_thinker` | Storm Thinker | Teardrop / Rudra | Feels deeply, grows through change | Deep |
| 7 | Punarvasu | `comeback_optimist` | Comeback Optimist | Quiver / Aditi | Bounces back, generous spirit | Explorer |
| 8 | Pushya | `warm_anchor` | Warm Anchor | Flower, udder / Brihaspati | Nurturing, steady, dependable | Calm |
| 9 | Ashlesha | `mystic_mind` | Mystic Mind | Coiled serpent / Nagas | Perceptive, private, magnetic | Deep |
| 10 | Magha | `royal_spirit` | Royal Spirit | Throne / Pitris | Proud, loyal, a natural leader | Spark |
| 11 | Purva Phalguni | `fun_lover` | Fun Lover | Front legs of a bed / Bhaga | Playful, romantic, social | Creative |
| 12 | Uttara Phalguni | `loyal_partner` | Loyal Partner | Back legs of a bed / Aryaman | Commitment-minded and kind | Calm |
| 13 | Hasta | `clever_hands` | Clever Hands | Hand / Savitar | Skilful, witty, practical | Creative |
| 14 | Chitra | `stylish_creator` | Stylish Creator | Bright jewel / Tvashtar | Aesthetic, original, a maker | Creative |
| 15 | Swati | `free_spirit` | Free Spirit | Sprout in the wind / Vayu | Independent and easygoing | Explorer |
| 16 | Vishakha | `goal_chaser` | Goal Chaser | Triumphal arch / Indra-Agni | Ambitious, focused, determined | Spark |
| 17 | Anuradha | `devoted_friend` | Devoted Friend | Lotus / Mitra | Loyal, warm, builds bonds | Calm |
| 18 | Jyeshtha | `protector` | Protector | Earring, umbrella / Indra | Fierce for their people | Spark |
| 19 | Mula | `deep_thinker` | Deep Thinker | Bunch of roots / Nirriti | Gets to the root of everything | Deep |
| 20 | Purva Ashadha | `unstoppable` | Unstoppable | Fan, tusk / Apas | Confident, persuasive, energetic | Spark |
| 21 | Uttara Ashadha | `steady_achiever` | Steady Achiever | Elephant tusk / Vishvedevas | Principled, patient, wins long games | Calm |
| 22 | Shravana | `good_listener` | Good Listener | Ear / Vishnu | Attentive, wise, connected | Calm |
| 23 | Dhanishta | `rhythm_maker` | Rhythm Maker | Drum / Vasus | Musical, lively, generous | Creative |
| 24 | Shatabhisha | `quiet_rebel` | Quiet Rebel | Empty circle / Varuna | Independent mind, healer energy | Deep |
| 25 | Purva Bhadrapada | `intense_idealist` | Intense Idealist | Sword / Aja Ekapada | Passionate about big ideas | Deep |
| 26 | Uttara Bhadrapada | `calm_soul` | Calm Soul | Twin, back legs of a cot / Ahir Budhnya | Wise, serene, emotionally deep | Calm |
| 27 | Revati | `gentle_dreamer` | Gentle Dreamer | Fish / Pushan | Kind, imaginative, soft-hearted | Calm |

Families (for events, colours and date ideas): **Spark** (7) · **Calm** (7) · **Deep** (5) · **Creative** (5) · **Explorer** (3).

### Visual treatment
Each tag has a small constellation-style glyph (custom SVG, single stroke, 24 px grid) and a family accent from `tokens.json` → `color.vibe.<family>`. The chip is `Vibe chip` in `docs/design/design-system.md`.

### Copy on the vibe reveal
"Your vibe: **Calm Soul** — wise, serene, emotionally deep." Link: "The astrology behind this" → "Based on your Moon's birth star, **Uttara Bhadrapada**, in the sidereal (Vedic) zodiac."

## 2. Moon Mood (MVP extra)
Daily optional status chip derived from the **Tara cycle**: count from the user's birth nakshatra to **today's transit Moon nakshatra** (computed at 05:00 local), `r = count mod 9` (0 → 9).

| r | Tara | Moon Mood (shown) | Chip copy |
| --- | --- | --- | --- |
| 1 | Janma | Reflective | "Reflective today" |
| 2 | Sampat | Generous | "Feeling generous" |
| 3 | Vipat | Low-key | "Low-key mood" |
| 4 | Kshema | Cozy | "Cozy vibes" |
| 5 | Pratyari | Focused | "In focus mode" |
| 6 | Sadhaka | Ambitious | "Ambitious today" |
| 7 | Vadha | Recharging | "Recharging" |
| 8 | Mitra | Social | "Social butterfly" |
| 9 | Ati-mitra | Adventurous | "Up for adventure" |

Rules: never negative or predictive; user can hide it or pick a different mood for the day; expires at midnight. Moon moves ≈ one nakshatra per day, so the mood changes roughly daily. Used as a chat icebreaker seed ("Your Moon Mood says adventurous — best spontaneous plan you've made?").

## 3. First-date ideas by vibe families (MVP extra)
Shown after a match ("Date ideas for a Calm Soul × Curious Explorer"). Three categories per family pair; Bengaluru-specific venues later via partnerships. Categories, not venues, in MVP.

| Pair | Idea 1 | Idea 2 | Idea 3 |
| --- | --- | --- | --- |
| Spark × Spark | Bouldering or trampoline park | Competitive quiz night | Go-karting |
| Spark × Calm | Sunrise walk + filter coffee | Cooking class | Board-game café |
| Spark × Deep | Escape room | Debate-worthy documentary + dinner | Night trek |
| Spark × Creative | Live music gig | Dance workshop | Street-food crawl |
| Spark × Explorer | Day trip to a hill fort | Cycling tour | New-cuisine challenge |
| Calm × Calm | Botanical garden stroll | Bookshop + café | Home-style lunch spot |
| Calm × Deep | Museum or gallery | Quiet tea room | Stargazing evening |
| Calm × Creative | Pottery class | Painting café | Farmers' market |
| Calm × Explorer | Lakeside walk | Heritage walk | Picnic in a big park |
| Deep × Deep | Philosophy or book club meetup | Planetarium show | Long dinner, no phones |
| Deep × Creative | Indie film screening | Poetry or open-mic night | Design or craft fair |
| Deep × Explorer | Old-city history walk | Science museum | Travel-story swap over chai |
| Creative × Creative | Craft workshop | Photo walk | Concert in the park |
| Creative × Explorer | Flea market hunt | Food festival | Street-art walk |
| Explorer × Explorer | Weekend trek | Try a cuisine neither has had | Spontaneous bus-to-anywhere afternoon |

## 4. Icebreaker seeds by tag pair
Templates use slots: `{tagA}`, `{tagB}`, `{topReason}`, `{moonMood}`. Examples:
- "{tagA} meets {tagB}. Who picks the restaurant?"
- "Apparently we share {topReasonLower}. Who's calmer in traffic?"
- "Your tag says {tagB}. Accurate, or the stars got it wrong?"
- "Your Moon Mood says {moonMood}. What does that look like on a Sunday?"
Full template list lives in `packages/shared/copy/icebreakers.en.json` (to be created in M5); each template must pass the copy lint.
