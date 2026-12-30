# SEO Audit & Optimization Report — The Appaxle Studio (`theappaxlestudio.online`)

**Audit Date:** 2026-12-30  
**Target Production Domain:** `https://www.theappaxlestudio.online`  
**Verified Business Location:** 433G+FM3, Neelambur, Coimbatore, Tamil Nadu, India  
**Verified Contact Email:** `theappaxlestudio@gmail.com`  
**Pre-SEO Git Checkpoint:** `5553c2f` (`Checkpoint before comprehensive SEO optimization`)  
**Verification Scope:** Local Express/Node server (`http://localhost:3000`) tested via Headless Chrome (CDP). Production URL verification is marked **Pending** until changes are deployed to `https://www.theappaxlestudio.online`.

---

## 1. Initial SEO Audit Findings & Severity

| Severity | Issue Identified | Affected Pages | Status |
| :--- | :--- | :--- | :--- |
| **Critical** | Canonical URL, Open Graph URL, Twitter image, and JSON-LD pointed to wrong `.com` domain (`theappaxlestudio.com`) and non-existent `/og-image.jpg` | `index.html` | **Fixed** |
| **Critical** | Missing `<meta name="description">`, canonical URLs, `<meta name="robots">`, Open Graph, Twitter Cards, and JSON-LD structured data | `about.html`, `services.html`, `work.html`, `clients.html`, `team.html`, `method.html` (partial) | **Fixed** |
| **Critical** | Missing root `robots.txt`, `sitemap.xml`, `favicon.svg`, branded `og-image.png`, and custom `404.html` | Site-wide | **Fixed** |
| **High** | Unconditional preloading of ~3.8 MB of hero/sticker PNGs inside `main.js` on every subpage even where those elements do not exist | All 6 subpages | **Fixed** |
| **High** | Broken image request (`<img src="">` on `#bento-lightbox-img`) and `ReferenceError: combinations is not defined` in hero morph loop | `work.html`, `main.js` | **Fixed** |
| **High** | Deprecated keyword-stuffed `<meta name="keywords">` and unverifiable `"top-rated"` claim in meta description | `index.html` | **Fixed** |
| **High** | Below-the-fold portfolio & card images on `index.html` loaded eagerly without `loading="lazy"` | `index.html` | **Fixed** |
| **Medium** | `aria-labelledby="hero-heading"` referenced a missing `id="hero-heading"` on `<h1>`; decorative hero stickers had non-empty generic `alt` text | `index.html` | **Fixed** |
| **Medium** | Oversized source PNGs (`arcopus-preview.png` 2.08 MB, `hunnybee-preview-hover.png` 1.87 MB, `hero-builder2-trans.png` 1.29 MB, `team-*-cutout.png` 402–610 KB) | `index.html`, `work.html`, `team.html` | **Recommended** (convert to WebP/AVIF with `<picture>` fallback) |
| **Medium** | Footer social links (`Twitter / X`, `Instagram`, `LinkedIn`) currently use `href="#"` placeholders | All 7 pages | **Pending** (requires verified live profile URLs) |
| **Medium** | Hosting-level HTTPS / `www` vs non-`www` canonical redirect & static asset caching headers | Production hosting | **Pending** (configure at DNS/host level) |

---

## 2. Modified & Created Files

