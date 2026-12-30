# SonicRing: SEO context

Built 2026-12-30 from the code in this repo (branch `feature/3d-office-landing`, which serves the live site) and from https://sonicring.com fetched the same day. Every fact has its source. When a page and the product disagree, the product wins; ask the owner.

```
Site:          https://sonicring.com
Product:       An AI workforce for trades and local service businesses: five AI employees that answer calls, texts and email, book appointments, follow up on leads and quotes, and ask happy customers for reviews, 24/7.
Conversion:    Waitlist signup (homepage form #waitlist-form, "Reserve My Spot"). Secondary: plan checkout via /plan/ -> /checkout (Stripe).
Competitors:   GoHighLevel AI Employee (and GHL resellers), Podium AI Employee, Goodcall, Smith.ai, Upfirst, Rosie, Sameday; built-ins: Jobber Receptionist, Housecall Pro CSR AI, ServiceTitan AI Voice Agent.
Ship mode:     PR for review (never push to feature/3d-office-landing or main; never merge).
```

## Where the site comes from

| Fact | Source |
|---|---|
| Live site = `public/` of branch `feature/3d-office-landing` (repo default branch). `curl https://sonicring.com` differs from `public/index.html` only by Cloudflare's injected analytics beacon; `/office/privacy-policy/` and `/office/terms-and-conditions/` differ only by Cloudflare email obfuscation + beacon. `main` (2026-10-16) lacks the SMS consent form and differs by 335 diff lines. | diff run 2026-12-30 |
| Host: Cloudflare Pages (response headers `server: cloudflare`, injected "Cloudflare Pages Analytics" comment). No `.github/workflows`. | headers; repo tree |
| `/` and everything under `/office/`, `/plan/`, `/demo/` are static HTML in `public/`. React app (`app.html`, `src/`) serves `/checkout`, `/onboarding`, `/admin`, `/mission-control`, `/funnel`, `/privacy-policy`, `/terms-and-conditions`, `/report-audit` via `public/_redirects` rewrites to `/app`. | README.md, public/_redirects |
| Titles/meta/canonical/OG are hand-written in each static `index.html` head. React routes set them client-side from `src/data/pageMeta.ts`; their server HTML is `app.html` (canonical `/`). | public/*.html, src/data/pageMeta.ts, app.html |
| `_redirects` rewrites win over static files on Pages, so the prerendered `dist/privacy-policy/` etc. from `scripts/prerender.mjs` are never served (live `/privacy-policy` returns the 3 KB app shell). | curl 2026-12-30; `wrangler pages dev dist` 2026-12-30 |
| Sitemap: `public/sitemap.xml` (hand-written). robots: `public/robots.txt`. Structured data: none before 2026-12-30. | public/ |
| New pages: add a folder with `index.html` under `public/` (copy the head of `public/plan/index.html`), add it to `public/sitemap.xml`, link it from the homepage/footer. | repo convention |

## Product

| Fact | Source |
|---|---|
| Positioning: "Your AI Workforce, Every Call Answered"; "SonicRing deploys a full team of AI employees into your business. Every call answered, every lead followed up, every appointment booked." | public/index.html `<title>`, meta description |
| Buyers named on the page: plumber, landscaper, HVAC tech, med spa owner, massage therapist, auto mechanic. Waitlist business types: Plumbing, HVAC, Electrical, Landscaping, Cleaning, Auto repair, Med spa, Massage & wellness, Other. | public/index.html (problem section, waitlist `<select>`) |
| Agents: Grant (Strategic Business Leader, War Room, AI predictions), Maya (Receptionist: calls & SMS, booking, questions), Alex (Sales Manager: lead follow-up, quotes, pipeline), Dani (Marketing Manager: reviews, promotions, win-back), Chloe (Customer Support). | public/index.html team section |
| Channels: voice, SMS and email. AI built in; no separate AI subscription, no technical setup. | public/index.html FAQ |
| "War Room": agents coordinate with each other and the owner in one channel; "AI prediction and swarm intelligence engine". | public/index.html War Room section |
| Live voice demo: enter business name + industry, pick a receptionist voice (Ava, Mia, Leo, Noah), hear a sample call in the browser; "nothing is dialed or stored". | public/index.html floating demo; public/demo/index.html |
| Status: early access. FAQ "Can I try it now? Not yet." / "When does it launch? Soon." | public/index.html FAQ |
| Not stated on the site: integrations (calendar/CRM/FSM names), website builder. Internal note (Vincent 2026-12-15) says a website builder is in Pro; not on the site, so not used in copy. | memory note, unverified on site |

## Prices (do not change)

| Plan | Price | Includes | Source |
|---|---|---|---|
| Starter | $299/mo | 5 AI employees, 5,000 AI credits, 100 phone min, 200 SMS, 2,000 emails, 1 business, 2 users, basic CRM & automation, email support | public/plan/index.html |
| Growth (most popular) | $499/mo | 8 AI employees, 20,000 credits, 500 min, 1,000 SMS, 10,000 emails, 3 businesses, 5 users, advanced CRM, API access, priority support | public/plan/index.html |
| Pro | $799/mo | 10 AI employees, 75,000 credits, 2,000 min, 5,000 SMS, 50,000 emails, 10 businesses, 15 users, API + white label, 24/7 support | public/plan/index.html |
| Enterprise | Custom | custom agents, members, storage; AI tuned for your company | public/plan/index.html |

Billed monthly in USD, Stripe checkout. Source: public/plan/index.html.

## Conversion (confirmed in code)

- Primary CTA everywhere is "Join Waitlist" -> `#join` -> form `#waitlist-form` (work email, phone, business name, business type, plan interest, optional SMS consent). Source: public/index.html, public/demo/index.html, public/plan/plan.js.
- **The waitlist form does not send the signup anywhere.** On submit it validates, fires `window.srTrack.lead(...)` with business type and plan interest only, and shows "You're on the list." Contact details are not stored (`public/office/features.js`, "TODO: send the data to your email/CRM service"). SMS consent is posted to Supabase only if the `sr-supabase-anon-key` meta is filled; it is empty in the live HTML. Not changed by SEO: consent logic is frozen during Twilio A2P review.
- Secondary: "Get started" on pricing -> `/plan/?plan=…` -> `/checkout?plan=…` (React, Stripe). This conflicts with the FAQ "Can I try it now? Not yet." Owner to decide which is true.

## Proof and claims (do not edit)

- Testimonials (Sarah Jenkins, Marcus Thorne, David Chen, Sophie Clark, Liam O'Connor, Elena Rodriguez) are real customers per Vincent 2026-12-15. Source: public/index.html; memory note "Sonic Ring: 3 customers signed 2026-12-15".
- "A plumber in Phoenix went from 4 missed calls per day to zero in 72 hours." Source: public/index.html.
- "$12,000–$48,000 a month walking out the door" (1 missed call/day x $400–$2,000 job). Source: public/index.html.

## Brand rules

- Outreach and copy are branded SonicRing, never Digital Legends.
- Reports go to Cy (marketing/SEO owner).
