# Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Copy risk (Tinder, TrulyMadly, Vedic apps) | Concept is easy to replicate | Win one city's liquidity; best-in-class copy and design; vibe-tag culture; speed |
| Thin pools, gender imbalance | The #1 killer of astro dating apps (NUiT, Struck shut down; Astroverse reviewers complain high-score profiles never appear) | One city; ratio-gated invites; ranking over hard astro gates; fewer picks rather than weak ones |
| Misleading % scores | Users may over-trust "92%" | Published curve; raw x/36 one tap away; "one signal, not a verdict" copy; no "soulmate" language |
| Accuracy disputes | Ayanamsa, cancellation rules, Vashya/Gana table variants differ across sources | One documented ruleset (`vedic-engine.md`), configurable tables, golden tests, reference cross-checks |
| Superstition / scientific validity | No controlled evidence that chart matching predicts relationship outcomes | Astrology Off is first-class; no predictions/remedies; framed as personality language |
| Caste sensitivity | Varna koota maps to caste categories traditionally | Label "Shared values"; never show varna names; no caste filter |
| Manglik stigma | Historically harmed women | Private, opt-in dealbreaker only; never public; never a badge; graded and estimated if no birth time |
| Gendered rules | Some kootas assume bride/groom | Compute both directions and average for same-gender and non-binary pairs |
| Safety | Fakes, harassment, scams | Mandatory liveness; women-first; message screening; human review within 24 h |
| **DPDP Act (India)** | Rules notified 13 Nov 2025; Consent Manager provisions from 13 Nov 2026; most Data Fiduciary obligations (notice, consent, security, breach reporting, rights, penalties) from **13 May 2027** | Build to the full obligations from day one: notices, granular consent records, purpose limitation, deletion, breach plan, India residency, 18+ only. See `docs/engineering/security-privacy.md` |
| **Apple guideline 4.3(b)** | Dating and fortune telling are named saturated categories | Differentiated product; App Review notes; no fortune-telling metadata |
| **Swiss Ephemeris licence** | AGPL-3.0; closed-source network use requires the paid Professional Licence (CHF 700 per astro.com price list) | Buy the licence before production or open-source the astro-engine |
| Birth data breach | Highly sensitive | Envelope encryption, separate key, minimal access, never logged |
| Novelty fade | Astro apps spike then churn | Product must be a great dating app with astrology Off; Moon Mood and picks give daily reasons to return |