### Modified Files
- `index.html` — Corrected production domain (`https://www.theappaxlestudio.online/`), updated title/description, removed keyword-stuffed meta keywords & `"top-rated"` claim, added complete `@graph` JSON-LD (`Organization` + `ProfessionalService`, `WebSite`, `WebPage`), added `favicon.svg`, `og-image.png`, `id="hero-heading"`, `alt=""` on decorative stickers, and `loading="lazy" decoding="async"` on below-the-fold images.
- `about.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, and `AboutPage` + `BreadcrumbList` JSON-LD.
- `services.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, and `CollectionPage` + 6 `Service` items + `BreadcrumbList` JSON-LD.
- `work.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, `CollectionPage` + `CreativeWork` list + `BreadcrumbList` JSON-LD, and fixed empty `src=""` on `#bento-lightbox-img`.
- `clients.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, and `WebPage` + `BreadcrumbList` JSON-LD.
- `team.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, and `ProfilePage` + 6 `Person` entities (including updated designations for Shyam and Charu) + `BreadcrumbList` JSON-LD.
- `method.html` — Added unique title, meta description, canonical, robots, favicon, OG/Twitter tags, and `WebPage` + 6-step `HowTo` + `BreadcrumbList` JSON-LD.
- `main.js` — Gated hero/sticker image preloads so they only download on pages containing those elements; fixed `ReferenceError: combinations is not defined` in the Shipped hero morph animation.
- `server.js` — Added `.xml` and `.txt` MIME types and wired custom `404.html` response with HTTP `404` status.

### Created Files
- `robots.txt` — Allows crawling of all public pages and rendering assets; declares production `sitemap.xml`.
- `sitemap.xml` — Valid XML sitemap listing all 7 canonical production URLs (`https://www.theappaxlestudio.online/...`).
- `favicon.svg` — Minimalist Appaxle `a.` brand favicon (`#0D0D0D` / `#F5C518`).
- `og-image.png` — Branded 1200×630 Open Graph / Twitter preview card featuring the official lowercase `theappaxlestudio.` wordmark and Coimbatore location.
- `404.html` — Custom branded 404 page (`noindex, follow`) with navigation links back to Home, Services, and Work.
- `SEO_AUDIT_REPORT.md` — This report.

---

## 3. Page-Specific Keyword Mapping *(Provisional — No Live Keyword Tool API Connected)*

> **Note:** Search volume and keyword difficulty are intentionally omitted because live keyword research APIs were not connected. Keyword assignments are based on commercial intent, service scope, and Coimbatore local targeting to prevent cannibalization.

| Page | Primary Target Keyword | Secondary / Semantic Keywords |
| :--- | :--- | :--- |
| `index.html` | Digital marketing & web development agency in Coimbatore | creative digital agency Coimbatore, software development company Coimbatore, custom CRM & AI automation agency |
| `about.html` | Creative digital agency in Coimbatore | about The Appaxle Studio, branding agency in Coimbatore, Neelambur digital studio |
| `services.html` | Digital marketing, web development & AI automation services | custom CRM development services, AI voice calling agents, performance marketing agency Coimbatore, mobile application development, UI/UX design services, e-commerce development |
| `work.html` | Digital agency portfolio & web design projects | fashion e-commerce website portfolio, healthcare social media marketing portfolio, creative content production Coimbatore |
| `clients.html` | Brand partnerships & digital agency clients | Coimbatore digital agency clients, e-commerce & healthcare brand partners |
| `team.html` | Creative & technology agency team in Coimbatore | Appaxle Studio founders, web developers & performance marketers in Coimbatore |
| `method.html` | Digital strategy & software development process | agency project workflow, onboarding to launch process, QA & UX refinement |

---

## 4. Previous vs. Updated Metadata

