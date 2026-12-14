# Key metrics

**North star:** conversations reaching **10+ messages** per weekly active user.

| Metric | Why | Event source (`analytics-events.md`) |
| --- | --- | --- |
| Onboarding completion; % verified; % with exact/rough/unknown birth time | Activation, trust, data quality | `onboarding_step_completed`, `verification_completed`, `birth_time_mode_selected` |
| Picks viewed / acted on per day | Is curation working? | `pick_viewed`, `pick_liked`, `pick_passed` |
| Like → match rate; match → first message within 24 h | Ranking quality, conversation starters | `match_created`, `message_sent` |
| Women's reply rate and share of actives, by city cluster | Pool health | derived |
| Why you matched tap rate; Show Vedic terms rate | Is the astrology layer valued? | `why_matched_opened`, `vedic_terms_toggled` |
| Vibe tag share card + Star Duo shares | Organic growth | `share_card_shared`, `star_duo_shared` |
| **Astro lift (A/B):** match & reply rate with Balanced vs Off for comparable users | Proves the engine helps, not just entertains | experiment framework |
| Icebreaker usage and reply rate on icebreaker openers | | `icebreaker_used` |
| D1 / D7 / D30 retention; "Did you meet?" yes rate | PMF | `date_feedback_submitted` |
| Reports per 1K users; median time to action | Safety | `report_submitted`, admin |
| Paid conversion (after Phase 3) | Business | `purchase_completed` |

No targets are set here yet — set them from Phase 0/1 data (Hypothesis-free until measured).
