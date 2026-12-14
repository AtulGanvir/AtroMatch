# Like with note

**Route:** `like/[userId]` (modal sheet, medium detent) · **Phase:** MVP

## Purpose
Make likes intentional and conversation-ready: like a specific photo or prompt, optionally with a short note. Notes dramatically improve the first message quality (Hypothesis — measure reply rate with vs without note).

## Entry / exit
♥ on a photo/prompt/card. Exit: Send like → sheet closes, card advances (picks) or heart filled (profile); Cancel → closes.

## Wireframe
```
┌──────────────────────────────┐
│            ───               │
│  ┌────────┐                  │
│  │[photo] │  Riya's photo    │  liked item preview (or prompt card quote)
│  └────────┘                  │
│  Add a note (optional)       │
│  ┌────────────────────────┐  │
│  │ Say something about     │  │  multiline, max 150 chars
│  │ this…                   │  │
│  └────────────────────────┘  │
│  💡 Try: "Okay, which Cubbon │  icebreaker suggestion chip (tap to insert)
│     Park bench is the best?" │
│                     120/150  │
│  [        Send like  ♥    ]  │  like colour button
└──────────────────────────────┘
```

## Interactions
- Suggestion chips (max 2) built from the liked prompt + both vibe tags (templates in `docs/matching/vibe-tags.md §4`); never AI-generated in MVP.
- Content filter: no phone numbers/links/abuse; inline error.
- Daily like limit: none for free in MVP (picks are already limited) — revisit with data.
- If the other person already liked you → sending creates a match → match celebration.

## Motion / haptics
Heart pop + particles on send (motion.md); light haptic; sheet dismiss gentle spring.

## States
| State | UI |
| --- | --- |
| Loading | Button spinner "Sending…" |
| Error | "Couldn't send your like." Retry, note preserved |
| Blocked content | Inline red helper "Please remove contact details" |
| Unverified sender | Replaced by "Verify to like" CTA |
| Success | Close; toast "Like sent" (only in profile context) |

## Accessibility
Sheet title "Like Riya's photo". Suggestion chips announced "Suggestion: …, double-tap to use".

## Analytics
`pick_liked {target, with_note, note_len_bucket, used_suggestion}`, `icebreaker_used {surface:"like_note"}`.
