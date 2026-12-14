# Navigation and information architecture

## Tabs (bottom bar, 4)
| Tab | Icon (Phosphor) | Route | Badge |
| --- | --- | --- | --- |
| Picks | `Sparkle` | `/(tabs)/picks` | gold dot when a new drop arrives |
| Likes | `Heart` | `/(tabs)/likes` | count of new likes (number for Plus, dot for free) |
| Chats | `ChatsCircle` | `/(tabs)/chats` | unread conversations count |
| Profile | user avatar | `/(tabs)/profile` | dot when profile completeness < 80% |

Default tab: Picks. Labels always visible.

## Expo Router file structure (target)
```
apps/mobile/app/
  _layout.tsx                 # providers, theme, fonts, auth gate
  index.tsx                   # redirect: onboarding vs tabs
  (onboarding)/
    _layout.tsx               # stack, progress bar
    welcome.tsx               # 01
    phone.tsx                 # 02 (+ otp step inside)
    basics.tsx                # 03
    birth-place.tsx           # 04
    birth-time.tsx            # 05
    vibe-reveal.tsx           # 06
    photos.tsx                # 07
    verification.tsx          # 08
    prompts.tsx               # 09
    lifestyle.tsx             # 10
    preferences.tsx           # 11
    first-picks.tsx           # 12
  (tabs)/
    _layout.tsx               # tab bar
    picks/index.tsx           # daily picks
    likes/index.tsx           # liked you
    chats/index.tsx           # matches + conversations
    chats/[matchId].tsx       # chat
    profile/index.tsx         # my profile
    profile/edit.tsx
  profile/[userId].tsx        # profile detail (push)
  why/[userId].tsx            # why you matched (sheet large / push)
  like/[userId].tsx           # like-with-note (sheet, modal)
  match/[matchId].tsx         # match celebration (fullScreenModal, fade)
  star-duo/[matchId].tsx      # share card composer (modal)
  first-date/[matchId].tsx    # first-date ideas (sheet)
  moon-mood.tsx               # moon mood sheet
  settings/
    index.tsx
    astrology.tsx
    notifications.tsx
    privacy.tsx
    account.tsx
    accessibility.tsx
  safety/
    index.tsx                 # safety center
    report/[userId].tsx       # report flow (modal)
  plus.tsx                    # paywall (modal)
```
Screen-to-spec mapping lives in `screens/README.md`.

## Deep links
Scheme from `config/app.json → urlScheme` (placeholder `astromatch://`) and universal/app links on the marketing domain (TBD).
| Link | Opens |
| --- | --- |
| `astromatch://picks` | Picks tab |
| `astromatch://match/{matchId}` | Chat (if already celebrated) else celebration |
| `astromatch://chat/{matchId}` | Chat |
| `astromatch://likes` | Likes tab |
| `astromatch://vibe/{tagKey}` | Public vibe tag page (marketing; opens app store if not installed) |
| `astromatch://settings/notifications` | Notification settings |
Notification taps always deep-link (see `notifications.md`). Unauthenticated deep links are stored and replayed after login.

## Modality rules
- **Push** for content drill-down (profile detail).
- **Sheet** for short tasks that keep context (like with note, vibe chip info, Moon Mood, first-date ideas, Why you matched on medium detent expandable to large).
- **Full-screen modal** for moments and flows that need focus (match celebration, report, paywall, Star Duo composer).
- **Dialog** only for destructive confirmation (unmatch, delete account).

## Back behaviour
- Onboarding: back allowed to previous step (data preserved); no back from 06 vibe reveal to birth steps without confirmation ("Changing birth details will recalculate your vibe").
- Android predictive back supported everywhere; celebration closes on back.
