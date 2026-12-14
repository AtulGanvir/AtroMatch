# Star Duo story (share card) — MVP extra

**Route:** `star-duo/[matchId]` (modal composer) · **Phase:** MVP

## Purpose
Viral loop: a beautiful, privacy-safe story card for two matched people ("Our Star Duo: Magnetic Muse × Curious Explorer · 92% Cosmic Match") to share on Instagram/WhatsApp. Also a single-person "My vibe" card (from vibe reveal/profile).

## Consent rules
- Duo card requires **both** users to have "Allow Star Duo sharing" on (Settings → Privacy, default on) — if the other has it off, the CTA is hidden.
- Default card shows **no names and no photos** — just two constellations, tag names, % and app name. Options: "Add first names" and "Add photos" require the other person's approval request in chat (v2); MVP: names/photos never included on duo cards.

## Composer wireframe
```
┌──────────────────────────────┐
│ ✕   Share your Star Duo      │
│ ┌──────────────────────────┐ │  live preview 9:16
│ │  · ✦   ·    ✦  ·         │ │
│ │   ✦──✦  ✧  ✦──✦          │ │
│ │  Magnetic   Curious      │ │
│ │  Muse    ×  Explorer     │ │  Fraunces
│ │     92% Cosmic Match     │ │
│ │  "Mindsets in sync"      │ │
│ │      {appName} · find    │ │
│ │      your vibe  [QR]     │ │
│ └──────────────────────────┘ │
│ Style  (Midnight)(Ivory)(Marigold) │  3 templates
│ [ Instagram Story ] [ More ↗ ]│
└──────────────────────────────┘
```

## Technical
- Rendered offscreen with Skia at 1080×1920 PNG; share via Instagram Stories intent / URL scheme (background image) or system share sheet.
- Deep link/QR → `vibe/{tagKey}` landing (web) with install CTA; UTM `src=star_duo`.

## States
Generating (≤ 1 s spinner), error ("Couldn't create the card"), share cancelled (silent), success (toast "Shared").

## Analytics
`star_duo_shared {template, target}`, `share_card_shared {surface:"star_duo"}`; installs attributed via UTM.
