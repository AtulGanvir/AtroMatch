# Feature catalogue

Phase key: **MVP** (launch in Bengaluru) · **v2** (after city product-market fit) · **Later**.

## Core
| Feature | Phase | Summary | Spec |
| --- | --- | --- | --- |
| Phone OTP auth | MVP | Account + spam control | `docs/ux/screens/onboarding-02-phone.md` |
| 12-screen onboarding | MVP | Basics, birth details, vibe reveal, photos, selfie check, prompts, lifestyle, preferences | `docs/ux/onboarding.md` |
| Unknown birth time handling | MVP | Exact / Roughly / I don't know; score is exact for most people anyway | `docs/matching/vedic-engine.md#unknown-birth-time` |
| Vibe tag (27) | MVP | Nakshatra-derived identity chip | `docs/matching/vibe-tags.md` |
| Vibe reveal + share card | MVP | Animated reveal, Instagram-story card | `docs/ux/screens/onboarding-06-vibe-reveal.md` |
| Selfie liveness verification | MVP | Required before appearing in picks | `docs/ux/screens/onboarding-08-verification.md` |
| Daily picks (10–15 at 19:00) | MVP | Curated, each with one-line reason; Standouts 1–2/day | `docs/ux/screens/daily-picks.md` |
| Cosmic Match % | MVP | Astrology-only score via published curve | `docs/matching/cosmic-match-score.md` |
| Plain-English reasons | MVP | 2–3 strongest koota labels | `docs/matching/cosmic-match-score.md#reasons` |
| Why you matched | MVP | Full breakdown one tap deep; "Show Vedic terms" toggle | `docs/ux/screens/why-you-matched.md` |
| Gentle honesty "watch out" line | MVP | At most one soft line, after a match only | `docs/matching/cosmic-match-score.md#watch-out` |
| Ranking pipeline | MVP | Dealbreakers → astro soft gate → weighted rank → diversify | `docs/matching/ranking.md` |
| Astrology weight slider | MVP | Off · Light · Balanced · Stars-first | `docs/ux/screens/settings-astrology.md` |
| Like with note | MVP | On a photo or prompt | `docs/ux/screens/like-with-note.md` |
| Match celebration | MVP | Premium animation + top reason | `docs/ux/screens/match-celebration.md` |
| Chat + astrology icebreakers | MVP | 3 editable openers from pair data | `docs/ux/screens/chat.md` |
| Women-first messaging option | MVP | She sets who can message first | `docs/ux/screens/settings.md` |
| Match expiry (7 days, extend once) | MVP | Keeps conversations moving | `docs/ux/screens/matches.md` |
| Safety: report, block, unmatch, screening, photo moderation | MVP | | `docs/ux/screens/safety-center.md` |
| Notifications with quiet hours | MVP | | `docs/ux/notifications.md` |
| Settings, data export, delete account | MVP | Delete purges birth data | `docs/ux/screens/settings.md` |

## Creative features
| Feature | Phase | What it is | Notes |
| --- | --- | --- | --- |
| **Star Duo stories** | **MVP extra** | After a match, both people can create a shareable story card: two vibe tags, Cosmic Match %, a one-line reason, constellation art. **No names or photos by default**; each person adds their own if they want. Requires both to consent before either can share. | Growth loop. `docs/ux/screens/star-duo-story.md` |
| **Moon Mood** | **MVP extra** | A daily, optional mood status computed from today's transit Moon nakshatra counted from the user's birth nakshatra (the Tara cycle), mapped to 9 friendly moods (e.g. "Social", "Reflective", "Adventurous"). Shown as a small chip on the profile for 24 h; user can override or hide. Never predictive or negative. | Daily reason to open the app. `docs/ux/screens/moon-mood.md` |
| **First-date suggestions by vibe tag** | **MVP extra** | After a match, 3 date-idea categories derived from both vibe tags (e.g. Curious Explorer × Calm Soul → "Morning walk in a big park", "Bookshop + coffee", "Pottery class"). Category templates in MVP; venue partnerships later. | `docs/ux/screens/first-date-ideas.md` |
| Cosmic Hour | v2 | A daily, city-wide synchronized hour (e.g. 21:00–22:00) where online users see each other's "online now" status, get 3 bonus picks of people also online, and replies are highlighted. Concentrates activity to fight liquidity problems. | Measure reply-within-hour uplift |
| Compatibility quests | v2 | Light two-player prompts inside a chat ("Pick one: sunrise trek or late-night drive?"); answering both unlocks a fun insight card tied to a koota ("Your mindset match shows: you both picked…"). | Must never block chat |
| Second-look cards | v2 | Once a week, resurface one passed profile with high Cosmic Match and a fresh reason: "A second look? You two share the same temperament." Max 1/week; never resurface after block/report or explicit "not interested". | |
| Friend compatibility | v2 | Add friends (non-dating, separate graph) to see your Cosmic Match for fun and share it. Viral loop. Never visible in dating. | Friends must consent |
| Vibe tag community events | Later | Offline mixers in Bengaluru by vibe tag families ("Fire Starters' quiz night"), ticketed with partner venues. | Ops-heavy |
| Deep Chemistry report | v2 | Paid long-form compatibility reading for a matched pair | Monetization |
| AI icebreaker rewrite | v2 | LLM rewrites templated openers in the user's tone; always editable, never auto-sent | |
| Date check-in with a friend | v2 | Share date plan + location window with a chosen friend | Safety |
| Government-ID verification (never Aadhaar) | v2 | Higher-trust badge | |
| Incognito | v2 | Only people you like can see you | Plus |
| Voice prompts | v2 | | |
| South Indian porutham variant, Navamsa insights | Later | Alternative matching ruleset | |
| Regional languages, NRI cities | Later | | |

## Explicitly out of scope (forever)
Family/parent accounts, biodata export, caste filters, predictions, remedies, lucky numbers, fake engagement notifications.
