# Likes (Liked you tab)

**Route:** `(tabs)/likes` · **Phase:** MVP

## Purpose
Show incoming likes. Plus sees everyone with their note; free users see a count and get likers mixed into their daily picks (core loop never gated).

## Layout — Plus (and women in launch cities in year 1, per `docs/product/monetization.md`)
```
┌──────────────────────────────┐
│ Likes                    12  │
│ ┌──────────┐ ┌──────────┐    │  2-col grid of cards 4:5
│ │ [photo]  │ │ [photo]  │    │
│ │ Arjun 29 │ │ Zoya 26  │    │
│ │ 88% ◯    │ │ 74% ◯    │    │
│ │ "Liked   │ │ "Liked   │    │
│ │ your     │ │ your     │    │  what they liked + note excerpt
│ │ Sunday…" │ │ photo"   │    │
│ └──────────┘ └──────────┘    │
└──────────────────────────────┘
```
Tap → profile detail with "Like back" / "Pass" sticky bar (like back = instant match).

## Layout — Free
```
┌──────────────────────────────┐
│ Likes                        │
│  ┌─────┐┌─────┐┌─────┐       │  blurred tiles (heavy blur, no faces discernible)
│  │░░░░░││░░░░░││░░░░░│       │
│  └─────┘└─────┘└─────┘       │
│  12 people like you          │  h2
│  They'll show up in your     │
│  daily picks, marked         │
│  "Likes you".                │
│  [  See them all with Plus ] │  secondary (not primary — no hard sell)
└──────────────────────────────┘
```

## States
| State | UI |
| --- | --- |
| Loading | Grid skeleton |
| Empty | "No likes yet. A note on your likes and a complete profile help." → "Improve profile" |
| Error | Retry |
| Success | As above |

## Accessibility
Blurred tiles are hidden from screen readers; the count sentence is read.

## Analytics
`likes_viewed {count, is_plus}`, `like_back {cosmic_pct}`, `paywall_viewed {surface:"likes"}`.
