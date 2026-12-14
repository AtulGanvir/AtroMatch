# ADR 0001 — M0 decisions

The product definition left a few choices open. These are the ones this build ships with.

## ORM

Prisma 6. Geography is a PostGIS column maintained beside the Prisma schema, because Prisma does not model `geography` well. Distance queries use parameterised SQL.

## Match expiry

A match with no message expires after 7 days. Either person can extend it once, by another 7 days. The first message keeps the match open.

## Prices

Plus is ₹99 for 7 days or ₹299 for 30 days. An evening boost is ₹149. A deep-chemistry reading for one match is ₹199. The core loop (picks, reasons, chat, safety) is never paywalled. `PAYMENTS_ENABLED` defaults off. In development the local provider activates a plan immediately so the flow can be tested. Production refuses to charge until the flag is on and Razorpay keys are set.

## OTP and liveness

Both sit behind provider interfaces.

- OTP: `dev` (logs nothing sensitive, returns the code only when `OTP_DEV_REVEAL=true`), MSG91, or Twilio.
- Liveness: `dev` checks that the upload is a real JPEG, PNG, or WebP of a sane size. Hyperverge is called when `LIVENESS_PROVIDER=hyperverge`.

Demo numbers beginning `+919800000` accept `000000` only while dev reveal is on. Production must set `OTP_DEV_REVEAL=false`.

## Daily picks

Twelve picks. In production they refresh at 19:00 in the user's timezone; before that, yesterday's set is current. Development sets `PICKS_ALLOW_EARLY` so a set exists immediately. Passes hide someone for 30 days. A city pool of 40 or more drops rank scores under 45. Smaller pools show fewer people rather than padding.

## Same-gender charts

Varna is groom-versus-bride only for a man and a woman. Every other pairing averages both directions. Tara already scores both directions for everyone (3 / 1.5 / 0), which is the same result as averaging.

## Cancellations

Bhakoot dosha is cancelled when graha maitri is 5, and the 7 points are restored. Nadi dosha is cancelled when both Moons share a rashi, and the 8 points are restored. Mars in its own signs or its exaltation cancels manglik for that chart. Two manglik charts are not a mismatch.

## Birth data

The exact date, time, place and coordinates are encrypted with AES-256-GCM. Age is stored in the clear because the product shows it. A next-birthday date rolls the age. Other users never receive the ciphertext or the place.
