# AGENTS.md — SG-HYSA-Calculator

> Guidance for AI assistants working on this codebase. Follow these conventions to maximize one-shot accuracy.

## Project Overview

**SG HYSA Calculator** — Compare Singapore High Yield Savings Account interest rates based on your financial profile. Live at [hysa.jh123x.com](https://hysa.jh123x.com/).

- **Stack**: React 19, MUI 9, TypeScript, Vite, Vitest
- **Theme**: Dark mode (`bgColor: #282828`, `textColor: #FFFFFF`, `primaryColor: #9550ff`)
- **Tests**: 500+ test cases across all bank files + components
- **CI**: GitHub Actions (`node.yml`) — runs `tsc`, `docs:check`, `test:ci` + `build` in the `build` job and `walkthrough:check`, `readme:screenshots:check`, `og:check` in three browser jobs, on push/PR to `main`; `release.yml` tags `vX.Y.Z` and publishes a GitHub release after `node.yml` passes on `main`. Every job installs through `.github/actions/setup-node` (npm cache) and the browser jobs use `.github/actions/setup-playwright` (Playwright browser cache), so do not re-add a bare `npm ci` or `playwright install`; PR runs cancel superseded pushes via `concurrency`

## Directory Structure

```
src/
├── banks/           # THE single source of truth for banks + accounts
│   ├── core/        # Entity classes (no bank-specific data)
│   │   ├── financial_institution.ts  # abstract id/name/website/logo/accounts
│   │   ├── bank.ts                   # abstract Bank (requires MasRegistration)
│   │   ├── non_bank_provider.ts      # Chocolate-Finance-style provider
│   │   ├── account.ts                # abstract Account (+ derived factors)
│   │   ├── account_info.ts           # slug/name/url/logo/description value object
│   │   ├── rate_snapshot.ts          # RateSnapshot class
│   │   ├── current_rate.ts           # deriveCurrentFromHistory()
│   │   ├── factors.ts                # auto-detect Profile fields
│   │   └── registry.ts               # BankRegistry class
│   ├── index.ts     # Composition root: exports the read-only bankRegistry
│   └── <bank>/      # e.g. ocbc/, boc/, maybank/, trust/
│       ├── index.ts # class OcbcBank extends Bank (wires info + accounts)
│       ├── info/    # institution info, MAS registration, logo asset
│       └── account/<product>/   # e.g. account/360/
│           ├── index.ts    # class Ocbc360Account extends Account
│           ├── info.ts     # slug/name/url/description
│           ├── interest.ts # dated interest functions
│           ├── history.ts  # History class holding RateSnapshot objects
│           └── interest.test.ts
├── types/           # Shared TypeScript interfaces
│   ├── profile.ts       # Profile (Savings, Age, Salary, etc.) + NewProfile() factory
│   ├── interest.ts      # Interest + CutoffInterest types
│   ├── interest_result.ts  # ResultInterest class
│   ├── mas.ts           # MAS licence tier names/type
│   └── props.ts         # ResultProp interface
├── data/            # Static non-bank content
│   ├── faq.ts           # FaqEntry[], ACCORDION_FAQ, FULL_FAQ
│   ├── articles.ts      # Article bodies + metadata
│   ├── articleMeta.ts   # Lightweight articlePath()/category labels (no bodies)
│   ├── guide.ts         # Guide FAQ copy
│   ├── masTiers.ts      # Tier guide derived from bankRegistry
│   └── optimizeTables.json  # GENERATED breakpoint cache
├── logic/           # Shared utilities (no bank-specific files)
│   ├── common.ts        # calculate_ir() — shared tiered interest calculator
│   ├── history.ts       # deriveRateNodes(), resolveHistoryForChart()
│   ├── bankFormatter.tsx # Renders AccountInfo.description markdown-lite
│   └── optimize*.ts     # Optimizer, priorities, probe, formatting
├── pages/           # Route-level page components
│   ├── CurrentRatesTab.tsx   # Homepage: sortable bank table + InterestGraph + FaqAccordion
│   ├── HistoryTab.tsx        # Per-bank rate history accordions + charts
│   ├── BankDetailPage.tsx    # Single account detail view
│   ├── FaqPage.tsx           # Full FAQ page with FAQPage JSON-LD structured data
│   └── WalkthroughPage.tsx   # Narrated product tours + written guides
├── Components/      # Reusable React components + tests
│   ├── FaqAccordion.tsx          # Compact accordion (5 quick Qs + "See all FAQs" link)
│   ├── InterestVsSavingsChart.tsx  # Reusable savings-vs-interest LineChart
│   ├── InterestGraph.tsx           # Current rates comparison chart (homepage)
│   ├── HistoryView.tsx             # Per-bank rate history accordions + charts
│   ├── Interests.tsx               # Current rates table with sorting
│   ├── Inputs.tsx                  # User profile form fields
│   ├── InputValues.ts              # Input field definitions (numerical + boolean)
│   ├── Header.tsx, Footer.tsx      # Layout
│   ├── Alert.tsx, LocalLink.tsx    # Shared utilities
│   └── types.ts                    # InputArg, Field types
├── walkthrough/     # Walkthrough demo framework
│   ├── flows.ts         # Encoded actions, captions, narration + page docs (source of truth)
│   ├── devices.ts       # Desktop/mobile recording viewports + asset slugs
│   ├── WalkthroughVideo.tsx      # Remotion composition (data-driven)
│   ├── WalkthroughPlayerCard.tsx # Remotion <Player>, chapters and transcript UI
│   ├── timeline.ts      # Frame maths + localised timeline lookup
│   ├── timelines/       # GENERATED timelines (one YAML per flow)
│   ├── fingerprints.json # GENERATED DOM/CSS hashes for walkthrough:check
│   └── docs.ts          # Markdown generators for docs + README block
├── hooks/           # Custom React hooks (useMobile, useHistoryState, …)
├── seo/             # Per-route metadata + JSON-LD
│   ├── site.ts          # Titles, descriptions, schema builders, absolute URLs
│   ├── accounts.ts      # Registry-derived ItemList + latest rate date
│   ├── routes.ts        # One SeoConfig builder per canonical route
│   ├── route-manifest.ts # Build-only: walks registry + content -> prerenderRoutes()
│   ├── prerender.ts     # Static <head> renderer + generated Netlify `_redirects`
│   └── useSeo.ts        # Adopts/injects head tags; one canonical per route
└── consts/
    ├── colors.ts       # Theme, lineColors[], primaryColor, bgColor, textColor
    └── keys.ts         # STORE_KEY for localStorage

public/walkthrough/<flow>/   # GENERATED screenshots + TTS audio (committed)
docs/WALKTHROUGH.md          # GENERATED walkthrough documentation
scripts/walkthrough/         # Playwright capture + TTS helpers
scripts/prerender-seo.mjs    # Post-build: one HTML file per route + _redirects
imgs/                        # GENERATED README screenshots + manifest (committed)
scripts/readme-screenshots.mjs # Playwright capture + CI verification
scripts/release/next-version.mjs # Conventional Commits -> next semver tag + release notes
docs/RELEASING.md            # Release workflow, bump rules and troubleshooting
```

## Core Architecture

### Import Aliases

`@/` maps to `src/` (configured in both `tsconfig.json` `paths` and
`vite.config.mjs` `resolve.alias`). Use `@/...` for cross-directory imports and
keep `./...` for files in the same directory. Do not reintroduce `../` chains
for imports within `src/`. Import a symbol from the module that defines it,
not from a file that re-exports it (e.g. `formatMoney` comes from
`@/logic/format`, not `@/logic/optimizeFormat`); `src/logic/conventions.test.ts`
enforces this.

### Interest Calculation Flow

```
User inputs → Profile → interestFn(Profile) → ResultInterest
                                              ├── .toYearly() → $ amount
                                              ├── .toYearlyPercent() → EIR %
                                              ├── .toMonthly() / .toDaily()
                                              └── .addInterest(n) → mutates (used by Citibank)
```

### How Banks Are Registered

**Single source of truth**: `src/banks/` → the `bankRegistry` singleton exported by `src/banks/index.ts`.

Entity model:
```
FinancialInstitution (id, name, website, logo, accounts)
├── Bank               (requires MasRegistration)
└── NonBankProvider    (no MAS licence, e.g. Chocolate Finance)

Account (slug, routeSegment, name, url, description, logo?, history)
RateSnapshot (effectiveDate, interestFn, changeSummary, sourceUrl)
```

Consumers never rebuild bank data; they look it up through the registry:
```typescript
bankRegistry.accounts                 // display order
bankRegistry.getAccount(slug)         // Account | undefined
bankRegistry.requireAccount(slug)     // Account (throws on unknown slug)
bankRegistry.getInstitutionForAccount(slug) // Bank | NonBankProvider | undefined
bankRegistry.getInstitutionByRouteSegment(bank) // /bank/<bank>
bankRegistry.getAccountByPath(bank, account)     // /bank/<bank>/<account>
bankRegistry.getInstitutionPath(institution)     // canonical bank path
bankRegistry.getAccountPath(slug)                // canonical account path
bankRegistry.accountSlugs                        // internal/legacy account ids
```
`src/banks/index.ts` constructs the registry in display order. Each `Bank` owns its
`accounts`. Public URLs are `/bank/<bankSegment>/<accountSegment>`; the account
`slug` remains the internal/legacy id used for storage and redirects.

The app auto-derives "current" rates from `account.history` via
`deriveCurrentFromHistory()` (in `src/banks/core/current_rate.ts`) — no manual
current-rate exports needed.

### Bank and Account Routes

- `/bank/<bankSegment>` renders the bank overview (logo, MAS status, website,
  description and tracked accounts).
- `/bank/<bankSegment>/<accountSegment>` renders the account detail.
- `/bank/<legacyAccountSlug>` redirects to the canonical account path. Unknown
  legacy segments are fuzzy-matched bank-first, then account-first inside that
  bank.

Always build URLs from `bankRegistry.getInstitutionPath()` /
`bankRegistry.getAccountPath()`. Never build `/bank/${account.slug}`.

### RateSnapshot Structure

```typescript
class RateSnapshot {
  effectiveDate: string;  // "YYYY-MM-DD" ISO date
  interestFn: InterestFn;
  changeSummary: string;  // Human-readable diff from previous snapshot
  sourceUrl?: string;
}
```

**History arrays MUST be sorted chronologically** (oldest first). `deriveCurrentFromHistory()` walks backwards to find the latest entry with `effectiveDate ≤ today`. Future-dated entries are skipped automatically.

Factors (`account.factors`) and `account.isAgeDependent` are auto-derived from the
current interest function; do not hand-maintain them.

## Pattern Catalog

### Pattern A: Adding a New Bank

1. Create `src/banks/<bank>/info/index.ts` — class extending `BankInfo` (id, name,
   website, imported logo, MAS registration). Drop the logo in the same `info/` dir.
2. Create `src/banks/<bank>/account/<product>/` with:
   - `info.ts` — class extending `AccountInfo` (slug, routeSegment, name, url, logo?, description). Set `logo` only when the product is branded differently from its institution (e.g. POSB Savings under DBS); otherwise it inherits the institution logo.
   - `interest.ts` — dated interest functions
   - `history.ts` — class whose `snapshots` array holds `new RateSnapshot({...})`
   - `index.ts` — class extending `Account` that wires `info` + `history`
   - `interest.test.ts` — table-driven tests (see "Testing Patterns" below)
3. Create `src/banks/<bank>/index.ts` — class extending `Bank` that wires the
   `info` instance and `accounts` array.
4. Register the new bank instance in `src/banks/index.ts` (display order matters:
   rate-card order and optimizer tie-breaks follow it).
5. Run `npm run generate-seo` (sitemap + llms.txt), `npm run og:images` (the
   new account needs its sharing card), and `npx vitest run`.

### Pattern B: Adding a Rate Change to an Existing Account

1. Add a new interest function in that account's `interest.ts` (name it with the
   `_MM_YYYY` suffix convention) and export it so `history.ts` can import it.