| Page | Previous `<title>` | Updated `<title>` | Updated Meta Description |
| :--- | :--- | :--- | :--- |
| `index.html` | `theappaxlestudio. – Custom Mobile App & Web Development Company India` | `Digital Marketing & Web Development Agency in Coimbatore \| Appaxle` | `The Appaxle Studio is a creative digital agency in Coimbatore offering digital marketing, web development, mobile apps, custom CRM, branding & AI automation.` |
| `about.html` | `About Us – theappaxlestudio.` *(no description)* | `About The Appaxle Studio \| Creative Agency in Coimbatore` | `Meet theappaxlestudio. — a creative digital marketing, web development, and technology studio in Neelambur, Coimbatore built on zero-BS strategy and design.` |
| `services.html` | `Our Services – theappaxlestudio.` *(no description)* | `Digital Marketing, Web Development & AI Automation \| Appaxle` | `Explore Appaxle's services in Coimbatore: custom CRM systems, marketing & AI automation, AI voice agents, mobile apps, websites, UI/UX, branding & e-commerce.` |
| `work.html` | `Our Work – theappaxlestudio.` *(no description)* | `Our Work & Digital Projects \| The Appaxle Studio` | `See digital products, e-commerce websites, branding and social media campaigns shipped by The Appaxle Studio for Arc Opus, Hunnybee and Dwaragaa Sai.` |
| `clients.html` | `Our Clients – theappaxlestudio.` *(no description)* | `Our Clients & Brand Partnerships \| The Appaxle Studio` | `Discover the brands partnering with The Appaxle Studio across e-commerce, technology and healthcare for web development, SEO and social media growth.` |
| `team.html` | `Our Team – theappaxlestudio.` *(no description)* | `Meet Our Creative & Technology Team \| The Appaxle Studio` | `Meet the founders, developers, video editors, content creators and performance marketers behind The Appaxle Studio in Coimbatore, Tamil Nadu.` |
| `method.html` | `The Method – theappaxlestudio.` | `Our Digital Strategy & Development Process \| Appaxle` | `See how The Appaxle Studio turns raw ideas into shipped websites, apps and campaigns across six stages: onboarding, research, strategy, build, QA and launch.` |

---

## 5. Measured Performance Before vs. After Optimization *(Local Chrome CDP, `1440×900`)*

| Page | Total Transfer (Before → After) | Image Transfer (Before → After) | FCP (Before → After) | Broken Images | Valid JSON-LD |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `index.html` | 11,963 KB → **9,667 KB** (-19.2%) | 9,166 KB → **6,869 KB** | 536 ms → **456 ms** | 0 → **0** | Yes |
| `about.html` | 4,328 KB → **2,072 KB** (-52.1%) | 2,256 KB → **0 KB** | 456 ms → **420 ms** | 0 → **0** | Yes |
| `services.html` | 4,462 KB → **677 KB** (-84.8%) | 3,786 KB → **0 KB** | 300 ms → **280 ms** | 0 → **0** | Yes |
| `work.html` | 7,058 KB → **3,272 KB** (-53.6%) | 6,516 KB → **2,730 KB** | 320 ms → **272 ms** | 1 → **0** | Yes |
| `clients.html` | 4,771 KB → **985 KB** (-79.4%) | 4,111 KB → **325 KB** | 316 ms → **272 ms** | 0 → **0** | Yes |
| `team.html` | 7,360 KB → **3,575 KB** (-51.4%) | 6,819 KB → **3,033 KB** | 284 ms → **268 ms** | 0 → **0** | Yes |
| `method.html` | 4,520 KB → **735 KB** (-83.7%) | 3,786 KB → **0 KB** | 248 ms → **228 ms** | 0 → **0** | Yes |

### Verified Root Endpoints (`http://localhost:3000`)
- `/robots.txt` → `200 OK` (`text/plain; charset=utf-8`)
- `/sitemap.xml` → `200 OK` (`application/xml; charset=utf-8`)
- `/favicon.svg` → `200 OK` (`image/svg+xml`)
- `/og-image.png` → `200 OK` (`image/png`)
- `/non-existent-test-404` → `404 Not Found` (`text/html; charset=utf-8`, custom `404.html`)

---

## 6. Remaining Items Requiring Approval or External Access

