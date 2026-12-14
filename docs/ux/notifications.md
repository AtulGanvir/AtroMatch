# Notifications

Principles: **useful, honest, rare.** Never fake activity (no "Someone liked you!" when nobody did). Every notification deep-links. Users control each category.

## Channels / categories
| Category (Android channel / iOS category) | Default | Examples |
| --- | --- | --- |
| Matches | On | "It's a match with Riya" |
| Messages | On | "Riya: haha same! filter coffee or…" (preview text setting: on/off) |
| Daily picks | On | "Your 12 picks are here ✨" |
| Likes | On | "Someone new liked you" (Plus: "Arjun liked your photo") |
| Reminders | On | "Your match with Riya ends tomorrow" |
| Safety | On (can't fully disable critical safety) | "We removed someone you matched with for breaking guidelines" |
| Moon Mood & Cosmic tips | Off by default | "Moon Mood today: Adventurous" |
| Product updates | Off by default | New features |

## Triggers and rules
| Trigger | Copy | Timing / cap |
| --- | --- | --- |
| New daily drop | "Your {n} picks are here ✨ Top one: {pct}% Cosmic Match" (the % part omitted when astrology is Off) | 19:00 local (`config/app.json → dailyPicksDropLocalTime`), max 1/day, skipped if the user opened the app in the last 60 min |
| New match | "It's a match with {name}" | Immediate |
| New message | "{name}: {preview}" | Immediate; collapse per conversation; max 1 per conversation per 5 min when app backgrounded |
| New like (free) | "Someone new liked you — they'll appear in your picks" | Batched, max 1/day |
| New like (Plus) | "{name} liked your {photo/answer}" | Batched hourly |
| Match expiring | "Your match with {name} ends tomorrow — say hi?" | Once, 24 h before expiry |
| Unanswered message nudge | "{name} is waiting for your reply" | Once after 24 h, never repeated |
| Verification result | "You're verified ✓" / "Verification needs another try" | Immediate |
| Report outcome | "Thanks — we've reviewed your report" | Immediate, no details about the other person beyond action taken where lawful |
| Inactivity win-back | "New people joined near you this week" (only if true) | Max 1/week, stop after 3 unopened |

Global caps: max **4 non-message notifications per day**. Quiet hours **23:00–08:00** local (messages and matches deliver silently / held; safety exempt). User-adjustable in Settings → Notifications.

## Permission ask
- Not on first launch. Pre-prompt after the user's first like ("Want to know when it's mutual?") or on the first-picks screen, then the OS prompt. If declined, a banner in Likes/Chats offers re-enabling via system settings, at most once a week.
- Android 13+: runtime POST_NOTIFICATIONS. iOS: standard authorisation (alert, badge, sound).

## Privacy
- Lock-screen previews: setting "Show message previews" (default on); names can be hidden ("New message") for discretion — important for users who share phones.
- No birth data, scores or sensitive info in push payloads beyond names; payload contains IDs only, text fetched/rendered via notification service extension where needed (v2).

## Implementation
Server: notification service in `services/api` with BullMQ scheduled jobs; per-user timezone; deduplication keys; Expo push service or direct FCM/APNs. Events logged as `notification_sent`, `notification_opened` (see `docs/engineering/analytics-events.md`).
