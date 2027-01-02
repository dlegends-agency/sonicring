# SEO log

- 2026-12-30: Setup. Created seo/ (context, keyword map, backlog, AI prompts, competitor sitemap snapshots). Branch seo/autopilot-setup-2026-12-30.
- 2026-12-30: Added real 404 page (public/404.html) so unknown URLs return 404 instead of the homepage with 200. Applies to any unknown URL, e.g. https://sonicring.com/blog
- 2026-12-30: Added JSON-LD (Organization, WebSite, SoftwareApplication with $299/$499/$799 offers, FAQPage) to https://sonicring.com/ and (SoftwareApplication, BreadcrumbList) to https://sonicring.com/plan/
- 2026-12-30: Sitemap: removed /privacy-policy and /terms-and-conditions (app shell, canonical /), added lastmod. Added https://sonicring.com/llms.txt
- 2026-12-30 (nightly): Shipped https://sonicring.com/ai-receptionist-for-plumbers/ (BTB copy, JSON-LD, pre-filled demo link, internal links from /, /plan/, /demo/, sitemap.xml, llms.txt). Added noindex to /office/report-audit/, disallowed /funnel and /report-audit in robots.txt, and fixed 4px mobile overflow on / at 375px.
- 2026-12-31 (nightly): Shipped https://sonicring.com/ai-receptionist-for-hvac/ (BTB copy, SoftwareApplication + FAQPage + BreadcrumbList JSON-LD, pre-filled /demo/?industry=hvac link, internal links from /, /plan/, /demo/, /ai-receptionist-for-plumbers/, sitemap.xml, llms.txt) and extracted shared public/office/trade.css.
- 2027-01-01 (nightly): Shipped https://sonicring.com/gohighlevel-alternative/ (BTB copy, sourced GoHighLevel pricing & AI specialists as of 2027-01-01, SoftwareApplication + FAQPage + BreadcrumbList JSON-LD, internal links from /, /plan/, /demo/, /ai-receptionist-for-plumbers/, /ai-receptionist-for-hvac/, sitemap.xml, llms.txt).
