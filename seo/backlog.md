# SEO backlog

Ordered by expected signups per hour of work. Crawl of 2026-12-30: every sitemap URL plus the React routes, common guessed paths, http/www variants (`curl`, then `wrangler pages dev dist` for the fixes). No Search Console data yet, so "traffic" judgments are not checked.

## Shipped 2027-01-01 (PR #17, branch seo/autopilot-setup-2026-12-30)
- [x] Added `/gohighlevel-alternative/` comparison page targeting "gohighlevel alternative for contractors" and "gohighlevel ai employee alternative" (Better Than Benson copy, verified GoHighLevel pricing & AI specialists as of 2027-01-01 from `gohighlevel.com/pricing` & `gohighlevel.com/ai`, fair "when to pick GHL vs. SonicRing vs. FSM" guide, SoftwareApplication + FAQPage + BreadcrumbList JSON-LD, internal links from `/`, `/plan/`, `/demo/`, `/ai-receptionist-for-plumbers/`, `/ai-receptionist-for-hvac/`, `sitemap.xml`, `llms.txt`, and social drafts in `seo/social/gohighlevel-alternative.md`).

## Shipped 2026-12-31 (PR #17, branch seo/autopilot-setup-2026-12-30)
- [x] Added `/ai-receptionist-for-hvac/` static industry page targeting "ai answering service for hvac" and "ai receptionist for hvac" (Better Than Benson copy, SoftwareApplication + FAQPage + BreadcrumbList JSON-LD, pre-filled `/demo/?industry=hvac` link, internal links from `/`, `/plan/`, `/demo/`, `/ai-receptionist-for-plumbers/`, `sitemap.xml`, `llms.txt`).
- [x] Extracted shared trade stylesheet to `public/office/trade.css` (removed duplicate `public/ai-receptionist-for-plumbers/plumbers.css`) so trade landing pages share one CSS file.
- [x] Verified `public/images/og-image.png` shows current SonicRing branding ("SonicRing VOICE · SMS · EMAIL · AI — Meet Your New AI Team").

## Shipped 2026-12-30 (PR #17, branch seo/autopilot-setup-2026-12-30)
- [x] Soft 404s: every unknown URL (/blog, /about, /pricing, /llms.txt, /anything) returned the homepage with 200 and a self-canonical. Added `public/404.html` (noindex) so Pages returns a real 404.
- [x] No structured data anywhere. Added JSON-LD: Organization, WebSite, SoftwareApplication with the three published prices, FAQPage (verbatim FAQ) on `/`; SoftwareApplication + BreadcrumbList on `/plan/`.
- [x] Sitemap listed `/privacy-policy` and `/terms-and-conditions`, which serve the React shell (no content in server HTML, canonical `/`). Removed; added lastmod. Added `/llms.txt` with sourced product/plan facts for AI assistants.
- [x] Added `/ai-receptionist-for-plumbers/` static industry page (Better Than Benson copy, SoftwareApplication/FAQPage/BreadcrumbList JSON-LD, pre-filled plumbing demo link, 3+ internal links from `/`, `/plan/`, `/demo/`, sitemap + llms.txt).
- [x] Added `<meta name="robots" content="noindex, nofollow">` to internal `public/office/report-audit/index.html` and `Disallow: /funnel`, `/report-audit`, `/office/report-audit` to `public/robots.txt`.
- [x] Fixed 4px horizontal overflow at 375px on `/` (`min-width: 0` on `.early > *`, `.early-form label`, and `width: 100%; max-width: 100%` on inputs/selects in `public/office/styles.css`).

## Queue

1. **Waitlist signups are not stored.** Query: all (it is the conversion). Page: `/` `#waitlist-form`, `public/office/features.js`. Change: send the form to a CRM/Supabase table. NOT done by SEO: touches the form logic, which is frozen during Twilio A2P review. Owner ask. Also: SMS consent is not recorded live because `sr-supabase-anon-key` is empty.
2. **FAQ says "Can I try it now? Not yet" while /plan/ sells via Stripe checkout.** Page: `/`, `/plan/`. Change: owner decides which is true; then align FAQ, JSON-LD FAQ and llms.txt. AI assistants will repeat whichever they see.
3. **Homepage never says "AI receptionist" / "answering service" in title or H1.** Query: "ai receptionist for small business", "ai employees for small business". Page: `/`. Change: title e.g. "SonicRing — AI Receptionist & AI Employees for Local Service Businesses"; keep H1 copy, add the term to the hero chip/lede. Needs owner OK (copy).
4. **Remaining industry pages (gap).** Queries: "ai receptionist for electricians" (`/ai-receptionist-for-electricians/` next), "…landscapers", "…cleaning", "…auto repair", "…med spa". (`/ai-receptionist-for-hvac/` shipped 2026-12-31.)
5. **Missed-call revenue calculator (free tool).** Query: "missed call revenue calculator", "how much do missed calls cost". Page: `/missed-call-calculator/`. The homepage already has the math (calls/day x job value); turn it into a working tool, no signup. (`/gohighlevel-alternative/` shipped 2027-01-01.)
6. **www.sonicring.com serves 200 (duplicate host).** Canonical points to apex, so low risk, but it should 301 to https://sonicring.com. Cloudflare redirect rule (dashboard, not repo). Owner ask.
7. **Duplicate legal pages.** `/privacy-policy` + `/terms-and-conditions` (React) vs `/office/...` (static, linked from the homepage, carry SMS disclosures). Decide which is canonical after A2P review; then 301 the other. Do NOT touch the disclosure text.
8. **Cookie consent banner vs tracking.** `public/office/tracking.js` loads GA4 (`G-2283FYD6CE`) and Meta Pixel (`2400032310521798`) immediately without a consent banner (legal-launch-gate #5). Needs owner decision (remove non-essential trackers or add consent banner). Note: checked `public/images/og-image.png` on 2026-12-31 — it already displays the current SonicRing branding.
9. **Comparison pages**: Podium, Goodcall, Smith.ai, Rosie, Upfirst, Jobber Receptionist. One "alternative" page each, fair, sourced, dated.
10. **Directories** (draft only, owner submits): AI receptionist list sites seen ranking: aifrontdesklist.com, findaireceptionist.com. Draft copy in `seo/directories.md` next run.
11. **Homepage is 42 KB HTML + three.js 3D canvas.** No speed measurement yet (no PageSpeed key used). Check LCP/CLS next run.