2. Append a `new RateSnapshot({...})` to the account's history class:
   - `effectiveDate`: the date the rate takes effect
   - `interestFn`: the new function
   - `changeSummary`: what changed (e.g., "Reduced to 1.88% p.a. (from 2.28%).")
   - `sourceUrl`: official notice/changelog when available
3. Add test cases for the new function in the account's `interest.test.ts`.
4. Run `npx vitest run` and `npm run generate-optimize-tables` (if thresholds changed).
5. Run `npm run og:images`. The cards embed the current EIR and rate date, and
   CI's `og:check` re-renders them and compares a content hash — a new
   `RateSnapshot` that changes the card without this step fails the PR.

### Pattern C: Interest Function Variants

**Simple tiered (most common)** — use `calculate_ir()`:
```typescript
// GXS: cumulative tiered with cutoffs
calculate_ir(Savings, {
  cutoffs: [
    { Cutoff: 85_000, InterestRatePercent: 1.38 },
    { Cutoff: 10_000, InterestRatePercent: 1.08 },
  ],
  baseRatePercent: 0,
})
```

**Factory pattern (Maribank, Choco Finance)** — single-tier with HOF:
```typescript
const maribankInterest = (rate: number) => (profile: Profile): ResultInterest =>
  calculate_ir(profile.Savings, {
    cutoffs: [{ Cutoff: 100_000, InterestRatePercent: rate }],
    baseRatePercent: 0,
  });
```

