# Settings

**Route:** `settings/index` and children · **Phase:** MVP

## Structure
```
┌──────────────────────────────┐
│ ← Settings                   │
│ DISCOVERY                    │  overline groups
│  Preferences (age, distance, │
│  dealbreakers)            ›  │
│  Astrology            Balanced › → settings-astrology.md
│ ACCOUNT                      │
│  Phone number             ›  │
│  {appName} Plus           ›  │
│  Restore purchases        ›  │
│ NOTIFICATIONS             ›  │  per-category toggles + quiet hours + previews
│ PRIVACY                      │
│  Read receipts          [●]  │
│  Show distance          [●]  │
│  Show Moon Mood         [●]  │
│  Allow Star Duo sharing [●]  │
│  Download my data         ›  │
│  Consent history          ›  │
│ ACCESSIBILITY                │
│  Theme  System / Light / Dark│
│  Reduce celebration effects [○]
│  Haptics                [●]  │
│ SAFETY                       │
│  Safety center            ›  │
│  Blocked people           ›  │
│ HELP                         │
│  Help & FAQ · How this works │
│  Contact support             │  mailto from config supportEmail
│  Community guidelines, Terms,│
│  Privacy policy              │
│ ─────────────────────────────│
│  Pause my profile         ›  │
│  Log out                     │
│  Delete account           ›  │  danger text
│  Version 0.1.0 (build 12)    │
└──────────────────────────────┘
```

## Key flows
- **Pause:** hidden from picks and likes, matches kept, chat works. Unpause anytime.
- **Delete account:** reason (optional) → explain consequences → type "DELETE" or confirm dialog → immediate hide; data erasure per `docs/engineering/security-privacy.md` (backups purge within the stated window). Required in-app by Apple and Google.
- **Download my data:** request → email/export link within 7 days (Hypothesis SLA; check DPDP rules).
- **Consent history:** list of consents (terms version, biometric for verification, sensitive fields like religion, marketing) with withdraw toggles where applicable.
- Notifications sub-screen: categories from `docs/ux/notifications.md`, quiet hours 23:00–08:00 editable, "Show message previews".

## States
Loading skeleton; errors inline per toggle (revert + toast); success silent with toggle state.

## Accessibility
Native list semantics; toggles with labels and state; groups as headers.

## Analytics
`settings_changed {key, value}` (no PII), `account_paused`, `account_deleted {reason}`.
