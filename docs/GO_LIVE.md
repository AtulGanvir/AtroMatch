# What you need before this is live

The app runs locally with the `dev` providers. Nothing here is a real account.

| Capability | Env | What to buy or create |
| --- | --- | --- |
| SMS OTP | `OTP_PROVIDER=msg91` plus `MSG91_AUTH_KEY` and `MSG91_SENDER_ID`, or `OTP_PROVIDER=twilio` plus `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | An MSG91 account (sensible for India) or Twilio. Set `OTP_DEV_REVEAL=false`. |
| Selfie liveness | `LIVENESS_PROVIDER=hyperverge`, `HYPERVERGE_APP_ID`, `HYPERVERGE_APP_KEY` | A Hyperverge account. The dev provider only checks that the file is a real image. |
| Push | `PUSH_PROVIDER=fcm` and `FCM_SERVICE_ACCOUNT_JSON` | A Firebase project. iOS also needs the APNs key uploaded to Firebase. The dev provider stores the in-app notification and does not call a network. |
| Photos | `STORAGE_PROVIDER=s3`, `S3_BUCKET`, `S3_REGION`, and the standard AWS credential chain | An S3 bucket in Mumbai if you want India residency. |
| Payments | `PAYMENTS_ENABLED=true`, `PAYMENT_PROVIDER=razorpay`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | A Razorpay account. Leave payments off until a city has liquidity. |
| Chart engine | `ASTRO_API_KEY` a long random value, `ASTRO_ENV=production` | The Swiss Ephemeris professional licence if you will not comply with the AGPL. See `docs/adr/0002-swiss-ephemeris-licence.md`. |
| Sessions and birth data | `JWT_SECRET` (32+ chars), `BIRTH_DATA_KEY` (32 bytes, base64) | Generate both. Do not reuse the placeholders in `.env.example`. |
| Admin review | `ADMIN_TOKEN` | A private token for `POST /v1/admin/reports/:id`. |
| App stores | EAS project | `eas.json` is ready. Replace the placeholder `extra.eas.projectId` after `eas init`. Apple and Google developer accounts. |

Also set `DATABASE_URL` and `REDIS_URL` to managed Postgres (with PostGIS) and Redis. Run `npx prisma migrate deploy` before the API boots.
