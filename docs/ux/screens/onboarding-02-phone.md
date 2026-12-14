# 02 · Phone + OTP

**Route:** `(onboarding)/phone` · **Phase:** MVP

## Purpose
Create or log into an account with a verified mobile number (spam control, one account per number).

## Entry / exit
- Entry: from 01.
- Exit: verified new user → 03; verified existing user with completed onboarding → tabs; incomplete → resume step.

## Wireframe — step A (number)
```
┌──────────────────────────────┐
│ ←                 ━━○○○○○○○○ │  back · progress (2/12)
│                              │
│  What's your number?         │  h1 Fraunces
│  We'll text you a code.      │  body secondary
│  It's never shown on your    │
│  profile.                    │
│                              │
│  ┌──────┐ ┌───────────────┐  │
│  │ 🇮🇳 +91▾│ │ 98765 43210   │  │  phone field (numeric keypad)
│  └──────┘ └───────────────┘  │
│                              │
│  [        Send code       ]  │  primary, disabled until valid
└──────────────────────────────┘
```
## Wireframe — step B (OTP)
```
┌──────────────────────────────┐
│ ←                            │
│  Enter the code              │
│  Sent to +91 98765 43210 Edit│
│                              │
│  [ 4 ][ 8 ][ 1 ][ _ ][ _ ][ _ ]  6 boxes, autofill
│                              │
│  Resend code in 0:27         │  caption → becomes "Resend code" link
│  Didn't get it? Call me      │  (voice OTP fallback, v2)
└──────────────────────────────┘
```

## Interactions
- Validates Indian mobile format (10 digits starting 6–9) when +91; libphonenumber for others.
- OTP auto-submits on 6th digit; SMS autofill (iOS `oneTimeCode`, Android SMS Retriever with app hash).
- Resend after 30 s; max 5 sends/hour per number and per device (server-enforced).
- Paste supported.

## Motion / haptics
Box focus moves with 100 ms highlight; wrong code → shake ±6 px 300 ms + error haptic (reduce motion: no shake).

## States
| State | Behaviour |
| --- | --- |
| Loading | Button spinner "Sending…"; OTP boxes disabled with "Checking…" caption |
| Error — invalid number | Inline "Check the number — it should be 10 digits" |
| Error — wrong code | "That code isn't right. Try again." boxes cleared, focus first |
| Error — expired | "This code expired. We've sent a new one." (auto-resend if within limits) |
| Error — rate limited | "Too many tries. Try again in 15 minutes." |
| Error — banned number | Generic "We can't create an account with this number" + support link |
| Success | Brief check icon (150 ms) → next route |

## Copy
"What's your number?" · "We'll text you a code. It's never shown on your profile." · "Send code" · "Enter the code".

## Accessibility
OTP boxes exposed as a single text field to screen readers ("Verification code, 6 digits"). Country picker searchable list with labels.

## Analytics
`otp_requested`, `otp_verified {attempts}`, `otp_failed {reason}`, `onboarding_step_completed {step:2}`.

## Platform notes
Android: SMS Retriever requires the 11-char app hash in SMS template. iOS: domain-bound code format `@domain #123456` optional.

## Acceptance
OTP provider behind `OtpProvider` interface (e.g. MSG91, Twilio Verify, Firebase Auth — choose in M2 by price/deliverability in India and DLT compliance). TRAI DLT registered template required for SMS in India.
