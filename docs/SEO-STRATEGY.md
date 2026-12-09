# SEO strategy — “high yield savings account singapore”

**Prepared:** 4 December 2026  
**Site:** [hysa.jh123x.com](https://hysa.jh123x.com/)  
**Primary keyword:** `high yield savings account singapore`  
**Supporting intent:** best / 2026 / EIR / calculator / no salary credit / vs fixed deposit

---

## 1. Executive summary

The site already has better technical SEO than most personal-finance side projects:
clean canonicals, per-route metadata, JSON-LD, a generated sitemap, `llms.txt`, explicit
AI-crawler allowances and a fast, mobile-first calculator. The gap is not crawlability
or tags — it is **content depth and authority for the informational query**.

Before this change, the homepage was a 743-word calculator whose H1 was
“Best Savings Account Rates in Singapore”. It did not contain the target phrase in the
H1, and there was no long-form page answering the question a searcher actually asks
when they type “high yield savings account singapore”. The pages competing for the
term are 1,500–6,300-word comparison guides with multiple rate tables, persona
sections, FAQs and visible freshness dates.

This work closes the most important on-page gap:

1. A new **2,000-word guide** at `/high-yield-savings-account-singapore` with the exact
   term in the URL, H1, title, first paragraph and FAQ, plus a **live 19-account
   comparison table** calculated from the same registry as the calculator.
2. The homepage H1, title and description now target the keyword and the 2026
   modifier; the homepage links to the guide.
3. The FAQ and rate-history pages now use the keyword in their H1s; both link to the
   guide.
4. `Article` + `FAQPage` + `Organization` structured data, a visible author byline,
   visible “last updated” date, methodology and source links on the guide.
5. Guide added to the sitemap, `llms.txt`, Netlify redirects and footer.

The remaining high-impact work is **server-rendering the body copy** (the initial HTML
still contains only a 192-word `<noscript>` fallback), **fixing thin pages** (bank
overviews are 85 words; account pages 230–270), **Google Search Console setup** and
**backlinks**. Those are the focus of the 90-day roadmap in section 8.

Since this analysis, every canonical route is also **prerendered at build time**: the
initial HTML now carries that route's own canonical, title, description, Open Graph
tags and JSON-LD (`scripts/prerender-seo.mjs`), so crawlers and social scrapers no
longer receive the homepage canonical on every subpage.

---

## 2. What the SERP looks like

The query is **informational with commercial investigation**: people want to know
which account pays the most, how the bonus conditions work, and whether the headline
rate is real. Google mixes comparison guides, bank product pages, community threads
(Reddit) and calculators.

A search snapshot on 4 December 2026 surfaced these recurring competitors:

| # | Result | Type | Why it ranks |
|---|--------|------|--------------|
| 1 | [MoneySmart — Best Savings Accounts](https://www.moneysmart.sg/savings-account) | Comparison marketplace | Huge domain authority, affiliate tables, calculators, constant updates |
| 2 | [SingSaver — Best Savings Accounts](https://www.singsaver.com.sg/banking/blog/best-savings-account-singapore) | Comparison marketplace | ~5,200 words, 5 tables, salary/no-salary sections, Product + BlogPosting schema |
| 3 | [StashAway — Best Bank Savings Accounts](https://www.stashaway.sg/r/best-singapore-savings-account-high-interest-rates) | Fintech content | ~6,300 words, 20 tables, persona sections, Article schema |
| 4 | [Syfe — Top High-Interest Savings Accounts](https://www.syfe.com/magazine/top-high-interest-bank-savings-accounts-singapore/) | Fintech content | ~2,500 words, 8 tables, monthly date in title |
| 5 | [Seedly — Best Savings Accounts](https://blog.seedly.sg/reviews/savings-accounts/) | Community/review | ~2,700 words, brand authority, 25+ account reviews |
| 6 | [DollarsAndSense — Best Savings Accounts by Tier](https://dollarsandsense.sg/from-1-to-100000-the-best-savings-accounts-in-singapore-for-every-savings-tier/) | Publisher | Balance-tier structure, strong editorial brand |
| 7 | [SingFinance — HYSA vs Fixed Deposit](https://www.singfinance.com.sg/hysa-vs-fixed-deposit-account-which-is-better-for-savings/) | Bank content | Exact “HYSA” angle, ~1,800 words |
| 8 | Bank product pages (UOB One, OCBC 360, DBS Multiplier) | Product | Brand queries and product intent |

Positions fluctuate by location, personalisation and AI Overviews. The important
pattern is the **format**: long comparison pages with several tables and a clear
“which account for whom” answer, not a single calculator screen.

### Competitor teardown

Measurements are full-page text extracted from the public HTML on 4 December 2026;
they include navigation and footer copy, so treat them as relative rather than exact.

| Competitor | Words | Tables | Freshness signal | Schema detected | Main angle |
|---|---:|---:|---|---|---|
| SingSaver | 5,239 | 5 | Updated 3 Dec 2026 | Product, BlogPosting, BreadcrumbList | Affiliate comparison; salary vs no-salary |
| StashAway | 6,297 | 20 | Updated 3 Dec 2026 | WebSite, Article, BreadcrumbList | Persona-based (graduate, adult, retiree) |
| Syfe | 2,469 | 8 | December 2026 in title/H1 | Organization, WebSite, BreadcrumbList | High-interest accounts, qualification criteria |
| Seedly | 2,687 | 1 | Updated June 2026 | None detected | Review-led, account-by-account |
| DollarsAndSense | 1,562 | 0 | “2026 Edition” | None detected | Balance tiers ($1 → $100k) |
| SingFinance | 1,776 | 1 | May 2026 | None detected | HYSA vs fixed deposit |
| **SG HYSA Calculator (new guide)** | **~2,000** | **1 (19 rows)** | **4 Dec 2026 + live rates** | **Organization, Article, FAQPage, WebPage, BreadcrumbList, ItemList** | **EIR-first, live data, no affiliate bias** |

### What the competitors do well

- **They answer the question in prose before asking for a click.** The searcher gets
  a definition, a shortlist and a table without opening the calculator.
- **They segment by profile.** Salary crediting vs no salary credit, balance tiers,
  fresh graduates, retirees. This captures long-tail variants.
- **They show freshness.** “2026”, “December 2026”, dated updates and FAQ blocks.
- **They have topical authority.** Dozens of related articles about savings, fixed
  deposits, cards and investing, all interlinked.
- **They have links.** Affiliate partnerships, PR, community mentions and years of
  accumulated domain authority.

### Where they are weak — and where this site can win

- **Static numbers go stale.** Most competitors publish a table, then update it
  monthly or quarterly. This site computes the table from dated rate snapshots.
- **Advertised rates dominate.** Affiliate pages are incentivised to show the maximum
  rate. An **EIR-first** comparison is genuinely different and more useful.
- **No personalisation.** Competitors show a generic table. This site can show the EIR
  for the reader’s own salary, spend and balance.
- **Thin provenance.** Many list a rate without a source. Every account page here has a
  dated snapshot with a source link.
- **Weak Q&A.** Few competitors expose a complete, visible FAQ with schema. This site
  already had 25 sourced answers; the new guide adds a focused, visible FAQ.

The winning position is **“the unbiased EIR calculator that explains the conditions”**,
not another affiliate listicle.

---

## 3. Current site audit

### Strengths (keep these)

- One canonical per route, rewritten by `useSeo` (`src/seo/useSeo.ts`) and baked into
  the served HTML by the build-time prerender (`src/seo/routes.ts` builders,
  fed by `src/seo/route-manifest.ts`).
- Titles and descriptions are constrained by tests (≤65 / 110–165 chars).
- Per-route JSON-LD: `WebSite`, `Person`, `WebApplication`, `WebPage`, `ItemList`,
  `FAQPage`, `FinancialProduct`, `BreadcrumbList`.
- Generated `sitemap.xml` and `llms.txt` from the bank registry.
- `robots.txt` explicitly allows GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot,
  Google-Extended, Applebot, Bingbot, CCBot and others.
- Netlify `_redirects` is generated from the same route manifest, returns real 404s
  for unknown paths and serves each prerendered page at its clean URL.
- Lazy-loaded charts, deferred ads and a deliberate LCP strategy.
- 25 sourced FAQ answers (~3,800 words) and dated rate history per account.

### Gaps found

| Area | Before | Impact | Status |
|---|---|---:|---|
| Homepage H1 | “Best Savings Account Rates in Singapore” — no target phrase | High | **Fixed** |
| Homepage content | 743 rendered words, no explanatory section | High | **Mitigated** via new guide + link |
| Informational landing page | None | High | **Fixed** — new guide |
| FAQ H1 | “High Yield Savings Account FAQ” — no “Singapore” | Medium | **Fixed** |
| Rate-history H1/intro | 44 rendered words; generic H1 | High | **Improved** — keyword H1 + intro |
| Bank overview pages | 85 words | High | Open — roadmap |
| Account detail pages | 230–270 words | High | Open — roadmap |
| Server-rendered content | 192 words in initial HTML; app is CSR | High | Open — body content; head is prerendered |
| Per-route canonical in raw HTML | Every URL served the homepage canonical until JS ran | High | **Fixed** — build-time head prerender |
| Author/E-E-A-T | Schema only; no on-site author/methodology page | Medium | Partly fixed — byline + methodology on guide |
| Visible freshness | Schema/llms only | Medium | **Fixed on guide**; add to homepage |
| Internal links to a hub | None | High | **Fixed** — homepage, FAQ, history, footer |
| Backlinks | Mostly owned properties + a Reddit mention | High | Open — off-page plan |
| Search Console | No verification meta found | High | Open — owner action |
| Video schema | Walkthrough has video but no `VideoObject` | Low/medium | Open |
| Organization schema | Missing | Medium | **Fixed** |

### The client-rendering problem

The initial HTML for any route started as the same shell plus a 192-word `<noscript>`
block, including the homepage `<link rel="canonical">`. Google can render JavaScript,
but rendering is deferred, and many AI/answer crawlers and social previewers do not
execute the app at all — so they saw the homepage canonical for every subpage.

The **head** half of this is fixed: `scripts/prerender-seo.mjs` writes one HTML file per
canonical route at build time, with that route's canonical, title, description, Open
Graph/Twitter tags and JSON-LD. `src/seo/routes.ts` holds one metadata builder per
route and `src/seo/route-manifest.ts` feeds those same builders with registry data at
build time, so the pre-JS and post-hydration metadata agree.
Netlify serves each file at its clean URL through generated `_redirects` rules.

Still open: the **body** is client-rendered. The guide is 2,000 words in the DOM after
hydration and roughly 200 words in the raw HTML. Two practical fixes:

1. **Enable Netlify Prerendering** for crawlers (no code change; configure in the
   Netlify UI). This is the fastest route.
2. **Full build-time render** (Playwright or `react-dom/server` + Vite SSR) for the
   homepage, guide, FAQ, history and every bank/account page. More work, but gives
   every crawler the full HTML and removes the JS-rendering dependency.

Verify with:

```bash
curl -s https://hysa.jh123x.com/bank/ocbc/360-account | grep -o '<link rel="canonical"[^>]*>'
```

If the canonical names the homepage instead of the account URL, the prerender step did
not run (or Netlify did not pick up the generated `_redirects`).

---

## 4. Keyword strategy

### Primary and supporting terms

| Keyword | Intent | Target page | Priority |
|---|---|---|---|
| high yield savings account singapore | Informational | `/high-yield-savings-account-singapore` | P0 |
| best high yield savings account singapore | Commercial investigation | Homepage + guide | P0 |
| high yield savings account singapore 2026 | Informational, freshness | Guide (title/H1) | P0 |
| high interest savings account singapore | Synonym | Guide + FAQ | P1 |
| savings account interest rate singapore | Informational | `/history` + guide | P1 |
| singapore savings account calculator | Transactional | Homepage | P1 |
| EIR savings account singapore | Informational | FAQ + guide | P1 |
| best savings account singapore | Head term, commercial | Future page | P1 |
| savings account without salary credit singapore | Long-tail | Future page | P2 |
| high yield savings account vs fixed deposit singapore | Long-tail | Future page | P2 |
| savings account for 100k singapore | Long-tail | Future page / guide section | P2 |
| HYSA Singapore | Short/brand | Homepage + guide | P2 |

### Cannibalisation guardrail

Keep the two main URLs on different intents:

- **Homepage** = calculator / “show me my EIR now” (transactional).
- **Guide** = “explain HYSAs and compare them” (informational).

Titles reflect this: the homepage says “Best … — HYSA Calculator”, the guide says
“High Yield Savings Account Singapore 2026 — Compare EIR”. Monitor Search Console
queries per URL; if both rank for the same query, consolidate or re-point internal
links rather than adding a third page.

---

## 5. What was shipped in this change

| File | Change |
|---|---|
| `src/pages/HysaGuidePage.tsx` | New 2,000-word guide with live 19-account table, 6 visible FAQs, methodology, sources, byline and CTA |
| `src/seo/site.ts` | New guide metadata; `Organization` schema; `Article` + reusable `FAQPage` builder; keyword-aligned homepage/FAQ/history titles |
| `src/pages/CurrentRatesTab.tsx` | H1 now “Best High Yield Savings Account Singapore”; link to the guide |
| `src/pages/FaqPage.tsx` | H1 includes “Singapore”; link to the guide |
| `src/pages/HistoryTab.tsx` | Keyword H1 + introductory copy + guide link |
| `src/App.tsx` | New `/high-yield-savings-account-singapore` route |
| `public/_redirects` | SPA 200 rule for the new route (now generated at build time by `scripts/prerender-seo.mjs`) |
| `scripts/generate-sitemap.mjs` / `generate-llms.mjs` | Guide added to sitemap + AI index |
| `src/Components/Footer.tsx` | Site-wide “HYSA guide” link |
| `index.html` | Updated static title/description/OG/Twitter + no-script link |
| `scripts/check-docs.mjs` | Sitemap route allow-list updated |
| Tests/snapshots | New guide test; SEO/static tests; snapshots refreshed |

Verification run:

```bash
npx tsc --noEmit
npm test -- --run          # 698 tests pass
npm run build
npm run docs:check
```

Rendered checks on the production build:

- Guide: 2,002 words, 19 table rows, one H1, no horizontal overflow at 390 px.
- JSON-LD types: `Organization, Person, Article, FAQPage, WebPage, BreadcrumbList, ItemList`.
- Homepage H1: “Best High Yield Savings Account Singapore”.

---

### Articles hub and document-page refresh (shipped 4 Dec 2026)

- `/articles` is a filtered hub for explainers, rate-watch posts and data pieces.
- Seed articles: HYSA vs fixed deposit, no-salary-credit accounts, and a
  data-driven “Singapore savings account rate changes in 2026” post.
- Each article has `BlogPosting` + `WebPage` + breadcrumb schema, an optional
  visible `FAQPage`, visible dates, a table of contents and live registry-backed
  tables where relevant.
- `/articles` and every article are added to the sitemap and `llms.txt`.
- The FAQ, guide and articles now share a `PageShell` with the same gutter as the
  calculator, a compact hero card, consistent meta rows and a narrower reading
  column. This replaces the old centred `Container` treatment that made document
  pages feel detached from the app.

- `/lookup` adds a search workflow across accounts, banks, articles, FAQ
  answers and key pages. It is linked from the header and included in the
  sitemap and `llms.txt`.

### Prerendered per-route canonicals (shipped 5 Dec 2026)

- **Before:** `build/index.html` was served for every route, so every subpage
  shipped the homepage `<link rel="canonical" href="https://hysa.jh123x.com/">`,
  title and OG tags in its raw HTML. The correct values only appeared after React
  hydrated, which non-JS crawlers and social scrapers never see.
- `src/seo/routes.ts` holds one builder per route (`homeSeo()`, `accountSeo()`, …)
  and `src/seo/route-manifest.ts` walks the registry and articles to feed them, so
  the prerenderer and the pages compose the same `SeoConfig`.
- `scripts/prerender-seo.mjs` (run by `npm run build`) writes one HTML file per
  route with that route's canonical, title, description, OG/Twitter tags and
  JSON-LD, then regenerates `build/_redirects` so Netlify serves each file at its
  clean URL (including the trailing-slash form).
- `index.html` holds the homepage head inside `<!-- seo:head:start -->` /
  `<!-- seo:head:end -->` markers; the builder replaces that block.
- Pages call the shared builders (`homeSeo()`, `accountSeo(account)`, …) so the
  prerendered and hydrated metadata cannot drift.
- Guarded by `src/seo/prerender.test.ts`, which also proves every sitemap URL has
  a prerendered route and that the per-route rewrites precede the SPA fallbacks.

The cadence is deliberate: evergreen explainers are published when they are
ready; rate-watch posts are published when rates change, not on a forced monthly
schedule. The “best right now” intent stays on the guide/calculator.

## 6. Content briefs for the next pages

Do not publish all three at once. Publish one, interlink it, measure for 4–6 weeks,
then add the next.

### A. `/best-savings-account-singapore` (P1)

- **Target:** `best savings account singapore` (higher volume, broader intent).
- **Angle:** a decision page, not another rate list. “Pick the account that matches
  how you already bank.”
- **Outline:** key takeaways → live top-5 table → by salary behaviour → by balance
  tier → by effort level → common mistakes → FAQ → calculator CTA.
- **Length:** 1,800–2,200 words; at least one live table.
- **Links:** guide, calculator, account pages, FAQ, history.

### B. `/savings-account-without-salary-credit-singapore` (P2)

- **Target:** `savings account without salary credit singapore` and close variants.
- **Angle:** the no-conditions shortlist: Maribank, GXS, CIMB FastSaver,
  Maybank iSAVvy, plus the trade-offs versus a salary-crediting account.
- **Length:** 1,200–1,500 words; one table; scenario examples ($10k, $50k, $100k).
- **Links:** guide, Maribank/GXS/CIMB account pages, calculator.

### C. `/high-yield-savings-account-vs-fixed-deposit` (P2)

- **Target:** `high yield savings account vs fixed deposit singapore`.
- **Angle:** liquidity vs locked rate, SDIC coverage, when each makes sense, and a
  worked example of the break-even rate.
- **Length:** 1,400–1,800 words; one comparison table.
- **Links:** guide, FAQ (the existing fixed-deposit answer), calculator.

---

## 7. On-page checklist for every future page

- [ ] Target phrase in the URL, `<title>`, H1 and first 100 words — once each, naturally.
- [ ] One H1; H2s phrased as the questions a searcher asks.
- [ ] A unique data table or worked example that competitors do not have.
- [ ] Visible “last updated” date and a named author with a link.
- [ ] 3–6 internal links with descriptive anchors, including one to the calculator.
- [ ] 2–5 outbound citations to MAS, SDIC, IRAS or the bank’s official page.
- [ ] FAQ answers visible on page load, then `FAQPage` JSON-LD.
- [ ] Canonical, description, OG tags via `useSeo` — never hard-coded in the page.
- [ ] Add the route to `src/App.tsx`, `src/seo/routes.ts` + `src/seo/route-manifest.ts`
  (prerendered canonical), `generate-sitemap.mjs`, `generate-llms.mjs` and
  `scripts/check-docs.mjs`.
- [ ] Run `npm run generate-seo`, `npm test -- --run`, `npm run build`, `npm run docs:check`.

---

## 8. 90-day roadmap

### P0 — shipped (this change)

- [x] Keyword-targeted guide with live comparison table and FAQ.
- [x] Homepage/FAQ/history keyword alignment and internal links.
- [x] `Organization`, `Article` and `FAQPage` schema.
- [x] Sitemap, `llms.txt`, redirects, footer link.
- [x] Tests, snapshots, build and docs check.

### P1 — next 30 days (highest leverage)

| Action | Why | Effort | Impact |
|---|---|---|---|
| Full build-time render (Playwright or `react-dom/server`) | Raw HTML still has ~200 words of body copy; the head/canonical is already prerendered, so this is about visible content for non-JS crawlers | Medium | High |
| Verify Google Search Console + Bing Webmaster Tools; submit sitemap; request indexing for the guide | Without GSC you are guessing; indexing is the gate for everything else | Low | Very high |
| Fix bank overview pages (85 words) | 13 near-empty pages waste internal-link equity | Medium | High |
| Fix account pages (230–270 words) | 19 pages are the natural landing pages for product queries | Medium | High |
| Add context to `/history` (default 3 accounts or a static latest-changes table) | 44 rendered words is thin for a page in the sitemap | Medium | High |
| Add an on-site `/about` + methodology page; link the byline | Finance is YMYL; Google and readers reward named expertise | Low | Medium |
| Add “compare with” internal links on every account page | Keeps users in the cluster and spreads link equity | Low | Medium |
| Add `VideoObject` to the walkthrough page | Video rich results and more SERP real estate | Low | Medium |
| Add a visible “Rates updated” line to the homepage | Freshness signal users can see, not just schema | Low | Medium |

### P2 — 30–90 days

| Action | Why | Effort | Impact |
|---|---|---|---|
| Publish `/best-savings-account-singapore` | Captures the larger head term and supports the guide | High | High |
| Publish the no-salary-credit page | High-intent long-tail with weak competition | Medium | High |
| Publish the HYSA vs fixed deposit page | Evergreen comparison with steady demand | Medium | Medium |
| Original data study: “Advertised vs effective savings rates, 2024–2026” | Earns links and citations; gives journalists a reason to mention the site | High | High |
| Embeddable calculator widget with an attribution link | Passive backlink acquisition from blogs and forums | High | Medium |
| Backlink outreach: jh123x.com posts, Reddit r/singaporefi, Seedly, DollarsAndSense, personal-finance newsletters | Domain authority is the main gap vs MoneySmart/Seedly | Medium | High |
| Core Web Vitals audit (CrUX/GSC) | Protect the ranking you earn | Medium | Medium |
| Title/description CTR tests on homepage and guide | Small ranking changes can lift CTR materially | Low | Medium |

### P3 — 90–180 days

- Programmatic “X vs Y” account comparison articles under `/articles`, only where
  the data is genuinely different; monitor cannibalisation before scaling.
- Monthly refresh cadence: update the year in titles, the “last updated” date and the
  guide’s rate commentary.
- Brand/entity work: consistent `Organization` details, author profiles, `sameAs`
  links, mentions in Singapore personal-finance roundups.
- Re-evaluate AI Overviews: keep concise answer blocks and `llms.txt` current so the
  site is cited even when the click does not happen.

---

## 9. Off-page / authority plan

The domain is a personal project; competitors are established comparison brands.
On-page work alone will not outrank them for the head term. The realistic plan:

1. **Owned Properties first (week 1).** Update the three jh123x.com posts about the
   calculator to link to `https://hysa.jh123x.com/high-yield-savings-account-singapore`
   with the anchor “high yield savings account Singapore”. Currently they mostly link
   to the root domain.
2. **Reddit, carefully.** The calculator already has an organic mention in
   r/singaporefi. Answer rate-comparison threads with the specific number and a link;
   do not drop the link without contributing the answer.
3. **Seedly / DollarsAndSense / SingSaver editorial.** Pitch a data-led angle, not a
   generic guest post: “We tracked every savings-rate change in 2026 — here is the
   advertised-vs-effective gap.” Their writers need original numbers.
4. **Embeddable widget.** A small “What is my EIR?” iframe or JS badge that bloggers can
   embed, with a `rel="noopener"` attribution link. This is the most scalable link
   source for a calculator.
5. **Journalist requests.** Offer comment on SORA, savings-rate cuts and “where to park
   cash” stories; link back to the data page.
6. **Track links.** Use Search Console’s Links report plus a free Ahrefs/Semrush tier;
   disavow nothing unless there is an obvious spam problem.

---

## 10. Measurement plan

Set up before the next content push:

- **Google Search Console** (domain property): submit `sitemap.xml`; check Page
  Indexing for the guide; request indexing after deploy.
- **Bing Webmaster Tools**: import from GSC; Bing feeds Copilot.
- **GA4 via GTM**: `index.html` strips profile params from shared links before
  the container loads, then `src/logic/analytics.ts` sends `calculator_engaged`,
  `guide_cta_click`, `account_opened`, `optimize_viewed`, `share_clicked`,
  `sort_changed` and `outbound_bank_click` through `track()`, which refuses to
  forward profile names or values. URL writes continue to use `replaceUrl`, so
  they do not create fake page views.
- **Rank tracking**: 10 keywords, weekly. Minimum set:
  `high yield savings account singapore`, `best high yield savings account singapore`,
  `high yield savings account singapore 2026`, `high interest savings account singapore`,
  `savings account interest rate singapore`, `best savings account singapore`,
  `savings account without salary credit singapore`,
  `high yield savings account vs fixed deposit`, `singapore savings account calculator`,
  `EIR savings account singapore`.

### 30 / 60 / 90-day targets

| Horizon | Target |
|---|---|
| 7 days | Guide indexed; sitemap processed; no canonical/structured-data errors |
| 30 days | Impressions for the primary + at least 5 variants; guide → calculator CTR measured |
| 60 days | Top 20 for at least 3 long-tail variants; first referring domains from outreach |
| 90 days | Top 10 for at least one commercial long-tail; stable page-1 presence for brand + calculator queries |

These are goals, not guarantees. A new page on a low-authority domain typically needs
3–6 months of indexing, links and refreshes before it competes with MoneySmart or
Seedly for the head term.

---

## 11. Risks and caveats

- **YMYL / finance.** Every rate claim needs a source and a date. Keep the “not
  financial advice” disclaimer and the per-snapshot source links. Do not publish
  hard-coded “best rate” claims that will be stale in a week.
- **Client-side rendering.** Until prerendering is enabled, the guide’s raw HTML is
  thin. This is the biggest single risk to the new page’s indexing.
- **Keyword cannibalisation.** Homepage and guide target overlapping terms. Keep the
  intent split (calculator vs guide) and check GSC queries per URL monthly.
- **Affiliate competition.** Do not compete on sign-up bonuses; compete on unbiased
  EIR, dated history and source transparency.
- **Rate volatility.** The live table is an advantage, but prose must avoid numbers
  that change monthly. Refer to the table rather than quoting rates in body copy.
- **AI Overviews.** Informational queries increasingly resolve without a click. Keep
  `llms.txt`, visible FAQs and concise answer blocks current so the site is cited even
  when it is not clicked.

---

## 12. Sources and further reading

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Google’s guidance on JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [SDIC — scope of deposit insurance coverage](https://www.sdic.org.sg/di_scope_of_coverage/)
- [MAS — deposit insurance explainer](https://www.mas.gov.sg/regulation/explainers/deposit-insurance)
- [IRAS — interest and taxable income](https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/what-is-taxable-what-is-not/interest)
- Competitor pages linked in section 2.
