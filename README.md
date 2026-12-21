# SonicRing — Opt-in Funnel

React + Vite + TypeScript conversion of the [SonicRing opt-in page](https://bosslab.autophagytools.com/optin/).

## Scripts

```bash
npm install
npm run dev
npm run build
```

## What's included

- Hero with CTA + dashboard visual
- Problem / pain-point section
- AI team + dashboard sections
- Local business industries grid
- Traditional hiring vs SonicRing comparison
- Features / pricing table
- Opt-in modal (First Name + Email)

Images live in `public/images/` (downloaded from the source site).

## Page structure

- `/` — the 3D office homepage, a static page in `public/index.html`. Its CSS/JS
  and assets live in `public/office/` (three.js loads from a CDN, no build step).
- `/office/privacy-policy/`, `/office/terms-and-conditions/`, `/office/report-audit/` —
  static pages for the homepage. `/office/` itself redirects to `/`.
- Everything else (`/checkout`, `/onboarding`, `/admin`, `/privacy-policy`,
  `/terms-and-conditions`, `/report-audit`, and the previous funnel homepage at
  `/funnel`) is the React app, whose entry is `app.html`. `public/_redirects`
  rewrites each React route to `/app` (not `/app.html`: Cloudflare Pages
  redirects `*.html` to the extensionless URL, which loops), so add new React
  routes there. A small plugin in `vite.config.ts` serves `app.html` for React
  routes in `npm run dev` and `vite preview`.

## SMS consent (Twilio A2P 10DLC)

- Every form that collects a phone number has a separate, optional, unchecked-by-default
  SMS consent checkbox: `OptinModal.tsx`, `Waitlist.tsx` (via `SmsConsentField.tsx`) and the
  static homepage waitlist form in `public/index.html`. The consent wording lives in
  `src/lib/smsConsent.ts` (bump `SMS_CONSENT_VERSION` when it changes; the static page
  copy in `public/index.html` / `public/office/features.js` must match).
- Double opt-in: a ticked box is only pending. `sms-send-confirmation` texts "Reply YES"; the webhook records the YES, and only then does `sms_phone_status.can_send_non_exempt` become true. It needs `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_MESSAGING_SERVICE_SID` (or `TWILIO_FROM_NUMBER`).
- Opt-ins, confirmations, STOP, START and HELP are stored in the append-only `sms_consent_events` table
  (`supabase/migrations/20261221000000_sms_consent.sql`). No row = not opted in.
- The static homepage logs consent through the `sr-supabase-url` / `sr-supabase-anon-key`
  `<meta>` tags in `public/index.html`; fill in the anon key or opt-ins from that form are not recorded.
- `supabase/functions/twilio-sms-webhook` handles inbound STOP/START/HELP with Twilio signature
  validation. Deploy with `--no-verify-jwt` and set `TWILIO_AUTH_TOKEN` and `TWILIO_WEBHOOK_URL`.
- Any future outbound sender must call `canSendNonExemptSms()` (`supabase/functions/_shared/smsConsent.ts`).
