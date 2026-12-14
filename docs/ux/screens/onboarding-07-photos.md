# 07 · Photos

**Route:** `(onboarding)/photos` · **Phase:** MVP

## Purpose
Photo-first product: get 3–6 good, real photos. Coach quality without being preachy.

## Entry / exit
From 06 → 08. Also reused in Edit profile.

## Wireframe
```
┌──────────────────────────────┐
│ ←                 ━━━━━━━○○○ │
│  Add your photos             │  h1
│  At least 3. Clear face in   │  body secondary
│  the first one works best.   │
│                              │
│  ┌────────┐┌─────┐┌─────┐    │  2-col grid: slot 1 large (4:5), others small
│  │   +    ││  +  ││  +  │    │  slot = dashed border.default, radius card
│  │ Main   │└─────┘└─────┘    │
│  │ photo  │┌─────┐┌─────┐    │
│  └────────┘│  +  ││  +  │    │
│            └─────┘└─────┘    │
│  ✓ Face visible  ✓ Recent    │  tips row (caption, icons)
│  ✓ Just you in the first     │
│                              │
│  [   Continue (2 more)    ]  │  label shows remaining count
└──────────────────────────────┘
```

## Interactions
- Tap empty slot → action sheet: "Take photo" / "Choose from library" (expo-image-picker; iOS limited library supported).
- After pick → crop to 4:5 (pinch/zoom) → upload with progress ring on the tile.
- Long-press + drag to reorder (haptic on pick-up and drop); also "Move" actions for screen readers.
- Tap filled tile → sheet: Replace, Crop, Delete (not if it would drop below 3 after onboarding).
- Server checks: face detected in main photo, NSFW classifier, duplicate/stock detection (perceptual hash), min 600 px short edge.

## Motion / haptics
Tile fills with a 250 ms scale-in; upload progress ring; drag lift scale 1.05 + elevation 3; light haptic on lift, selection on drop.

## States
| State | Behaviour |
| --- | --- |
| Empty | All slots dashed with "+"; Continue disabled "Add 3 photos" |
| Loading | Per-tile progress ring; other tiles still interactive |
| Error — upload | Tile shows retry icon "Upload failed — tap to retry" |
| Error — rejected | Tile red outline + reason: "We couldn't see a face in your main photo" / "This photo breaks our guidelines" |
| Success | ≥ 3 approved → Continue enabled |

## Copy
Tips: "Face visible", "Recent", "Just you in the first". Never comment on appearance.

## Accessibility
Each slot: "Photo slot 2 of 6, empty. Double-tap to add." Reorder via custom actions "Move earlier / Move later".

## Analytics
`photo_uploaded {slot, source}`, `photo_rejected {reason}`, `onboarding_step_completed {step:7, count}`.

## Platform notes
iOS: PHPicker (no full library permission needed). Android 13+: Photo Picker. Camera permission requested only on "Take photo". EXIF location stripped server-side.
