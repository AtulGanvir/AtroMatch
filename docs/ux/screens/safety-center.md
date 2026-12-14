# Safety center

**Route:** `safety/index` · **Phase:** MVP · Never paywalled.

## Purpose
One trusted place for safety tools, tips and help — reachable from Settings, Profile tab and the chat header shield.

## Wireframe
```
┌──────────────────────────────┐
│ ← Safety center              │
│ ┌──────────────────────────┐ │
│ │ 🛡 You're in control      │ │  intro card
│ │ Report, block or unmatch │ │
│ │ anytime. We review every │ │
│ │ report.                  │ │
│ └──────────────────────────┘ │
│ TOOLS                        │
│  Report someone           ›  │
│  Blocked people           ›  │
│  Hide from contacts (v2)  ›  │
│  Date check-in (v2)       ›  │  share date details with a friend
│ GUIDES                       │
│  Meeting for the first time› │
│  Spotting scams           ›  │  incl. money requests, crypto, "astrology remedy" sellers
│  Consent and respect      ›  │
│ GET HELP NOW                 │
│  Emergency: 112           📞 │  India ERSS
│  Women helpline: 181      📞 │
│  Cyber crime: 1930 / cybercrime.gov.in │
│  Contact our safety team  ›  │
└──────────────────────────────┘
```
Helpline numbers: 112 ([ERSS](https://112.gov.in/)), 181 (Women Helpline, state-run), 1930 ([National Cyber Crime portal](https://cybercrime.gov.in/)) — verify before launch and per city.

## States
Static content cached offline; contact form loading/error/success with ticket number.

## Accessibility
Phone numbers as buttons ("Call 112, emergency").

## Analytics
`safety_center_opened {source}`, `safety_guide_opened {id}`, `helpline_tapped {number}`.