**Flat-tiered / non-additive (Maybank iSAVvy)** — use `baseRatePercent`:
```typescript
// Entire balance earns the rate of its tier (NOT additive)
if (s < 5_000) rate = 0.1875;
else if (s < 50_000) rate = 0.30;
else rate = 0.38;
return calculate_ir(s, { cutoffs: [], baseRatePercent: rate });
```

**Category-based bonus (UOB, OCBC, DBS, Trust)** — build up interest rate by checking profile fields, then pass to `calculate_ir()`.

**Multi-product banks (Maybank, Trust, BOC)** — the bank directory owns one `account/<product>/` per product, each with its own history class. Slugs stay globally unique.

### Pattern D: Component Conventions

**Charts**: Use `InterestVsSavingsChart` (accepts `ChartLine[]`, optional `children` for `ChartsReferenceLine`).

**Line colors**: Always use `lineColors[idx % lineColors.length]`.

**Dark theme styling**: Use `textColor`, `bgColor`, `primaryColor` from `src/consts/colors.ts`. Import `theme` from colors for shadows/elevation.

**Small screen handling**: Use `useMobile()` (`isMobile` ≤900px, `isCompact` ≤600px). Charts are **not** desktop-only: on phones the comparison graph goes edge-to-edge, the legend wraps under the plot, and touch drag shows the axis tooltip. Never reintroduce a fixed horizontal padding around the graph or a vertical legend on compact screens.

