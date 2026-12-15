<p align="center">
  <img src="public/hysa_logo.webp" alt="SG HYSA Calculator logo" width="200">
</p>

# [SG] High Yield Savings Account Calculator

> Compare Singapore high-yield savings accounts side by side. Enter your profile and see which bank gives you the best returns.

**Live site:** [hysa.jh123x.com](https://hysa.jh123x.com/)  
**Blog posts:**
- [Making the HYSA Calculator explain itself](https://jh123x.com/blog/2026/making-the-hysa-calculator-explain-itself/) — how the narrated walkthrough tours are generated and kept in sync with the app.
- [Making the HYSA Calculator suggest the next step](https://jh123x.com/blog/2026/making-the-hysa-calculator-suggest-the-next-step/) — how the Optimize page finds the next worthwhile move for your profile.
- [A look at high yield saving accounts in Singapore](https://jh123x.com/blog/2024/high-yield-saving-accounts/) — the original write-up of the account conditions and rates the calculator compares.

![Home Page](./imgs/HYSA%20Page.png "Home Page")

## Features

**Current Rates cards** — sortable comparison of every supported account with yearly interest, effective interest rate (EIR), qualifying-factor chips, remarks, and last-updated date. Each card links to the account detail page, with the official bank website one click away.

**Optimize** (`/optimize`) — turns your profile into a one-step plan: it shows the salary credit, card spend, GIRO, balance or insurance change that would raise your effective rate, together with the yearly interest gained and any extra cost.

**Interest vs Savings chart** — interactive line chart plotting projected yearly interest from $0 to $200,000 across all accounts, with a reference line at your current savings amount.

![Interest vs Savings Chart](./imgs/Graph%20Comparison.png "Interest vs Savings Chart")

**Rate Change History** (`/history`) — compare multiple banks over time with a toggle between yearly interest ($) and EIR (%). Select banks via filter chips to plot rate changes forward-filled across the full timeline, with per-bank detail sections showing each rate snapshot and change summary.

**Compare Two Accounts** (`/compare`) — pick any two accounts to plot both rate histories on one chart, compare their bank information side by side, and see a transparent 0–100 score with a recommendation for your profile.

**High Yield Savings Account Singapore guide** (`/high-yield-savings-account-singapore`) — the editorial companion to the calculator: how HYSAs work, a live S$50,000 comparison table for every tracked account, which account fits which profile, the conditions that move your EIR, and answers to the most common questions. Written for the head search term and linked from the calculator, FAQ and history pages.

**Articles & rate updates** (`/articles`) — an on-site content hub for evergreen explainers (HYSA vs fixed deposit, no-salary-credit accounts) and dated rate-watch posts. Articles use shared document-page styling, `BlogPosting`/`FAQPage` schema, visible dates and a generated sitemap entry; the rate-watch table is built from the same registry as the calculator.

**Lookup** (`/lookup`) — one search box across accounts, banks, articles, FAQ answers and key pages. Results are grouped by type, ranked by match, and link straight to the relevant account, article or FAQ anchor.

**Account Detail Pages** (`/bank/<bank>/<account>`) — per-account summary card with current EIR, rate snapshot count, qualifying factors, and remarks, plus an EIR-over-time line chart with step-after interpolation and a full rate change log table sorted newest-first.

![Account Detail Page](./imgs/Bank%20Details.png "Account Detail Page")

**Personalised Profile Inputs** — Savings, Salary, Age, Spending, Investment, Insurance, GIRO transactions, Account Increment, Loan Installment, and NTUC membership. Interest is calculated per-bank based on the criteria you meet. Profile persists via `localStorage`.

**Installable mobile app (PWA)** — add the calculator to your home screen for one-tap access. Installed phones get a persistent bottom tab bar, an offline indicator (the app shell and latest rates are served from cache), a one-tap reload when a new version downloads, and the native share sheet. Home-screen shortcuts jump straight to Rates, History, Optimize or FAQ.

<!-- walkthrough:start -->
### Walkthrough demos

Singlish-narrated, captioned product tours for the main flows are available at
[hysa.jh123x.com/walkthrough](https://hysa.jh123x.com/walkthrough). They are generated from
the encoded flows in `src/walkthrough/flows.ts` using Playwright, local TTS
and a Remotion player.

| Flow | Route | Desktop | Mobile |
| --- | --- | --- | --- |
| [EIR & yearly interest](https://hysa.jh123x.com/walkthrough?flow=eir) | `/` | 10 chapters · 1:39 | 10 chapters · 1:39 |
| [Historical rates](https://hysa.jh123x.com/walkthrough?flow=history) | `/history` | 9 chapters · 1:16 | 9 chapters · 1:16 |
| [Optimize](https://hysa.jh123x.com/walkthrough?flow=optimize) | `/optimize` | 12 chapters · 1:37 | 12 chapters · 1:37 |
| [Articles & tiers](https://hysa.jh123x.com/walkthrough?flow=discover) | `/articles` | 8 chapters · 1:11 | 8 chapters · 1:11 |

See [`docs/WALKTHROUGH.md`](docs/WALKTHROUGH.md) for the full chapter list and the
capture/regeneration workflow. Run `npm run docs:check` after changing a
flow — CI fails when the generated docs or media timelines are stale.
<!-- walkthrough:end -->

---

## Developer Guide

### Prerequisites

- [Bun](https://bun.sh/) (recommended) or Node.js 18+
- Git

### Setup & Run

```bash
# Clone the repo
git clone git@github.com:Jh123x/SG-HYSA-Calculator.git
cd SG-HYSA-Calculator

# Install dependencies
bun install

# Start development server
bun start
# → Opens at http://localhost:5173

# Run tests
bun test          # single run
bun test:dev      # watch mode
```

### Build for Production

```bash
bun run build     # vite build + prerender → build/
bun run serve     # preview production build locally
```

The build prerenders one HTML file per canonical route
(`src/seo/routes.ts` + `src/seo/route-manifest.ts`), so each URL ships its own
canonical link, title and JSON-LD before JavaScript runs, and regenerates the
Netlify `_redirects` rules that serve them at clean URLs.

### Walkthrough demos

The `/walkthrough` page uses encoded flows, Playwright captures and Remotion.
After changing `src/walkthrough/flows.ts`:

```bash
npm run walkthrough:capture   # screenshots + TTS + timelines
npm run walkthrough:docs      # regenerate docs/WALKTHROUGH.md + README block
npm run generate-seo          # regenerate sitemap.xml + llms.txt
npm run docs:check            # what CI runs
```

See [`docs/WALKTHROUGH.md`](docs/WALKTHROUGH.md) for the full guide.

### README screenshots

The three screenshots in `imgs/` are generated from the running app with a
seeded demo profile and a frozen clock:

```bash
npm run readme:screenshots
```

Commit the regenerated `imgs/*.png` files together with
`imgs/readme-screenshots.json`. CI runs `npm run readme:screenshots:check` and
fails when the rendered page content/styles or a committed image no longer
matches the manifest. If Playwright's bundled Chromium is not installed, the
script falls back to a local Google Chrome; run
`npx playwright install chromium` to install the CI browser locally.

### Releasing

Merging to `main` is enough to release. Once Node CI passes for the new commit,
the `Release` workflow derives the next `vMAJOR.MINOR.PATCH` tag from the
Conventional Commits since the last tag (`feat` → minor, `fix`/`perf`/`refactor`
→ patch, `!`/`BREAKING CHANGE` → major, `docs`/`chore`/`ci`/`test` → no release)
and publishes a GitHub release with grouped notes. Preview the next release
locally with:

```bash
node scripts/release/next-version.mjs
```

Force a level with `--bump major|minor|patch`, or run the workflow manually
(Actions → Release → Run workflow) with an optional dry run. See
[`docs/RELEASING.md`](docs/RELEASING.md) for the bump rules and troubleshooting.

### Tech Stack

| Layer           | Technology               |
| --------------- | ------------------------ |
| Framework       | React 19                 |
| Build           | Vite 8                   |
| Language        | TypeScript               |
| UI              | MUI (Material UI) 9      |
| Charts          | MUI X Charts             |
| Routing         | React Router 7           |
| Testing         | Vitest + Testing Library |
| Walkthrough     | Remotion + Playwright    |
| Package Manager | Bun                      |

### Project Structure

```
src/
├── banks/            # Single source of truth for institutions + accounts
│   ├── core/         # Bank/Account/RateSnapshot/Registry entity classes
│   ├── index.ts      # Composition root (bankRegistry)
│   ├── ocbc/         # Bank info (MAS, logo) + accounts/360 (rates, history)
│   ├── boc/          # Bank info + account/supersaver, account/smartsaver
│   └── ...
├── Components/       # Reusable UI components
│   ├── BankToggleChips.tsx
│   ├── ComparisonChart.tsx
│   ├── InterestGraph.tsx
│   ├── Inputs.tsx
│   └── ...
├── consts/           # Keys, colours
├── data/             # FAQ, MAS tier guide copy, generated optimize tables
├── logic/            # Shared utilities (calculate_ir, history, optimizer)
├── pages/            # Route-level pages
│   ├── CurrentRatesTab.tsx
│   ├── HistoryTab.tsx
│   └── BankDetailPage.tsx
└── types/            # TypeScript interfaces
```

Public routes are `/bank/<bank>` for the bank overview and
`/bank/<bank>/<account>` for an account. Legacy `/bank/<account-slug>` URLs
redirect to the new account path. Build links with
`bankRegistry.getInstitutionPath()` / `getAccountPath()`.

Cross-directory imports use the `@/` alias for `src/` (same-directory imports
stay relative). Example: `import { bankRegistry } from "@/banks";`.

Each `src/banks/<bank>/account/<product>/` directory is self-contained:
`index.ts` declares the account class, `info.ts` holds its public metadata,
`interest.ts` holds the dated rate functions, and `history.ts` wires them into
`RateSnapshot` objects. Add a bank by creating its directory and registering the
new `Bank` instance in `src/banks/index.ts`.

---

## Supported Bank Accounts

| #   | Bank Account                      | Key Criteria                                                                             |
| --- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | **UOB One**                       | $500 card spend, $1,600 salary, 3 GIRO                                                   |
| 2   | **UOB Stash**                     | Maintain or increase monthly average balance; tiered 0.05%–3.00%                         |
| 3   | **OCBC 360**                      | $1,800 salary, $500 ADB increase, $500 spend, insurance, investment, $200k balance       |
| 4   | **OCBC Savings**                  | Flat 0.05% on the entire balance                                                         |
| 5   | **Maribank**                      | Flat rate, capped at $100k                                                               |
| 6   | **Standard Chartered Bonus$aver** | $2,000 card spend, salary credit, 3 bill payments, insurance, investment                 |
| 7   | **Trust Bank (Signature)**        | 5× $30 card spend, NTUC Link, salary deposit, $100k balance                              |
| 8   | **Trust Bank (Zen)**              | Flat 0.4% up to $1.2M                                                                    |
| 9   | **Trust Bank (Flex)**             | Flex Plan: top 3 bonus scoops, Trust+ minimum $100k                                      |
| 10  | **DBS Multiplier**                | Income + transactions across categories (credit card, home loan, insurance, investments) |
| 11  | **POSB Savings**                  | Flat 0.05% on the entire balance                                                         |
| 12  | **GXS**                           | Boost pocket (3-month) + savings pocket up to $85k                                       |
| 13  | **Chocolate Finance**             | 2% first $20k, 1.8% next $80k (not a bank — a fund)                                      |
| 14  | **Bank of China SuperSaver**      | PayNow-linked, salary credit                                                             |
| 15  | **Bank of China SmartSaver**      | Card spend, salary credit, 3 bill payments, insurance                                    |
| 16  | **Maybank Save Up**               | Flat tiered: 0.1875%–0.3125%                                                             |
| 17  | **Maybank iSAVvy**                | Flat tiered: 0.1875%–0.38%                                                               |
| 18  | **Maybank iSAVvy Plus**           | Flat tiered base + 1.52% p.a. bonus (ADB growth required)                                |
| 19  | **Citi Wealth First**             | Citigold+ only, bonus capped at $500k                                                    |
| 20  | **Citi Interest Booster**         | Base 1.5% first $50k + six bonus missions                                                |
| 21  | **HSBC Everyday Global**          | Rewards+ salary, spend, investment, insurance, mortgage; capped at $100k                 |
| 22  | **CIMB FastSaver**                | Tiered 0.50%–1.58% + salary/GIRO and card bonuses on the first $25k                      |
| 23  | **CIMB StarSaver**                | Tiered 0.50%–1.58% up to $1M; $1,000 daily balance; no salary or card conditions        |
| 24  | **RHB High Yield Savings Plus**   | No conditions; tiered 0.70%–1.00%; minimum age 16                                      |
| 25  | **HL Bank iSavings**              | No conditions; 1.00% first $20k, 0.68% next $180k, 1.08% next $2.8M                    |
| 26  | **Hong Leong Finance Premium SAVER** | No conditions; flat 1.20% below $200k, lower above                                 |
| 27  | **SingFinance GoSavers**          | No conditions; tiered 1.60% on the first $100k                                          |
| 28  | **Singapura Finance Vivid Savings** | No conditions; 1.68% on the next $190k, with a lower rate above $200k                 |

---

## Disclaimer

> Interest rates are subject to change without notice. Please do your own research before making any decisions — the numbers here serve as a guide. Ask your friends for referral codes to get additional bonuses.
