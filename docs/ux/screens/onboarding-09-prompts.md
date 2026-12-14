# 09 · Prompts

**Route:** `(onboarding)/prompts` · **Phase:** MVP

## Purpose
Give people something to like and talk about besides photos. Prompts drive like-with-note and icebreakers.

## Entry / exit
From 08 → 10. Min 1 prompt to continue; up to 3.

## Wireframe
```
┌──────────────────────────────┐
│ ←                 ━━━━━━━━━○ │
│  Show your personality       │  h1
│  Pick up to 3 prompts.       │
│                              │
│  ┌────────────────────────┐  │  filled prompt card
│  │ My ideal Sunday        │  │  caption secondary
│  │ Filter coffee, a long  │  │  bodyLg
│  │ walk in Cubbon Park…   │  │
│  │                  Edit  │  │
│  └────────────────────────┘  │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │  empty prompt slot
│    + Choose a prompt         │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
│                              │
│  [        Continue        ]  │
└──────────────────────────────┘
```
Prompt picker = sheet with categories (About me · Dating · Cosmic · Fun) and ~40 prompts.

## Prompt library (seed, en-IN; final list in `packages/shared/copy/prompts.en.json`)
- About me: "My ideal Sunday", "I geek out on", "A green flag I look for", "My most irrational fear", "Best street food in my city"
- Dating: "We'll get along if", "First date idea", "I'm looking for", "Dating me is like"
- Cosmic: "My vibe tag is spot on because", "The most 'me' thing about my vibe", "A sign from the universe I ignored"
- Fun: "Two truths and a lie", "Unpopular opinion", "Song on repeat"
Answers 1–200 characters; profanity/contact-info filter (no phone numbers, handles in MVP).

## States
| State | Behaviour |
| --- | --- |
| Empty | One empty slot highlighted; Continue disabled "Add 1 prompt" |
| Loading | Save spinner on Continue |
| Error | "Couldn't save. Try again." keeps text |
| Error — blocked content | Inline "Please remove phone numbers or links" |
| Success | → 10 |

## Accessibility
Character counter announced at 180+. Picker categories are tabs.

## Analytics
`prompt_added {prompt_id}`, `onboarding_step_completed {step:9, count}`.
