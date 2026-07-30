# Shotkut.com — Bug & SEO Audit Report

**Site audited:** [https://www.shotkut.com](https://www.shotkut.com)  
**Date:** July 2026  
**Auditor:** Nirmal Kumar  
**Methods:** Manual browsing of public pages, HTTP response inspection, HTML/meta review, robots/sitemap check, Google brand search context  

> Interview note: Every item below is based on publicly observable behavior. I can walk through how to reproduce each finding.

---

## Part A — UI / Functional bugs (3)

### Bug 1 — Client-side routing returns HTTP 200 for unknown URLs (soft 404)

| Field | Detail |
|--------|--------|
| **Type** | Functional / SEO-adjacent |
| **Severity** | Medium–High |
| **Repro** | Open `https://www.shotkut.com/nonexistent-page-xyz` (or any random path) |
| **Observed** | Server responds **HTTP 200** with the SPA shell, not **404** |
| **Why it matters** | Broken or mistyped links look “fine” to crawlers and monitoring tools; users may see a blank/error client state; soft-404s hurt SEO quality signals |
| **Suggested fix** | Configure the host (Vercel rewrites) so unknown paths still load the SPA, but add a client **Not Found** route *and* ideally a server/edge rule for true 404 on non-asset unknown URLs when possible. Ensure `noindex` on pure error states. |

**Screenshot placeholder:** capture Network tab showing status **200** for a nonsense path + on-page empty/error UI.

---

### Bug 2 — SPA depends entirely on JavaScript (degraded experience / crawl risk)

| Field | Detail |
|--------|--------|
| **Type** | UI / Progressive enhancement |
| **Severity** | Medium |
| **Repro** | View page source / disable JS / read noscript path |
| **Observed** | Shell includes messaging equivalent to *“You need to enable JavaScript to run this app.”* Primary catalogue content is not meaningfully present as static HTML. |
| **Why it matters** | Without JS, users see almost nothing. Crawlers and social bots that poorly execute JS may under-index category/content pages. |
| **Suggested fix** | Prefer SSR/SSG or prerender for marketing + category landing pages (Next.js/Nuxt or prerender service). Keep the app interactive after hydration. |

**Screenshot placeholder:** View Source / noscript message / empty root without JS.

---

### Bug 3 — Twitter card description shows broken currency character (`?79`)

| Field | Detail |
|--------|--------|
| **Type** | UI / metadata presentation |
| **Severity** | Low–Medium |
| **Repro** | Inspect `<meta name="twitter:description" …>` on homepage HTML |
| **Observed** | Text includes `Affordable plans starting ?79` — the **₹** (rupee) symbol is corrupted to `?` |
| **Why it matters** | When shared on X/Twitter, the snippet looks unprofessional (“starting ?79” instead of “starting ₹79”). Signals encoding/CMS template issues. |
| **Suggested fix** | Ensure UTF-8 end-to-end; use `₹` or `Rs.` / `INR 79` in meta generators; validate with [Twitter Card Validator](https://cards-dev.twitter.com/validator) / open graph debuggers. |

**Screenshot placeholder:** DevTools Elements → highlight `twitter:description` with `?79`.

---

## Part B — Security finding (bonus)

### Security — Overly permissive CORS: `Access-Control-Allow-Origin: *`

| Field | Detail |
|--------|--------|
| **Type** | Security configuration |
| **Severity** | Medium (context-dependent) |
| **Repro** | `curl -I https://www.shotkut.com/` or browser Network → Response Headers |
| **Observed** | Response includes **`Access-Control-Allow-Origin: *`** |
| **Why it matters** | `*` allows any origin to read responses from browser JS for simple requests. If any authenticated or sensitive API ever relies on this same origin policy pattern without proper cookie/CSRF controls, risk increases. Even for a public site, broad CORS is often unnecessary on the marketing origin and is a red flag in audits. |
| **Suggested fix** | Restrict CORS to known frontends/API consumers. Never combine `*` with `Access-Control-Allow-Credentials: true`. Prefer explicit allowlist. Review API gateways separately from the static SPA host. |

**Screenshot placeholder:** Response headers showing `Access-Control-Allow-Origin: *`.

---

## Part C — SEO evaluation & improvement

### Google presentation for query: `shotkut`

**Brand risk:** The query **“shotkut”** is very close to **“shotcut”** (popular open-source video editor: shotcut.org). In practice, many users and results may confuse the two brands. Shotkut must win **brand SERP clarity**.

**Current on-page metadata (homepage) — strong baseline:**

- **Title:** `Shotkut - Premium Indian Stock Videos | HD & 4K Footage`
- **Meta description:** Clear value prop (Indian stock, HD/4K, royalty-free, pricing mention)
- **Canonical:** `https://shotkut.com/`
- **robots.txt:** Present; disallows `/admin`, `/dashboard`, etc.
- **sitemap.xml:** Present and large (good signal that product URLs are listed)
- **Open Graph / Twitter tags:** Present

**How the search result *should* read (target SERP):**

| Element | Recommended direction |
|---------|------------------------|
| **Title** | Lead with **Shotkut** + primary intent: *Indian stock footage* |
| **Description** | Differentiate from Shotcut editor: *stock video marketplace*, *Indian-focused*, *HD/4K*, *royalty-free*, clear CTA |
| **URL** | Prefer consistent host (www vs apex) matching canonical |

Example improved title (optional A/B):

> Shotkut: Indian Stock Footage (HD & 4K) | Royalty-Free Video Clips

Example improved description:

> Download premium Indian stock videos in HD & 4K — culture, festivals, cities & landscapes. Royalty-free licenses for creators and brands. Browse Shotkut’s library.

### 1 specific technical / content SEO improvement (priority)

**Fix host consistency + strengthen brand SERP against “Shotcut” confusion.**

1. **Host canonicalization:**  
   - `https://shotkut.com/` returns **307** (redirect) while www serves 200.  
   - Ensure **one preferred host** everywhere: canonical, sitemap URLs, OG `og:url`, internal links, Google Search Console property. Mixed apex/www dilutes signals.

2. **Content differentiator (on-page):**  
   - Add a visible H1/subcopy near the hero: *“Shotkut is a stock footage marketplace — not a video editor.”*  
   - Optional FAQ schema: “Is Shotkut the same as Shotcut?” → No, explain marketplace vs editor.  
   - This is a **content SEO** fix that directly improves click confidence when users search the brand name.

3. **Social meta hygiene:**  
   - Fix `?79` encoding in Twitter description (see Bug 3).  
   - Prefer a **1200×630 OG image** (footage collage) instead of only a 512×512 logo for `summary_large_image`.

**Why this is interview-safe:**  
It’s specific, reproducible, and doesn’t claim ranking guarantees—only clearer indexing, branding, and snippet quality.

---

## Summary table

| # | Category | Finding |
|---|----------|---------|
| 1 | Functional | Soft 404 — unknown paths return 200 |
| 2 | UI / crawl | JS-only SPA shell; weak without JS |
| 3 | UI / meta | Twitter description currency `?79` |
| 4 | Security (bonus) | `Access-Control-Allow-Origin: *` |
| SEO | Technical + content | Canonical host consistency + brand disambiguation vs Shotcut + meta encoding/OG image |

---

## Screenshots checklist (add before submission)

1. Network tab: nonsense URL → **200**  
2. View Source / disabled JS message  
3. DevTools: `twitter:description` with `?79`  
4. Response headers: `Access-Control-Allow-Origin: *`  
5. Google SERP for `shotkut` (and optionally `shotkut stock video`)  
6. robots.txt + sitemap URL in browser  

Place images in `/docs/screenshots/` or embed in a Google Doc alongside this report.