**Row hover effects**: Use `alpha(primaryColor, 0.1)` for hover backgrounds, NOT opacity (opacity fades child text).

**MUI v9**: Uses the new slot-based API for some components (e.g., `slotProps` for chart legends).

### Pattern E: Deriving Current Rates

```typescript
// From any bank's history, derive the current rate function:
const { interestFn, lastUpdated } = deriveCurrentFromHistory(bankHistory);
const result = interestFn(profile);
```

- `deriveCurrentFromHistory` returns `{ interestFn, lastUpdated }`
- When history is empty → zero-interest fallback, `lastUpdated = "Coming soon"`
- When all entries are future-dated → zero-interest, `lastUpdated = "Effective {date}"`
- Otherwise → latest non-future entry

### Pattern F: Adding or Editing FAQ Content

All FAQ content lives in `src/data/faq.ts` — this is the single source of truth for both
the compact accordion on the main page and the full FAQ page.

```typescript
// src/data/faq.ts
export interface FaqEntry {
  question: string;
  answer: string;
  walkthroughs?: string[]; // e.g. ["eir"], ["history"], ["optimize"]
}

const FULL: FaqEntry[] = [
  { question: "How is the best HYSA rate calculated?", answer: "..." },
  // ...all 19 Q&A entries
];

// Indices into FULL for the accordion subset (first 5 by default)
export const ACCORDION_INDICES: number[] = [0, 1, 2, 3, 4];

// Derived exports — do NOT edit these directly
export const ACCORDION_FAQ: FaqEntry[] = ACCORDION_INDICES.map((i) => FULL[i]);
export const FULL_FAQ: FaqEntry[] = FULL;
```

