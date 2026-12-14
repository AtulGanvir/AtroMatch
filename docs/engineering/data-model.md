# Data model (PostgreSQL 16 + PostGIS)

Conventions: `uuid` PKs (v7), `timestamptz` everywhere (UTC), soft delete only where stated, snake_case. **Bold** = encrypted at application level (envelope encryption with KMS data keys, see `security-privacy.md`). All tables have `created_at`, `updated_at`.

```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--o| birth_data : has
  users ||--o| charts : has
  users ||--o{ photos : uploads
  users ||--o{ profile_prompts : answers
  users ||--|| preferences : sets
  users ||--|| astro_settings : sets
  users ||--o{ picks : receives
  users ||--o{ likes : sends
  matches ||--o{ messages : contains
  users ||--o{ blocks : creates
  users ||--o{ reports : files
  users ||--o{ verifications : completes
  users ||--o{ devices : registers
  users ||--o{ notifications : gets
  users ||--o{ subscriptions : buys
  users ||--o{ consents : gives
  koota_pairs }o--o{ charts : "looked up by pada_index"
```

## Identity
**users**: id, phone_e164 (**encrypted** + `phone_hash` HMAC for lookup, unique), status enum(active, paused, banned, deleted), onboarding_step smallint, is_verified bool, last_active_at, timezone (IANA), locale, deleted_at.

**auth_sessions**: id, user_id, refresh_token_hash, device_id, expires_at, revoked_at.

**consents**: id, user_id, kind enum(terms, privacy, biometric_verification, sensitive_religion, marketing, star_duo_sharing), version, granted bool, granted_at, withdrawn_at, ip_hash, app_version. Append-only.

## Profile
**profiles**: user_id PK, first_name, date_of_birth (**encrypted**; `age_years` derived nightly + `birth_year`), gender enum + gender_custom, show_gender bool, show_me enum[](men, women, everyone), intent enum, height_cm, job_title, company, education, languages text[], diet, drinking, smoking, workout, religion (nullable, sensitive), interests text[] (keys), vibe_tag_key, location geography(Point) (current, coarse: rounded to ~1 km), city, show_distance bool, completeness smallint, moon_mood_override (key, until).

**photos**: id, user_id, position smallint, s3_key, width, height, blurhash, moderation_status enum(pending, approved, rejected), rejection_reason, face_detected bool, phash, created_at. Unique (user_id, position).

**profile_prompts**: id, user_id, prompt_id (from library), answer text(200), position.

## Astro
**birth_data**: user_id PK, **birth_date_local**, **birth_time_local** (nullable), **time_mode** enum(exact, rough, unknown) + **rough_window**, **place_id**, **lat**, **lon**, tz_id, followup_answer, changes_left smallint default 1. Entire row's sensitive fields encrypted; never returned by public APIs.

**charts**: user_id PK, engine_version, ruleset_hash, moon_sidereal_lon numeric(9,6), nakshatra smallint(1–27), pada smallint(1–4), pada_index smallint(0–107), rashi smallint(1–12), lagna smallint null, mars_house_from_lagna null, mars_house_from_moon, manglik enum(none, partial, full), manglik_estimated bool, approx bool, alt_pada_index smallint null, computed_at.

**astro_settings**: user_id PK, weight enum(off, light, balanced, stars_first) default balanced, soft_gate bool, share_manglik bool default false, show_moon_mood bool default true, attitude_answer enum.

**koota_pairs**: version, kind enum(directed, symmetric), a_pada smallint, b_pada smallint, varna, vashya, tara, yoni, graha_maitri, gana, bhakoot, nadi (numeric(3,1)), raw_total, adjusted_total, bhakoot_cancelled bool, nadi_cancelled bool, cosmic_pct smallint. PK (version, kind, a_pada, b_pada). 11,664 rows per kind. Directed: `a = bride/female-role row, b = groom` per `vedic-engine.md`.

**moon_moods**: user_id, date_local, tara_r smallint(1–9), mood_key. PK (user_id, date_local).

## Matching
**preferences**: user_id PK, age_min, age_max, distance_km, dealbreakers jsonb (intent[], smoking[], diet[], languages[]), plus_filters jsonb (min_cosmic_pct, …).

**picks**: id, user_id, candidate_id, drop_date_local, position, score_total numeric, components jsonb {A,P,M,R,Q}, cosmic_pct, reasons jsonb (keys), likes_you bool, seen_at, acted enum(null, liked, passed, expired). Unique (user_id, candidate_id, drop_date_local).

**exposures**: candidate_id, date_local, impressions int — for fairness caps.

**likes**: id, from_user, to_user, target_type enum(photo, prompt, profile), target_id, note text(150), created_at, status enum(pending, matched, passed, withdrawn). Unique (from_user, to_user).

**passes**: from_user, to_user, created_at, resurfacing_after (second-look cards v2).

**matches**: id, user_a, user_b (a < b), created_at, expires_at (null after first message), extended bool, unmatched_by, unmatched_at, cosmic_pct_snapshot, first_message_at.

**messages**: id (ulid for ordering), match_id, sender_id, body text(1000) (**encrypted at rest** via column encryption — product decision in M5: KMS envelope vs DB-level TDE only; default envelope), created_at, delivered_at, read_at, flagged bool. Partition by month when > 50M rows.

## Safety
**blocks**: blocker_id, blocked_id, created_at. PK both.

**reports**: id, reporter_id, reported_id, category enum, details text, message_ids uuid[], status enum(open, actioned, dismissed), priority, assigned_to, resolved_at, action enum.

**verifications**: id, user_id, vendor, kind enum(liveness_selfie, id_document_v2), result enum(pass, fail, manual_pending, manual_pass, manual_fail), face_match_score numeric, attempts, decided_at. **No media stored after decision.**

**moderation_events**: id, subject_type, subject_id, model, label, score, action, created_at.

**audit_log**: id, actor (user/admin/system), action, subject, metadata jsonb (no PII), created_at. Append-only.

## Notifications and devices
**devices**: id, user_id, platform enum(ios, android), push_token, app_version, locale, last_seen_at, push_enabled bool.

**notifications**: id, user_id, category, template_key, payload jsonb (ids only), dedupe_key, scheduled_for, sent_at, opened_at. Unique (user_id, dedupe_key).

**notification_settings**: user_id PK, categories jsonb, quiet_start time default '23:00', quiet_end time default '08:00', show_previews bool.

## Billing
**subscriptions**: id, user_id, provider enum(app_store, play, promo), product_id, entitlement enum(plus), status, started_at, expires_at, auto_renew, original_transaction_id, raw_last_event jsonb.

**purchases**: id, user_id, sku (boost, deep_chemistry), provider, amount_minor, currency, status, created_at.

## Indexes (initial)
- `profiles USING GIST (location)`; `(gender, age_years)` partial where active & verified.
- `picks (user_id, drop_date_local)`; `likes (to_user, status)`; `matches (user_a)`, `(user_b)`; `messages (match_id, id DESC)`.
- `koota_pairs` PK covers lookup; also kept in API memory.

## Retention (see security-privacy.md)
Messages: kept while match active; deleted 30 days after unmatch except where under a report hold. Verification media: deleted on decision. Deleted accounts: hard delete within 30 days; backups age out within 35 days (Hypothesis policy pending legal review).
