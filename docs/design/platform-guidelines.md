# Platform guidelines — iOS and Android

One Expo/React Native codebase; respect each platform's conventions where users notice them. References: [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), [Material Design 3](https://m3.material.io/), [Android predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture), [Android notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission).

Our brand look (colours, type, cards, moments) is the same on both. Behaviour follows the platform.

| Topic | iOS | Android |
| --- | --- | --- |
| Minimum OS (proposal) | iOS 16+ | Android 8.0 (API 26)+; target latest API required by Play |
| Navigation | Bottom tab bar; large titles on top-level screens; swipe-from-edge back | Bottom navigation bar; system back + **predictive back** (opt-in `enableOnBackInvokedCallback`), handled by react-navigation |
| Edge-to-edge | Safe areas via `react-native-safe-area-context` | Edge-to-edge mandatory on recent targets; draw behind status/nav bars, pad with insets |
| Modals / sheets | Native sheet detents (medium/large), grabber | Bottom sheet with drag handle; full-screen dialogs for long forms |
| Back from celebration | Swipe down dismiss | Back press dismisses |
| Date / time pickers | Wheels inline (`@react-native-community/datetimepicker` `display="spinner"` for birth date) | Material date picker dialog, then time picker dialog |
| Switches | iOS switch | Material 3 switch |
| Typography | Inter + Fraunces bundled (consistent brand); respect Dynamic Type | Same fonts; respect font scale |
| Haptics | Core Haptics via expo-haptics (rich) | Vibration effects; degrade gracefully on devices without good motors |
| Permissions | Ask in context with a pre-prompt screen: notifications (after first like or match), location (preferences step, "While using"), camera (verification) | Same pre-prompt pattern; POST_NOTIFICATIONS runtime permission on Android 13+; approximate location acceptable |
| Push | APNs via expo-notifications; provisional authorisation not used (we want explicit) | FCM; create channels: Matches, Messages, Daily picks, Likes, Safety, Product updates (user-controllable) |
| Share | Native share sheet; Instagram Stories via URL scheme (Star Duo) | Android Sharesheet; Instagram Stories intent |
| Sign-in | Phone OTP; Sign in with Apple **required if** we offer any third-party social login (App Review 4.8) — MVP is phone-only, so not required | Phone OTP; SMS Retriever API for autofill |
| OTP autofill | `textContentType="oneTimeCode"` | SMS Retriever / User Consent API |
| In-app purchase | StoreKit 2 (via RevenueCat or expo-iap) | Play Billing (same library) |
| Widgets (v2) | Moon Mood / daily drop widget (WidgetKit) | Glance widget |
| App icon | Single layer + dark/tinted variants (iOS 18+) | Adaptive + monochrome themed icon |
| Splash | expo-splash-screen, midnight background, logo mark | Android 12+ SplashScreen API (icon only) |
| Text selection in chat | Long-press menu (Copy, Report) | Same |
| Screenshot | Allowed (no blocking); v2: notify on screenshot of chat (iOS detection only) | FLAG_SECURE optional for verification screens |

## Store considerations
- **Apple 4.3(b):** dating and fortune-telling are named saturated categories; our review notes must explain the differentiator (Vedic compatibility engine, plain-English reasons, verification). See `docs/product/risks.md` and [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/).
- **Apple 1.2 / UGC:** must have report, block, filtering and published contact info — covered by Safety.
- **Account deletion in-app** is required by Apple (5.1.1(v)) and Google Play policies.
- **Age:** 18+ only; store age ratings set accordingly.
- Google Play **Data safety** form and Apple **privacy nutrition labels** must match `docs/engineering/security-privacy.md`.
