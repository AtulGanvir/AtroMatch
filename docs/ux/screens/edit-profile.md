# Edit profile

**Route:** `(tabs)/profile/edit` · **Phase:** MVP

## Purpose
Edit photos, prompts, basics, lifestyle, interests, and visibility of each field.

## Wireframe
```
┌──────────────────────────────┐
│ Cancel     Edit profile  Save│  (iOS) / ← Edit profile ✓ (Android)
│ [ Edit ] [ Preview ]         │  segmented
│ Photos (drag to reorder)     │  same grid as onboarding 07
│ Prompts                      │  3 prompt cards (edit/replace/remove)
│ About                        │
│  Work            Designer ›  │
│  Education    NIFT  ›        │
│  Height          5'6" ›      │
│  Languages   Kannada… ›      │
│  Lifestyle  Veg · Socially › │
│  Interests (7)            ›  │
│  Intent      Long-term   ›   │
│ Birth details                │
│  Birth date, time, place  🔒›│  → confirmation: "You can change this once"
│ Visibility                   │
│  Show my gender         [●]  │
│  Show distance          [●]  │
│  Show Moon Mood         [●]  │
└──────────────────────────────┘
```

## Rules
- Autosave per field with "Saved" caption (150 ms fade) — Save button on iOS kept for familiarity.
- Name change: limited to once per 30 days (anti-impersonation; Hypothesis policy). DOB change via support only.
- Birth details change allowed once post-onboarding (recomputes chart, vibe, scores) — `docs/matching/vedic-engine.md §3`.
- Photo changes re-run moderation; main photo change re-checks face match vs verification (may require re-verify).

## States
| State | UI |
| --- | --- |
| Loading | Skeleton rows |
| Error — save | Inline per row "Couldn't save" + retry |
| Validation | Inline helper text |
| Success | "Saved" |

## Analytics
`profile_field_edited {field}`, `birth_data_changed`.
