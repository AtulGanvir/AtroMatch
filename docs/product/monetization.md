# Monetization

## Rules
1. **Never gate the core loop:** daily picks, Cosmic Match + reasons, Why you matched, chat with matches, safety tools.
2. **Turn on paid tiers only after a city hits its liquidity and retention milestones** (see `launch-plan.md`). Monetizing too early starves the pool.
3. Women get Plus free in year one in launch cities (gender-balance lever).
4. Never sell visibility in a way that breaks fairness caps (Boost still respects `docs/matching/ranking.md` diversification).

## Tiers — prices are **Hypotheses** anchored on Aisle (₹99/week) and Tinder Gold (₹549/month); not conversion data
| Tier | Price (Hypothesis) | Includes | Never gated |
| --- | --- | --- | --- |
| Free | ₹0 | 10–15 daily picks, Standouts, Cosmic Match + reasons, Why you matched, unlimited chat with matches, Star Duo, Moon Mood, first-date ideas, all safety | — |
| Plus | ₹99/week or ₹299/month (UPI autopay, App Store / Play billing) | See who liked you, +10 picks/day, rewind last pass, advanced filters (min Cosmic Match, lifestyle hard filters), extend a match once more, incognito (v2) | Reasons, chat, safety |
| Boost | Per use (price TBD) | Top of picks in your area for one evening drop | Fairness caps still apply |
| Deep Chemistry report | One-time per match (price TBD) | Long-form, plain-English compatibility reading for the two of you (both must consent) | Basic breakdown stays free |

## Store billing
In-app digital goods must use Apple In-App Purchase and Google Play Billing (with India's alternative billing options where permitted by Google policy at the time — check before launch). Server-side receipt validation; entitlements stored in `subscriptions` (see `docs/engineering/data-model.md`). Consider RevenueCat to unify.

## Metrics to watch
Paid conversion by gender and age, ARPPU, refund rate, and whether paying reduces free users' match rates (must not).
