# Analytics events

Tool: PostHog (cloud region with acceptable data residency or self-hosted in ap-south-1 — decide in M0). Client events via `posthog-react-native`; server events (matches, picks built, notifications) from the API. **No PII** in properties: no names, phone numbers, birth data, message content, precise location, religion. `distinct_id` = internal user UUID. Respect consent: analytics consent is part of the privacy notice; marketing attribution only with marketing consent.

Common properties on every event: `app_version`, `platform`, `locale`, `astro_weight`, `is_plus`, `city_cluster` (coarse), `experiment_variants`.

## Onboarding and activation
| Event | Properties | Trigger |
| --- | --- | --- |
| app_opened | cold, ms_to_interactive | app start |
| onboarding_step_viewed | step | screen shown |
| onboarding_step_completed | step, duration_ms, (step-specific enums) | Continue success |
| otp_requested / otp_verified / otp_failed | attempts, reason | auth |
| birth_time_mode_selected | mode (exact/rough/unknown), followup_asked, followup_answered | 05 submit |
| chart_computed | ms, approx | server |
| vibe_revealed | tag_key, approx | 06 complete |
| photo_uploaded / photo_rejected | slot, source / reason | 07 |
| verification_started / verification_completed | result, attempts | 08 |
| astro_attitude_selected | answer | 11 |
| astro_weight_set | value, surface | 11 / settings |
| onboarding_completed | total_ms | 12 |
| first_picks_shown | count, ms | 12 |
| coach_mark_dismissed | id | 12 |
| notification_permission | result, surface | pre-prompt |

## Discovery
| Event | Properties |
| --- | --- |
| pick_viewed | pick_id, position, cosmic_pct (null if hidden), likes_you |
| pick_liked | pick_id?, target (photo/prompt/profile), with_note, note_len_bucket, used_suggestion, cosmic_pct |
| pick_passed | method (button/swipe), position, cosmic_pct |
| picks_caught_up | count |
| profile_viewed | source, cosmic_pct |
| why_matched_opened | surface (card/profile/chat/celebration), cosmic_pct |
| vedic_terms_toggled | on, surface |
| vibe_chip_opened | tag_key, own (bool) |
| how_it_works_opened | surface |
| likes_viewed | count, is_plus |
| like_back | cosmic_pct |

## Matches and chat
| Event | Properties |
| --- | --- |
| match_created (server) | match_id, cosmic_pct, with_note, source |
| match_celebration_cta | cta (say_hi/share/browse) |
| message_sent | match_id, is_first, used_icebreaker, len_bucket |
| icebreaker_used | source (vibe/mood/prompt), surface (chat/like_note) |
| conversation_10_messages (server) | match_id, hours_since_match — **north star input** |
| first_date_ideas_opened | source |
| date_idea_sent | idea_id |
| date_feedback_submitted (v2) | met (yes/no/planned), rating |
| match_extended / match_expired | |
| unmatch | reason? |

## Sharing and extras
| Event | Properties |
| --- | --- |
| share_card_shared | surface (onboarding/profile/star_duo), target (instagram/whatsapp/other) |
| star_duo_shared | template, target |
| moon_mood_viewed / moon_mood_overridden | to |

## Safety
| Event | Properties |
| --- | --- |
| report_submitted | category, with_details, from_surface |
| user_blocked | from_surface |
| safety_center_opened | source |
| helpline_tapped | number |

## Monetization
| Event | Properties |
| --- | --- |
| paywall_viewed | surface |
| purchase_started | sku |
| purchase_completed | sku, price, currency |
| purchase_failed | reason |

## Notifications and settings
| Event | Properties |
| --- | --- |
| notification_sent (server) / notification_opened | category, template_key |
| settings_changed | key, value |
| account_paused / account_deleted | reason? |

## Experiments
Feature flags + experiments in PostHog. Planned: astro lift (Balanced vs Off for comparable users — measure like→match and reply rate), curved % vs raw x/36 display, Why-you-matched row order, low-score card display variant, match expiry 7 vs 14 days.
