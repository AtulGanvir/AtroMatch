# User journeys

Personas: `docs/product/personas.md`. Screens: `screens/README.md`.

## 1. First session (new user → first like) — target ≤ 6 minutes
```mermaid
journey
  title First session: install to first like
  section Discover
    Sees a friend's Star Duo story / vibe-tag web tool: 4: User
    Installs from store: 3: User
  section Onboard
    Welcome + phone OTP: 3: User
    Basics (name, birthday, gender, interest): 4: User
    Birth place + birth time (or "I don't know"): 3: User
    Vibe reveal ("You're a Magnetic Muse"): 5: User
    Photos (min 3) + selfie verification: 2: User
    Prompts + lifestyle + preferences (astrology weight): 3: User
  section First value
    First picks with Cosmic Match %: 5: User
    Opens Why you matched: 5: User
    Likes a photo with a note: 4: User
```
Design implications: delight (vibe reveal) is placed **before** the effortful photo + verification steps so motivation is high; birth time has an easy escape hatch; first picks are shown immediately (no wait for 19:00 on day 1).

## 2. Daily loop (returning user)
```mermaid
flowchart LR
  N[19:00 push: Your picks are here] --> P[Daily picks]
  P -->|open profile| D[Profile detail + Cosmic reveal]
  D -->|Why?| W[Why you matched]
  D -->|heart on photo/prompt| L[Like with note]
  D -->|X| P
  L --> P
  P -->|done| E[Caught up state: Moon Mood + countdown]
  M[Push: It's a match] --> C[Match celebration] --> CH[Chat with icebreakers]
  CH --> FD[First-date ideas] --> DC[Date check-in v2]
```

## 3. Match → conversation → date
1. Match celebration → "Say hi" opens chat with 3 icebreakers seeded by both vibe tags, shared prompts and Moon Moods.
2. Matches expire after 7 days without a message (Hypothesis — test 7 vs 14 days); a gentle reminder at 24 h left.
3. After 10+ messages each, chat suggests "First-date ideas" based on vibe families (`docs/matching/vibe-tags.md §3`).
4. Optional Star Duo story card from the match screen or chat header (both must allow sharing).

## 4. Skeptic journey (Arjun — "astrology is fun, not law")
- In onboarding preferences chooses **Light**; ranking uses wA 0.15.
- Still sees % and reasons (it's entertaining), can switch to **Off** later: % hidden everywhere, reasons switch to shared interests/prompts.
- Never sees jargon unless he opens "Show Vedic terms".

## 5. Believer journey (Neha — "I want to see the details")
- Chooses **Stars-first**; soft gate at 65% offered (`docs/matching/ranking.md`).
- Opens Why you matched → toggles "Show Vedic terms" → sees Ashtakoota table with Varna…Nadi, cancellations, and manglik status (only if both opted in).

## 6. Unknown birth time
Selects "Roughly" (morning / afternoon / evening / night) or "I don't know". Because the score depends only on the Moon's position, the date alone usually fixes it. If the Moon changed nakshatra that day, we ask at most one extra question ("Morning or evening?"); if skipped, we use the nakshatra occupying more of the day and flag the chart `approx`. The user sees no warning on main screens; Why you matched shows "≈" and an "approx." note. Exact algorithm: `docs/matching/vedic-engine.md §3`.

## 7. Safety journey
Unmatch/report from chat header or profile ⋯ → reason list → optional details/screenshots → confirmation; reported user hidden immediately; Safety Center reachable from Settings and the chat header shield icon.

## 8. Leaving
Settings → Account → Pause (hidden from picks, keep matches) or Delete (immediate hide, data erased per `docs/engineering/security-privacy.md`), with a one-question exit survey (optional).
