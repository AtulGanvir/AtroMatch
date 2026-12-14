# Report and block

**Route:** `safety/report/[userId]` (full-screen modal) · **Phase:** MVP

## Purpose
Fast, private, trauma-informed reporting. Reported users disappear from the reporter immediately.

## Entry
Profile ⋯, chat ⋯, long-press on a message or card, Safety center.

## Flow
1. **Reason** (single select): Fake profile / scam · Inappropriate photos · Harassment or abusive messages · Asked for money · Underage · Hate speech · Off-platform behaviour / safety concern · Something else.
2. **Details** (optional): text 500 chars; attach messages (auto-included if from chat, user can deselect); screenshots (v2).
3. **Also block?** pre-checked toggle "Block Riya" + "Unmatch" if matched.
4. **Confirmation**: "Thanks for telling us. Riya won't be able to see you or contact you. We'll review this." Link to Safety center.

```
┌──────────────────────────────┐
│ ✕   Report Riya              │
│ What happened?               │
│ ○ Fake profile or scam       │
│ ○ Inappropriate photos       │
│ ○ Harassment or abuse        │
│ ○ Asked for money            │
│ ○ Seems under 18             │
│ ○ Hate speech                │
│ ○ Safety concern offline     │
│ ○ Something else             │
│ [         Next            ]  │
└──────────────────────────────┘
```

## Rules
- Reported user is **not notified** who reported. Block is silent (they see "This conversation has ended").
- Severe categories (underage, safety concern) → priority queue; target first review < 24 h (Hypothesis SLA).
- Block-only path: ⋯ → Block → confirm dialog (no reason needed).
- Moderation console out of scope for app; admin tooling spec in `docs/engineering/architecture.md`.

## States
Loading (submitting spinner), error (retry, text kept), success (confirmation). Offline → queue and submit when online.

## Accessibility
Radio list; focus to confirmation heading on success.

## Analytics
`report_submitted {category, with_details, from_surface}`, `user_blocked {from_surface}`.
