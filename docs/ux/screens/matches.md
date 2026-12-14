# Matches and conversations (Chats tab)

**Route:** `(tabs)/chats` · **Phase:** MVP

## Purpose
One place for new matches (not yet messaged) and ongoing conversations, with gentle urgency via match expiry.

## Layout
```
┌──────────────────────────────┐
│ Chats                        │  large title
│ New matches                  │  h3
│ (◯Riya)(◯Arjun)(◯Zoya) →     │  horizontal avatars 64 with ring = time left
│   6d     2d     18h          │  caption under each
│ ─────────────────────────────│
│ Conversations                │
│ ◯ Karthik  · 88%       2m    │  avatar 56, name, small % chip, time
│   haha same! filter coffee…  │  last message (bold if unread) ●
│ ◯ Neha     · 79%      Yday   │
│   You: Saturday works?       │
│ ─────────────────────────────│
│  ⓘ Matches end after 7 days  │  caption, once
│    without a message.        │
└──────────────────────────────┘
```

## Rules
- Match expiry: 7 days from match without any message (Hypothesis; `docs/product/features.md`). Ring around avatar depletes (rose when < 24 h). Plus: "Extend once" (+7 days). After first message from either side, no expiry.
- "Your move" label when the other person sent the last message > 24 h ago.
- Sort: unread first, then most recent activity.
- Swipe row (iOS) / long-press (Android): Mute, Unmatch, Report.

## States
| State | UI |
| --- | --- |
| Loading | Avatar row skeleton + 5 list skeletons |
| Empty — no matches | Illustration two stars apart; "No matches yet. Likes with a note get more replies." → "Go to picks" |
| Empty — matches but no chats | List area: "Say hi to your new matches — icebreakers are ready." |
| Error | Retry; cached list shown with offline banner |
| Success | As above |

## Accessibility
Avatar: "Riya, new match, 6 days left". Rows: "Karthik, 88 percent Cosmic Match, last message: haha same…, 2 minutes ago, unread".

## Analytics
`matches_viewed {new_count, convo_count}`, `match_extended`, `match_expired` (server).
