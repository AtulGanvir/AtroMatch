# First-date ideas — MVP extra

**Route:** `first-date/[matchId]` (sheet) · **Phase:** MVP

## Purpose
Turn chat into a date: 3–5 concrete, local first-date ideas tailored to both people's vibe families and shared interests. Matrix: `docs/matching/vibe-tags.md §3`.

## Entry
Chat nudge after ≥ 10 messages each (Hypothesis threshold), chat ⋯ menu, vibe chip sheet teaser.

## Wireframe
```
┌──────────────────────────────┐
│            ───               │
│  Date ideas for you two      │  h1
│  Creative × Explorer         │  vibe families
│ ┌──────────────────────────┐ │
│ │ 🎨 Pottery class + chai   │ │  idea card: title
│ │ You both love making     │ │  why (shared interest / vibe)
│ │ things.                  │ │
│ │ [ Send to Riya ]         │ │  inserts a message into chat
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 🌄 Sunrise at Nandi Hills │ │
│ │ Explorer energy + early  │ │
│ │ birds.                   │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ ☕ Third-wave coffee walk │ │
│ └──────────────────────────┘ │
│  🛡 First date tips: meet in │
│  public, tell a friend ›     │
└──────────────────────────────┘
```

## Rules
- MVP ideas are **generic categories + Bengaluru examples** curated by the team in `packages/shared/content/date-ideas.blr.json` (no venue partnerships, no paid placements in MVP; label any future sponsored idea "Sponsored").
- Ideas always public places; safety tip link always present.
- "Send to Riya" posts "How about a pottery class + chai this weekend? 🎨" (editable in composer before sending).

## States
Loading (3 skeleton cards), empty (fallback to 3 universal ideas: coffee walk, street-food crawl, bookshop browse), error (retry), success.

## Analytics
`first_date_ideas_opened {source}`, `date_idea_sent {idea_id}`, later `date_feedback_submitted` (v2 check-in).
