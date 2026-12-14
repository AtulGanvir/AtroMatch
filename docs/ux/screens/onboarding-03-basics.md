# 03 · Basics

**Route:** `(onboarding)/basics` · **Phase:** MVP

## Purpose
Collect the minimum identity fields: first name, date of birth, gender, who to show, and intent.

## Entry / exit
From 02 → 04. Back returns to 02 only if not yet verified (otherwise disabled).

## Wireframe (single scroll, sectioned; or 3 sub-steps on small screens)
```
┌──────────────────────────────┐
│ ←                 ━━━○○○○○○○ │
│  The basics                  │  h1
│                              │
│  First name                  │
│  [ Riya                    ] │  text field (max 30, no surnames required)
│                              │
│  Birthday                    │
│  [ 14 Feb 1998           📅] │  native date picker; shows "You're 28"
│  Your age is shown, not the  │  caption
│  date.                       │
│                              │
│  I am                        │
│  ( Woman ) ( Man ) ( More ▾ )│  chips; More → list incl. non-binary + custom
│                              │
│  Show me                     │
│  ( Men ) ( Women ) (Everyone)│
│                              │
│  Looking for                 │
│  ( Long-term ) ( Long-term,  │  intent chips (single select)
│    open to short ) ( Short-  │
│    term fun ) ( Figuring it  │
│    out )                     │
│                              │
│  [         Continue       ]  │
└──────────────────────────────┘
```

## Interactions
- Date picker default year = current year − 25; min age 18 (hard block), max 80.
- Confirmation sheet after DOB: "You're 28 and born on 14 Feb 1998? Your birthday is used for your vibe and can be changed only once." [Confirm] [Edit].
- Gender "More" offers: Non-binary, Trans woman, Trans man, Prefer to self-describe (text 30). Option "Show my gender on profile" toggle default on.

## States
| State | Behaviour |
| --- | --- |
| Loading | Continue button spinner while saving |
| Error — under 18 | Full screen: "{appName} is for adults 18+. See you when you're older." No account retained beyond the block record |
| Error — save failed | Toast + retry, data kept locally |
| Empty | Continue disabled; helper text shows what's missing |
| Success | → 04 |

## Copy
Section titles as above; intent labels exactly: "Long-term", "Long-term, open to short", "Short-term fun", "Figuring it out".

## Accessibility
Chips are radio groups (`accessibilityRole="radiogroup"`), each announces selected state. Date field label "Birthday, 14 February 1998".

## Analytics
`onboarding_step_completed {step:3, gender, show_me, intent}` (gender stored as enum, never free-text in analytics).

## Platform notes
iOS: inline spinner date picker in a sheet. Android: Material date picker dialog, year-first selection.
