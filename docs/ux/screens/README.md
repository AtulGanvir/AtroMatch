# Screen specs index

Every screen spec follows the same template: **Purpose · Route · Entry/exit · Wireframe (text) · Components · Interactions · Motion/haptics · States (loading / empty / error / success) · Copy · Accessibility · Analytics · Platform notes · Acceptance**. Design tokens: `docs/design/tokens.json`. Navigation and routes: `../navigation.md`.

## Onboarding (MVP)
| # | File | Route |
| --- | --- | --- |
| 00 | [onboarding-00-splash.md](onboarding-00-splash.md) | native splash → `index` |
| 01 | [onboarding-01-welcome.md](onboarding-01-welcome.md) | `(onboarding)/welcome` |
| 02 | [onboarding-02-phone.md](onboarding-02-phone.md) | `(onboarding)/phone` |
| 03 | [onboarding-03-basics.md](onboarding-03-basics.md) | `(onboarding)/basics` |
| 04 | [onboarding-04-birth-place.md](onboarding-04-birth-place.md) | `(onboarding)/birth-place` |
| 05 | [onboarding-05-birth-time.md](onboarding-05-birth-time.md) | `(onboarding)/birth-time` |
| 06 | [onboarding-06-vibe-reveal.md](onboarding-06-vibe-reveal.md) | `(onboarding)/vibe-reveal` |
| 07 | [onboarding-07-photos.md](onboarding-07-photos.md) | `(onboarding)/photos` |
| 08 | [onboarding-08-verification.md](onboarding-08-verification.md) | `(onboarding)/verification` |
| 09 | [onboarding-09-prompts.md](onboarding-09-prompts.md) | `(onboarding)/prompts` |
| 10 | [onboarding-10-lifestyle.md](onboarding-10-lifestyle.md) | `(onboarding)/lifestyle` |
| 11 | [onboarding-11-preferences.md](onboarding-11-preferences.md) | `(onboarding)/preferences` |
| 12 | [onboarding-12-first-picks.md](onboarding-12-first-picks.md) | `(onboarding)/first-picks` |

## Core app (MVP)
| File | Route | Notes |
| --- | --- | --- |
| [daily-picks.md](daily-picks.md) | `(tabs)/picks` | Home; 10–15 picks at 19:00 |
| [profile-detail.md](profile-detail.md) | `profile/[userId]` | Cosmic reveal |
| [why-you-matched.md](why-you-matched.md) | `why/[userId]` | Plain English + Vedic toggle |
| [like-with-note.md](like-with-note.md) | `like/[userId]` | Sheet |
| [match-celebration.md](match-celebration.md) | `match/[matchId]` | Signature moment |
| [matches.md](matches.md) | `(tabs)/chats` | New matches + conversations |
| [chat.md](chat.md) | `(tabs)/chats/[matchId]` | Icebreakers |
| [liked-you.md](liked-you.md) | `(tabs)/likes` | Plus vs free |
| [my-profile.md](my-profile.md) | `(tabs)/profile` | |
| [edit-profile.md](edit-profile.md) | `(tabs)/profile/edit` | |
| [settings.md](settings.md) | `settings/*` | |
| [settings-astrology.md](settings-astrology.md) | `settings/astrology` | Vedic terms allowed |
| [safety-center.md](safety-center.md) | `safety/index` | |
| [report-block.md](report-block.md) | `safety/report/[userId]` | |
| [paywall-plus.md](paywall-plus.md) | `plus` | Off until city milestones |

## MVP extras
| File | Route |
| --- | --- |
| [star-duo-story.md](star-duo-story.md) | `star-duo/[matchId]` |
| [moon-mood.md](moon-mood.md) | `moon-mood` |
| [first-date-ideas.md](first-date-ideas.md) | `first-date/[matchId]` |

## v2 screens (not yet specced — create from the template when scheduled)
Cosmic Hour, Compatibility quests, Second-look cards, Friend compatibility, Deep Chemistry report, Date check-in, ID verification, Incognito, Voice prompts, Standouts strip. Descriptions in `docs/product/features.md`.
