# Paywall — Plus

**Route:** `plus` (modal) · **Phase:** MVP build, turned on per city only after liquidity milestones (`docs/product/monetization.md`, `docs/product/launch-plan.md`).

## Purpose
Offer extras without gating the core loop. Honest, calm, premium — no dark patterns.

## Wireframe
```
┌──────────────────────────────┐
│ ✕                            │
│   ✦ {appName} Plus           │  display; gold accent
│   More stars, more choice.   │
│                              │
│  ✓ See everyone who likes you│
│  ✓ 10 extra picks every day  │
│  ✓ Rewind your last pass     │
│  ✓ Advanced filters (min.    │
│    Cosmic Match, lifestyle)  │
│  ✓ Extend a match once       │
│                              │
│  ┌──────────┐ ┌───────────┐  │  plan cards
│  │ 1 week   │ │ 1 month ✓ │  │
│  │ ₹99      │ │ ₹299      │  │  prices from store (localised); values are Hypotheses
│  └──────────┘ └───────────┘  │
│  [     Continue — ₹299/mo  ] │
│  Renews automatically. Cancel│  caption, mandatory disclosure
│  anytime in {store} settings.│
│  Restore purchases · Terms · │
│  Privacy                     │
└──────────────────────────────┘
```

## Rules
- Prices fetched from StoreKit / Play Billing (via RevenueCat or expo-iap) — never hard-coded.
- Always include: what's free stays free ("Cosmic Match, reasons and chat are always free").
- No countdown timers or fake discounts. Close button visible from first frame.
- Women in launch cities year 1: entitlement granted server-side; paywall shows "You have Plus — on us".

## States
| State | UI |
| --- | --- |
| Loading products | Plan card skeletons |
| Error — store unavailable | "Purchases aren't available right now." |
| Purchasing | Button spinner; disable close until result |
| Cancelled | Return silently |
| Success | Gold shimmer + "Welcome to Plus" + success haptic → back to origin |
| Pending (UPI/autopay approval) | "Waiting for payment confirmation" |

## Analytics
`paywall_viewed {surface}`, `purchase_started {sku}`, `purchase_completed {sku, price, currency}`, `purchase_failed {reason}`.
