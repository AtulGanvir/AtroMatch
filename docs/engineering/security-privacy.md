# Security and privacy

**Not legal advice.** Get an Indian privacy lawyer to review before launch.

## 1. Legal landscape (India)
- **Digital Personal Data Protection Act, 2023 (DPDP Act)** and **DPDP Rules, 2025**. Rules notified **13 Nov 2025**; Consent Manager provisions apply from **13 Nov 2026**; most substantive obligations (notice, consent, security safeguards, breach notification, rights, children's data) from **13 May 2027** — per the timeline summarised at [dpdpr.in](https://dpdpr.in/) (verify against the official Gazette/MeitY before launch). We design for full compliance from day one.
- **IT Act 2000 + IT (Intermediary Guidelines and Digital Media Ethics Code) Rules 2021**: grievance officer, takedown timelines, user-reporting mechanism (applicable as a platform hosting user content).
- **TRAI DLT** registration for SMS OTP templates.
- **App store rules:** in-app account deletion; privacy labels / Data safety must match reality.

## 2. Data classification
| Class | Examples | Controls |
| --- | --- | --- |
| Highly sensitive | Birth date/time/place, phone, religion, verification biometrics, messages, precise location | Application-level envelope encryption (AES-256-GCM data keys wrapped by AWS KMS CMK), strict access, never in logs/analytics |
| Sensitive | Photos, prompts, preferences, manglik status, chart | Private S3 + signed URLs; manglik visible only by mutual opt-in |
| Derived public | Age, vibe tag, Moon Mood, Cosmic % to a viewer | Shown per product rules |
| Operational | Device tokens, app version, IP (hashed) | Retention-limited |

**Never collected:** caste, gotra, Aadhaar number, income. (No Aadhaar-based verification in MVP.)

## 3. Principles mapped to DPDP
| DPDP concept | Our implementation |
| --- | --- |
| Notice + consent (specific, informed, itemised) | Onboarding consent screen (01) with layered notice; separate consents for biometric verification and religion; `consents` table, versioned; withdraw in Settings → Privacy → Consent history |
| Purpose limitation | Birth data used only for chart computation; documented purposes per field |
| Data minimisation | City-level birth place; coarse current location (~1 km); no contacts upload in MVP |
| Accuracy + correction | Edit profile; birth details correction once + support path |
| Erasure | Delete account → immediate hide, hard delete ≤ 30 days, backups ≤ 35 days (Hypothesis policy) |
| Security safeguards | Encryption, access control, logging, breach response (below) |
| Breach notification | Incident runbook: notify the Data Protection Board and affected users per Rules timelines (DPDP Rules require intimation; confirm exact hours with counsel) |
| Children | 18+ only; DOB gate; reports for suspected minors prioritised |
| Grievance redressal | In-app support + published grievance officer contact; response SLA per Rules |
| Data residency | Primary storage in AWS ap-south-1 (Mumbai). Vendors processing outside India listed in privacy policy |

## 4. Technical controls
- **Transport:** TLS 1.2+ everywhere, HSTS; certificate pinning not used in MVP (operational risk) — revisit.
- **At rest:** RDS encryption + envelope encryption for highly sensitive columns (`docs/engineering/data-model.md` bold fields). Per-user data key cached in memory ≤ 5 min. Key rotation yearly.
- **Phone lookup:** HMAC-SHA256 with a secret pepper for `phone_hash`.
- **AuthN:** OTP (6 digits, 5 min TTL, 5 attempts), JWT RS256 short-lived, refresh rotation with reuse detection, device binding.
- **AuthZ:** every query scoped by user; block lists applied in every read path (profiles, picks, likes, chat). Integration tests assert blocked users are invisible.
- **Photos:** private bucket, pre-signed uploads restricted by content-type/size, EXIF stripped, signed CDN URLs (TTL 1 h).
- **Secrets:** AWS Secrets Manager; no secrets in repo or app bundle (Expo public env only for non-secrets).
- **Mobile:** tokens in SecureStore (Keychain/Keystore); no PII in AsyncStorage; screenshots allowed except verification screen (Android FLAG_SECURE).
- **Logging:** structured logs with PII redaction middleware; analytics events carry user id (pseudonymous) only — no names, phones, birth data, message content.
- **Abuse:** rate limits, device fingerprint (privacy-preserving), image moderation, scam-keyword heuristics in chat, bans propagate to phone hash + device.
- **Vendors:** DPAs with SMS, liveness, moderation, analytics, push vendors; prefer Indian-region processing.
- **Security testing:** dependency scanning (Dependabot/Snyk), SAST (CodeQL), secrets scanning, pre-launch third-party pentest.

## 5. Astrology-specific sensitivities
- Manglik and caste are culturally loaded. Manglik is private + mutual opt-in; caste is never collected; Varna is relabelled "Shared values" and weighted at 1/36 only. No feature may filter by community.
- Never present astrology as deterministic or as health/financial advice; disclaimer in How this works: "For fun and self-reflection. Your choices are yours."

## 6. Swiss Ephemeris licence
AGPL-3.0 or Swiss Ephemeris Professional Licence (CHF 700, [astro.com price list](https://www.astro.com/swisseph/swephprice_e.htm)). Buy before production or open-source `services/astro-engine` under AGPL. Track in `docs/product/risks.md`.
