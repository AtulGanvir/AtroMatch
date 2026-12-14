# Chat

**Route:** `(tabs)/chats/[matchId]` · **Phase:** MVP

## Purpose
Real-time 1:1 messaging with icebreakers seeded by vibe tags, prompts and Moon Mood; safety always one tap away.

## Wireframe
```
┌──────────────────────────────┐
│ ← ◯ Riya ✓   92% ◯   🛡  ⋯  │  header: avatar → profile, % chip → why, shield → safety
│ ─────────────────────────────│
│        Matched 15 Nov        │  system caption
│  ┌────────────────────────┐  │
│  │ Riya liked your photo: │  │  like note card (if any)
│  │ "Which Cubbon Park     │  │
│  │  bench is the best?"   │  │
│  └────────────────────────┘  │
│  Icebreakers                 │  (only before first message)
│  [ Magnetic Muse meets       │  chip cards, tap → inserts into composer
│    Curious Explorer: best    │
│    spontaneous trip? ]       │
│  [ Your Moon Moods: Cozy +   │
│    Adventurous — chai or     │
│    road trip? ]              │
│  [ Ask about "My ideal       │
│    Sunday" ]                 │
│                              │
│                ┌──────────┐  │
│                │ Hey! 😊   │  │  outgoing bubble (brand.primary, onPrimary text)
│                └──────────┘✓✓│  delivered/read (read receipts toggle)
│  ┌──────────────┐            │
│  │ hi! haha     │            │  incoming bubble (surface)
│  └──────────────┘            │
│  💡 First-date ideas for you two ›  (after ~10 messages each)
│ ─────────────────────────────│
│ [ + ] [ Message…         ] ➤ │  composer; + = photo (v2), GIF (v2)
└──────────────────────────────┘
```

## Interactions
- Send text (max 1000 chars); emoji; long-press message: Copy, Report message.
- Typing indicator, delivered/read ticks (read receipts can be turned off; then neither side sees them).
- Icebreakers: 3 chips, generated from templates (`docs/matching/vibe-tags.md §4`) + shared prompts + Moon Moods. Disappear after first message.
- First-date ideas nudge after both sent ≥ 10 messages (Hypothesis threshold) → first-date-ideas sheet.
- First message safety check: messages with contact info / payment requests / links → soft warning to the recipient: "Be careful sharing money or personal details" (does not block in MVP).
- Unmatch from ⋯ → confirmation dialog → chat removed for both.
- Photos/voice notes: v2 (photo sending only after both sent 5+ messages).

## Realtime
Socket.IO namespace `/chat`; optimistic send with local id; retry queue offline; push for backgrounded app (see notifications.md). History paginated 50/page.

## States
| State | UI |
| --- | --- |
| Loading | Header + 6 bubble skeletons |
| Empty (new match) | Like note card + icebreakers + "Say hi to Riya 👋" placeholder in composer |
| Error — send failed | Bubble with red ! "Not sent. Tap to retry." |
| Offline | Banner "You're offline — messages will send when you're back" |
| Unmatched / blocked by other | Composer replaced: "This conversation has ended." |
| Success | As above |

## Motion / haptics
Outgoing bubble slides up 8 px + fade 150 ms; light haptic on send (setting). Keyboard-avoiding with native keyboard animation (react-native-keyboard-controller).

## Accessibility
Bubbles read "You said: …, 7:42 pm, read" / "Riya said: …". Icebreaker chips are buttons. Composer label "Message Riya".

## Analytics
`message_sent {match_id, is_first, used_icebreaker, len_bucket}`, `icebreaker_used {source: vibe|mood|prompt}`, `first_date_ideas_opened`, `unmatch {reason?}`. Never log message content.

## Platform notes
iOS: interactive keyboard dismiss. Android: `adjustResize` with edge-to-edge insets; predictive back closes keyboard first.