1. **Image Format Compression (WebP/AVIF):** Converting the large source PNGs (`arcopus-preview.png`, `hunnybee-preview.png`, `hero-*-trans.png`, `team-*-cutout.png`) to WebP with `<picture>` fallbacks will cut an additional ~4–5 MB from `index.html`, `work.html`, and `team.html`. (Python `PIL`/`cwebp` was not installed in this environment.)
2. **Verified Social Profile URLs:** Replace `href="#"` in the global footer for Twitter/X, Instagram, and LinkedIn and add verified URLs to `sameAs` in `index.html` JSON-LD once confirmed.
3. **Production Domain Redirects & Caching:** Configure 301 redirects at the hosting/CDN layer so `http://`, `https://theappaxlestudio.online` (non-`www`), and `/index.html` all resolve cleanly to `https://www.theappaxlestudio.online/`, and set `Cache-Control: public, max-age=31536000, immutable` for versioned static assets.
4. **Manual Search Console, Bing Webmaster Tools, GA4 & Google Business Profile Setup:**
   - **Google Search Console:** Add `https://www.theappaxlestudio.online` as a Domain property via DNS TXT record; submit `https://www.theappaxlestudio.online/sitemap.xml`; inspect all 7 URLs via URL Inspection.
   - **Bing Webmaster Tools:** Import verified property directly from Google Search Console and submit `sitemap.xml`.
   - **Google Business Profile:** Create/claim profile for **The Appaxle Studio** at `433G+FM3, Neelambur, Coimbatore, Tamil Nadu, India` with website `https://www.theappaxlestudio.online`, primary category *Marketing Agency* / secondary *Website Designer*, and verified business photos.
   - **GA4 Event Tracking (Privacy-Safe, No PII):** Once GA4 Measurement ID is added, fire events only on confirmed actions (never send names, emails, or message bodies):
     - `generate_lead` (fire **only** after backend confirmation on the Contact form or DM Typewriter — never on button click alone)
     - `click_email` (`mailto:theappaxlestudio@gmail.com`)
     - `view_portfolio_project` (`work.html` modal open with project slug)
     - `cta_click` (`Slide In DMs`, `Start a Project`)

---

## 7. Recommended 90-Day Organic Content & Growth Roadmap *(Pending Approval — No New Pages Published)*

### Days 1–30: Technical Foundation & Local Authority
- Deploy current SEO updates to `https://www.theappaxlestudio.online` and verify live Lighthouse + Rich Results Test scores.
- Complete Google Search Console, Bing Webmaster Tools, and Google Business Profile verification.
- Build consistent local citations (Clutch, GoodFirms, Justdial, IndiaMART, LinkedIn Company Page) using exact NAP (`The Appaxle Studio`, `433G+FM3, Neelambur, Coimbatore, Tamil Nadu, India`, `https://www.theappaxlestudio.online`).

### Days 31–60: High-Intent Dedicated Service Landing Pages *(Requires Approval)*
Create focused, non-cannibalizing landing pages linked from `services.html` and the footer:
1. `/digital-marketing-coimbatore.html` — Performance marketing, Meta Ads, Google Ads, SEO & SMM
2. `/web-development-coimbatore.html` — Custom websites, e-commerce storefronts & web apps
3. `/custom-crm-development.html` — Lead tracking, sales pipelines & CRM automation
4. `/ai-automation-agency.html` — AI agents, AI voice calling & business process automation
5. `/branding-ui-ux-design.html` — Brand identity, design systems & conversion UX

### Days 61–90: Industry Authority & Real Case Studies *(Requires Approval)*
- Publish full, crawlable case study pages for **Arc Opus** (fashion e-commerce + inventory + SEO) and **Dwaragaa Sai Diagnostics** (healthcare social media + video production) using only verified deliverables and outcomes.
- Create original, practical industry guides targeting Coimbatore & Tamil Nadu verticals: **healthcare/diagnostics**, **interior design & home automation**, **real estate**, and **industrial/manufacturing businesses** (e.g., *"How Coimbatore Clinics & Diagnostics Centres Can Structure Local SEO & Reels"*, *"Custom CRM vs. Spreadsheets for Real Estate & Interior Studios"*).
- Add genuine FAQ sections (with `FAQPage` schema only where visible on-page) answering real client questions on timelines, pricing models, and deliverables.
