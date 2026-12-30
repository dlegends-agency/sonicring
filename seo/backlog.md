# SEO backlog

Ordered by expected signups per hour of work. Crawl of 2026-12-30: every sitemap URL plus the React routes, common guessed paths, http/www variants (`curl`, then `wrangler pages dev dist` for the fixes). No Search Console data yet, so "traffic" judgments are not checked.

## Shipped 2026-12-30 (PR seo/autopilot-setup-2026-12-30)
- [x] Soft 404s: every unknown URL (/blog, /about, /pricing, /llms.txt, /anything) returned the homepage with 200 and a self-canonical. Added `public/404.html` (noindex) so Pages returns a real 404.
- [x] No structured data anywhere. Added JSON-LD: Organization, WebSite, SoftwareApplication with the three published prices, FAQPage (verbatim FAQ) on `/`; SoftwareApplication + BreadcrumbList on `/plan/`.
- [x] Sitemap listed `/privacy-policy` and `/terms-and-conditions`, which serve the React shell (no content in server HTML, canonical `/`). Removed; added lastmod. Added `/llms.txt` with sourced product/plan facts for AI assistants.

## Queue

1. **Waitlist signups are not stored.** Query: all (it is the conversion). Page: `/` `#waitlist-form`, `public/office/features.js`. Change: send the form to a CRM/Supabase table. NOT done by SEO: touches the form logic, which is frozen during Twilio A2P review. Owner ask. Also: SMS consent is not recorded live because `sr-supabase-anon-key` is empty.
2. **FAQ says "Can I try it now? Not yet" while /plan/ sells via Stripe checkout.** Page: `/`, `/plan/`. Change: owner decides which is true; then align FAQ, JSON-LD FAQ and llms.txt. AI assistants will repeat whichever they see.
3. **Homepage never says "AI receptionist" / "answering service" in title or H1.** Query: "ai receptionist for small business", "ai employees for small business". Page: `/`. Change: title e.g. "SonicRing — AI Receptionist & AI Employees for Local Service Businesses"; keep H1 copy, add the term to the hero chip/lede. Needs owner OK (copy).
4. **Industry pages (gap).** Queries: "ai receptionist for plumbers", "…hvac", "…electricians", "…landscapers", "…cleaning", "…auto repair", "…med spa". Page: new `/ai-receptionist-for-<trade>/` (static, like /plan/). Change: one page per trade, each with a pre-filled demo for that industry. Competitors all have these (sitemap URLs matching trade words, 2026-12-30 snapshots: Goodcall 27, Sameday 58, Podium 100). Start with plumbers + HVAC.
5. **GoHighLevel alternative page (gap).** Query: "gohighlevel alternative for contractors", "gohighlevel ai employee alternative". Page: new `/gohighlevel-alternative/`. GHL markets "Five AI-powered specialists" (gohighlevel.com/ai), very close to SonicRing's five agents. Needs sourced, dated comparison.
6. **Missed-call revenue calculator (free tool).** Query: "missed call revenue calculator", "how much do missed calls cost". Page: `/missed-call-calculator/`. The homepage already has the math (calls/day x job value); turn it into a working tool, no signup.
7. **www.sonicring.com serves 200 (duplicate host).** Canonical points to apex, so low risk, but it should 301 to https://sonicring.com. Cloudflare redirect rule (dashboard, not repo). Owner ask.
8. **Duplicate legal pages.** `/privacy-policy` + `/terms-and-conditions` (React) vs `/office/...` (static, linked from the homepage, carry SMS disclosures). Decide which is canonical after A2P review; then 301 the other. Do NOT touch the disclosure text.
9. **`/office/report-audit/` is an internal audit report, indexable (deliberately, per ReportAuditPage notes).** Likely noindex it; confirm with Cy.
10. **App shell routes (`/funnel`, `/report-audit`, `/checkout`) have no content and canonical `/` in server HTML.** `/funnel` is not disallowed in robots.txt. Add noindex to `app.html` or robots Disallow for non-marketing React routes.
11. **Homepage 4px horizontal overflow at 375px** (scrollWidth 379, Playwright 2026-12-30). Find the element.
12. **og:image is the old funnel image (`/images/og-image.png`).** Check it shows the current brand; /demo/ and /plan/ share it.
13. **Comparison pages**: Podium, Goodcall, Smith.ai, Rosie, Upfirst, Jobber Receptionist. One "alternative" page each, fair, sourced, dated.
14. **Directories** (draft only, owner submits): AI receptionist list sites seen ranking: aifrontdesklist.com, findaireceptionist.com. Draft copy in `seo/directories.md` next run.
15. **Homepage is 42 KB HTML + three.js 3D canvas.** No speed measurement yet (no PageSpeed key used). Check LCP/CLS next run.