**To add a new FAQ**: append to `FULL[]`. If it maps to a demo, add `walkthroughs: ["eir"]`, `["history"]` and/or `["optimize"]`; the FAQ page renders these as walkthrough links.

**To change accordion questions**: edit `ACCORDION_INDICES` only. Keep it at 4–6 entries.

**To edit answer text**: edit the entry in `FULL[]` — it updates both places automatically.

### Pattern G: Routing & Navigation

`src/seo/staticRoutes.ts` is the single source of truth for static routes
(`id`, `path`, `layout`, `sitemapPriority`, `pageSource`). The App router, the
SEO builders, the prerenderer, the sitemap generator and `docs:check` all read
it, so there is no second list to forget. TypeScript turns a missed step into a
compile error:

1. Create the page component in `src/pages/`.
2. Add an entry to `STATIC_ROUTES` in `src/seo/staticRoutes.ts`. `layout` is
   `tabbed` (inside `TabbedContent`) or `plain`; `sitemapPriority: null` keeps
   the route out of the sitemap; `pageSource` is the chunk
   `scripts/prerender-seo.mjs` preloads (`null` for heavy lazy pages such as
   `/walkthrough`).
3. Add its builder to `STATIC_ROUTE_SEO` in `src/seo/staticSeo.ts` and call the
   matching `useSeo(...)` in the page. The record is keyed by `StaticRouteId`,
   so `npx tsc --noEmit` fails until every route has one (and
   `staticSeoConfigs()` throws if a builder's path disagrees with the route).
4. Add the page element to the `staticPages` record in `src/App.tsx`. It is a
   `Record<StaticRouteId, ReactNode>`, so a missing page is also a `tsc` error.
5. Run `npm run generate-seo`. `scripts/generate-sitemap.mjs` and
   `scripts/check-docs.mjs` import `STATIC_ROUTES`; `public/sitemap.xml` is
   generated, never hand-edited.

Tabs are a separate concern: `TAB_LABELS`/`TAB_PATHS` in
`src/Components/TabbedContent.tsx` own the switcher, and only `tabbed` routes
appear there.

**FaqPage specifics**: Uses `FAQPage` JSON-LD structured data built by `buildFaqStructuredData()` and applied through `useSeo()` (one `<script type="application/ld+json">` in `<head>`, replaced per route). Questions and answers are visible by default (not collapsed) to qualify for Google's FAQ rich results. The page includes back-links to the calculator at both top and bottom.

### Pattern H: Component Composition on CurrentRatesTab

### Pattern I: Adding a Walkthrough Flow

Walkthrough content is data, not JSX. `src/walkthrough/flows.ts` is the single
source of truth for:

- the Playwright actions replayed by the capture script,
- the subtitle and TTS narration,
- the on-page written guide (learn/tips/steps),
- `docs/WALKTHROUGH.md` and the README excerpt.

To add a flow:

1. Append a `WalkthroughFlow` to `WALKTHROUGH_FLOWS` with a unique `id`, a
   `route`, a deterministic `demoProfile`, and `steps`. Add `mobileSteps`
   only when the phone workflow genuinely differs; otherwise the shared steps
   are replayed at both viewports.
2. Add `data-walkthrough="..."` attributes to any UI the flow clicks or
   highlights. Prefer these over text/class selectors. Add `expectText` to a
   highlighted step when the selector must match a specific control; capture
   fails if the matched element does not contain that text. Use
   `cursorSelector` when the spotlight should cover a larger area but the
   cursor should point at a specific control inside it, or `position` on a
   `hover` action to aim at a chart point.
3. Run `npx playwright install chromium` once, then
   `npm run walkthrough:capture -- --only=<id>` (Playwright + local TTS).
   Capture pins the Playwright-managed Chromium, not a system Chrome, so
   fingerprints do not depend on the maintainer's browser version. It captures
   both the 1440×900 desktop and 390×844 touch viewports by default; use
   `--device=desktop` or `--device=mobile` for one. Commit
   `public/walkthrough/<id>/`, `public/walkthrough/<id>-mobile/`,
   `src/walkthrough/timelines/<id>.yaml`, `<id>-mobile.yaml` and the refreshed
   `src/walkthrough/fingerprints.json`.
4. Run `npm run walkthrough:docs` to regenerate `docs/WALKTHROUGH.md` and the
   README block.
5. Run `npm run docs:check`, `npm run walkthrough:check` and
   `npx vitest run`.

Mobile capture doubles as the e2e test for the phone workflow: every action is
replayed against the mobile layout, so a missing mobile control fails the run.

The page derives its player length, chapter list and transcript entirely from
the generated timeline, so no player code changes are needed per flow. Audio
uses Microsoft Edge neural TTS by default (`en-SG-LunaNeural`, no API key),
with macOS `say`, Linux `espeak-ng` and a silent track as fallbacks. Set
`WALKTHROUGH_TTS_PROVIDER=system` to skip the network provider.

## Testing Patterns

### Test Framework
- **Runner**: `vitest` (NOT Jest, despite the jest-dom imports)
- **Environment**: `jsdom`
- **Assertions**: `@testing-library/jest-dom` + `vitest`'s built-in `expect`

### Account Logic Tests (table-driven)

All account tests live beside their account (`src/banks/<bank>/account/<product>/interest.test.ts`) and follow this exact pattern:
```typescript
interface testCase {
  caseName: string;
  savings: number;
  expectedResult: number;  // Yearly interest in dollars
}

describe("BankName Interest rates (Month Year)", () => {
  const testCases: Array<testCase> = [
    { caseName: "No $$ is empty", savings: 0, expectedResult: 0 },
    { caseName: "Max tier", savings: 100000, expectedResult: 1548 },
    // ...more cases
  ];
  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = interestFn(NewProfile({ Savings: tc.savings }));
      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});
```

Key rules:
- Use `NewProfile({ Savings: n })` to create test profiles with only relevant fields set
- Compare entire `ResultInterest` objects with `toEqual()`, not individual properties
- Test edge cases: 0 savings, max tier, tier boundaries, below minimum thresholds

### Component Tests

- Use `@testing-library/react`'s `render()`
- Prefer specific assertions over snapshot tests
- `App.test.tsx` uses `toMatchSnapshot()` — this is the **only** snapshot test. Snapshot updates require running `vitest --update`.
- `src/logic/conventions.test.ts` is a fast tripwire for CI-only rules: no raw
  `dataLayer.push` outside `src/logic/analytics.ts`, no `.reload()` outside
  `src/logic/pageReload.ts`, no `vi.stubGlobal("location", …)`, and no manual
  `page_view` events.

### Running Tests

```bash
npm test              # Watch mode locally, single run in CI (`CI` is set)
npm run test:ci       # Run all tests once (what CI runs)
npm run test:dev      # Watch mode
npx vitest --update   # Update snapshots
```

The suite runs in vitest's `vmThreads` pool (configured in `vite.config.mjs`),
which reuses the jsdom environment per worker and roughly halves the runtime.
That pool makes `window.location` and `location.reload` unforgeable, so
`vi.stubGlobal("location", …)` throws there: code that reloads the page goes
through `reloadPage()` from `src/logic/pageReload.ts` and tests mock that
module instead of stubbing the global.

## Gotchas & Pitfalls

1. **`ResultInterest` is mutable** — `addInterest()` mutates the instance. Citibank uses this. Don't reuse ResultInterest instances across computations.

2. **`calculate_ir` is non-cumulative** — cutoffs consume savings sequentially. `baseRatePercent` applies to remaining balance after all cutoffs. Setting `cutoffs: []` with a `baseRatePercent` gives a flat rate on the entire balance.

3. **History array order matters** — always oldest-first. The system derives "current" by walking backwards through the sorted array.

4. **Future-dated entries** — allowed but automatically skipped by `deriveCurrentFromHistory()`. Use this for pre-announced rate changes.

5. **iSAVvy rates are NOT additive** — unlike most banks, Maybank iSAVvy/iSAVvy Plus use flat-tiered rates (entire balance earns one rate based on tier). Pass the rate as `baseRatePercent` with empty `cutoffs`.

6. **TypeScript is strict** — `tsconfig.json` enables `strict: true`. Handle nullable and optional values explicitly.

7. **No ESLint** — code style is enforced by convention only. Follow existing patterns.

8. **Maribank rate in its description** — `MariSavingsAccount` derives the current base rate from its own history in its constructor, so the description auto-updates when you add a rate change. The dummy profile is `{ Savings: 10000 }`.

9. **MUI v9 slot props** — chart legends use `slotProps.legend` (not the old `legend` prop).

10. **Profile persistence** — user inputs are stored in `localStorage` under `STORE_KEY` (`"current_profile"`).

11. **FAQ structured data must be visible** — Google requires FAQPage Q&A to be visible on page load (not hidden in accordions) to earn the rich result. The `/faq` page renders all answers expanded. Only add `FAQPage` schema where the Q&A is on the page; the calculator does not include it.

12. **Header snapshots break on nav changes** — adding or removing a button/route link in `Header.tsx` changes the header snapshot. Run `npx vitest --update` afterwards.

13. **Walkthrough docs and media are enforced** — CI runs `npm run docs:check`, which fails when `docs/WALKTHROUGH.md`, the README block, a timeline or a captured asset no longer matches `src/walkthrough/flows.ts`. CI also runs `npm run walkthrough:check`, which replays every step and fails when the rendered DOM/CSS fingerprint no longer matches `src/walkthrough/fingerprints.json` (a UI change that makes the video stale). Regenerate with `npm run walkthrough:capture` / `npm run walkthrough:docs` rather than editing generated files. Changing `WALKTHROUGH_CAPTURE_DATE`, the demo profile, a caption, narration or a step requires a re-capture for both devices.

14. **Walkthrough screenshots are viewport-sized** — every flow is captured at 1440×900 (desktop) and 390×844 with touch (mobile), using a seeded demo profile, a frozen clock, a pinned Arial/Liberation Sans font and third-party requests blocked. The capture also dismisses the PWA install banner so it stays out of the video. The timeline stores per-step audio durations, so stale audio changes the video timing. The player toggle and deep links use `?flow=<id>&device=<desktop|mobile>`.

15. **Remotion is lazy-loaded** — `/walkthrough` is a separate route and the Remotion player chunk loads only on that page. Keep Remotion imports inside `src/walkthrough/` (and the page) so the calculator bundle stays unaffected.

16. **SEO tags are owned by `useSeo`** — do not add `<title>`, description, canonical or JSON-LD tags directly in a page. Call `useSeo(...)` once per page (before any conditional return) with a config from `src/seo/routes.ts` (e.g. `useSeo(homeSeo(schemaAccounts()))`, `useSeo(accountSeo(account, path))`); `src/seo/route-manifest.ts` feeds the same builders at build time, so the two can never disagree. Titles/descriptions live in `src/seo/site.ts`. `index.html` only carries the homepage defaults inside `<!-- seo:head:start -->` / `<!-- seo:head:end -->`; `scripts/prerender-seo.mjs` swaps that block for each route at build time.

17. **SEO files are generated** — run `npm run generate-seo` after changing the bank registry. It regenerates `public/sitemap.xml` and `public/llms.txt` (the Markdown index for answer engines). The sitemap's static-route section comes from `src/seo/staticRoutes.ts` (shared with `docs:check` and the prerenderer), so never hand-edit `public/sitemap.xml` or keep a second route list in a script. `npm run build` also runs `scripts/prerender-seo.mjs`, which writes one HTML file per canonical route into `build/` and replaces `build/_redirects` with per-route rewrites (the committed `public/_redirects` is only a catch-all fallback for builds that skip the prerender step — never add routes there). `public/robots.txt` explicitly allows AI crawlers and must keep the sitemap URL.

18. **Legacy bank URLs redirect** — `/bank/uob-one-account` redirects to
    `/bank/uob/one-account`. Do not add new `/bank/<account-slug>` links; use
    `bankRegistry.getAccountPath()` and the bank overview at `/bank/uob`.

19. **Analytics is GTM-managed; profile values are stripped before GTM; URL
    writes use `replaceUrl`** — `index.html` loads container `GTM-NWMPBXKM`; its
    GA4 tag and enhanced measurement (history events) track page views,
    including SPA route changes, so do not add manual page-view events.
    `index.html` first captures the native `history.replaceState` before GTM
    wraps it, then (still before GTM) extracts any `Profile` field params from a
    shared link into `window.__hysaSharedProfile` and rewrites the URL without
    them using that native reference. `App` hydrates from the marker (falling
    back to `location.search` only when the marker is absent in tests/dev) and
    skips the initial URL write, so the first `page_location` is clean while the
    inputs still show the sender's numbers. Subsequent edits and
    `useProfileUrlSync` use `replaceUrl()` from `src/logic/browserHistory.ts` —
    that module remains the only app write path for profile updates. Send
    intent events through `track()` in `src/logic/analytics.ts`, never through
    raw `dataLayer.push`: it is a no-op without `window.dataLayer`, and it
    refuses Profile field names, current Profile values, and boolean condition
    values (throws in dev, drops the event in prod). Current events:
    `calculator_engaged`, `guide_cta_click`, `account_opened` (account-specific
    outbound product link), `optimize_viewed`, `share_clicked`, `sort_changed`
    and `outbound_bank_click`. Keep the `PROFILE_FIELDS` list in the
    `index.html` cleanup script in sync with `src/types/profile.ts`;
    `src/logic/sharedProfile.test.tsx` fails if they drift.

20. **README screenshots are enforced** — `imgs/*.png` plus
    `imgs/readme-screenshots.json` are generated by
    `npm run readme:screenshots`; CI runs `npm run readme:screenshots:check`.
    The check re-renders the pages with a fixed clock/profile and fails when
    the rendered content/styles or a committed image no longer matches the
    manifest. Re-run the capture after UI changes instead of hand-editing the
    images. Footer/layout changes also alter the App/Header snapshots, so run
    `npx vitest --update` first and then `npm run readme:screenshots`, and
    commit both the snapshots and the images.

21. **Releases are tag-driven** — `release.yml` runs after Node CI passes on
    `main`, derives the next `vX.Y.Z` tag from Conventional Commits via
    `scripts/release/next-version.mjs`, and creates the GitHub release (tag and
    release are created together, so no orphan tags). Do not bump versions by
    hand or push release commits; `package.json` only seeds the first release.
    `feat` → minor, `fix`/`perf`/`refactor`/`revert` → patch,
    `docs`/`test`/`chore`/`ci`/`build`/`style` → no release, unknown types →
    patch, and `!`/`BREAKING CHANGE:` → major. See
    `docs/RELEASING.md`. The planner has tests in
    `scripts/release/next-version.test.mjs` that run under `npm test`.

22. **OG cards are content-hashed** — `public/og/*.png` and
    `public/og/manifest.json` are generated by `npm run og:images`; CI's
    `og:check` re-renders every card and compares a hash of the card HTML plus
    the committed PNG. Any new `RateSnapshot`, new account/bank, or
    template/copy change needs `npm run og:images` in the same commit. A local
    `npx vitest run` does not catch a stale card.

23. **Static routes are single-sourced** — add a page to
    `src/seo/staticRoutes.ts`, not to App/sitemap/check-docs lists. `tsc`
    requires a `staticSeo.ts` builder and an App page element for every id, and
    `scripts/generate-sitemap.mjs` + `scripts/check-docs.mjs` read the same
    array.

## Adding New Test Cases for an Account

When adding a rate change (new `RateSnapshot`), add a test `describe` block to the account's `interest.test.ts` with:
- Zero savings → zero interest
- At least one mid-tier value
- Max effective savings (the highest cutoff or applicable cap)
- Below minimum threshold (if the bank has one, e.g., GXS requires $200)
- Tier boundary values for any new/changed cutoffs

## Build & Deploy

```bash
npm start        # Dev server (Vite)
npm run build    # Production build (vite build + prerender-seo) → build/
npm run prerender # Re-run only the prerender step (after a build)
npm run serve    # Preview production build
```

Deployment is handled externally. The build output goes to `build/` (CRA-compatible path).
`build/` contains one HTML file per canonical route (`history.html`,
`bank/ocbc/360-account.html`, …) and a generated `_redirects` that maps each clean URL
to its file. If canonical links look wrong on a deploy, check that the host runs
`npm run build` (not `vite build`) and that Netlify picked up `build/_redirects`.
