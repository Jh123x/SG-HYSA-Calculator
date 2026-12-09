<!-- AUTO-GENERATED FILE. Run `npm run walkthrough:docs` instead of editing. -->

# Walkthrough demos

The [`/walkthrough`](https://hysa.jh123x.com/walkthrough) page plays short, narrated
product tours of the calculator. Each tour is encoded as plain data in
`src/walkthrough/flows.ts`, replayed with Playwright against the real app,
narrated in Singlish with neural text-to-speech, and composed in the browser with
Remotion's [`<Player>`](https://www.remotion.dev/docs/player).

Everything on this page is generated from the flow definitions, so the
written docs, the on-page documentation, the screenshots and the CI check
cannot drift apart.

## Flows

| Flow | Route | Desktop | Mobile |
| --- | --- | --- | --- |
| [Compare EIR and yearly interest](#compare-eir-and-yearly-interest) | `/` | 10 chapters · 1:39 | 10 chapters · 1:39 |
| [Track historical rates](#track-historical-rates) | `/history` | 9 chapters · 1:16 | 9 chapters · 1:16 |
| [Optimize your accounts](#optimize-your-accounts) | `/optimize` | 12 chapters · 1:37 | 12 chapters · 1:37 |
| [Find articles and check bank tiers](#find-articles-and-check-bank-tiers) | `/articles` | 8 chapters · 1:11 | 8 chapters · 1:11 |

## Compare EIR and yearly interest

**Route:** [`/`](https://hysa.jh123x.com)

**Desktop:** 10 chapters · 1:39 · captured 2026-12-10
**Mobile:** 10 chapters · 1:39 · captured 2026-12-10

Start from your profile, rank every supported account by effective interest rate (EIR) or by the dollars you would earn this year, and read the comparison chart.

**What you'll learn**

- How your Savings, Age, Salary and Spending inputs change every result.
- The difference between EIR (% p.a.) and yearly interest ($).
- How to sort the comparison and read the best account for your profile.
- How the chart compares projected interest up to a $200,000 balance.

### Chapters — desktop

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Open the calculator. This one ah, all the numbers follow your profile one. |
| 2 | `0:09` | Key in Savings, Age, Salary and Spending — everything update straight away one. |
| 3 | `0:25` | Need more fields? Click More to show everything. |
| 4 | `0:32` | All fields visible now — fill in the ones that apply to you. |
| 5 | `0:40` | Sort by EIR — best rate sure go to the top one. |
| 6 | `0:50` | Top card = highest EIR for your profile. That one best already. |
| 7 | `1:00` | Yearly interest show the actual dollars you earn in one year. |
| 8 | `1:10` | See how the interest compare from $0 all the way to $200,000. |
| 9 | `1:20` | Hover or swipe the chart to check any balance. |
| 10 | `1:29` | Want better? Optimize will show you the next step one. |

### Chapters — mobile

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Open the calculator. This one ah, all the numbers follow your profile one. |
| 2 | `0:09` | Key in Savings, Age, Salary and Spending — everything update straight away one. |
| 3 | `0:25` | Need more fields? Click More to show everything. |
| 4 | `0:32` | All fields visible now — fill in the ones that apply to you. |
| 5 | `0:40` | Sort by EIR — best rate sure go to the top one. |
| 6 | `0:50` | Top card = highest EIR for your profile. That one best already. |
| 7 | `1:00` | Yearly interest show the actual dollars you earn in one year. |
| 8 | `1:10` | See how the interest compare from $0 all the way to $200,000. |
| 9 | `1:20` | Hover or swipe the chart to check any balance. |
| 10 | `1:29` | Want better? Optimize will show you the next step one. |

**Good to know**

- EIR already accounts for tiering and bonus conditions, so it is the fairest way to compare different account structures.
- Yearly interest is the dollar amount you would earn on your current balance over a year.
- Click any account card to open its full rate history and current conditions.

## Track historical rates

**Route:** [`/history`](https://hysa.jh123x.com/history)

**Desktop:** 9 chapters · 1:16 · captured 2026-12-10
**Mobile:** 9 chapters · 1:16 · captured 2026-12-10

Compare up to five accounts on one timeline, switch between EIR and yearly interest, then open a bank to read every rate snapshot and its change summary.

**What you'll learn**

- How to plot several banks on the same rate-history chart.
- How the EIR (%) and yearly interest ($) views differ.
- Where to find the date and description of every rate change.
- How to open a bank detail page for the full change log.

### Chapters — desktop

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Start on Current Rates — hover over the History tab. |
| 2 | `0:07` | Click History to compare accounts over time. |
| 3 | `0:11` | Can switch between EIR and yearly interest, whichever you prefer one. |
| 4 | `0:21` | Pick up to five accounts to compare together. |
| 5 | `0:30` | Timeline is forward-filled, so no gaps one. |
| 6 | `0:39` | Every change got its date and explanation inside the table. |
| 7 | `0:48` | Click a bank to see its full history. |
| 8 | `0:55` | Bank page chart EIR over time, step by step. |
| 9 | `1:04` | Below that, every snapshot listed newest first. |

### Chapters — mobile

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Start on Current Rates — hover over the History tab. |
| 2 | `0:07` | Click History to compare accounts over time. |
| 3 | `0:11` | Can switch between EIR and yearly interest, whichever you prefer one. |
| 4 | `0:21` | Pick up to five accounts to compare together. |
| 5 | `0:30` | Timeline is forward-filled, so no gaps one. |
| 6 | `0:39` | Every change got its date and explanation inside the table. |
| 7 | `0:48` | Click a bank to see its full history. |
| 8 | `0:55` | Bank page chart EIR over time, step by step. |
| 9 | `1:04` | Below that, every snapshot listed newest first. |

**Good to know**

- The chart forward-fills each account, so a flat line means the rate did not change during that period.
- Pick accounts you are actually considering — the chart is easiest to read with two or three lines.
- A rate cut is not always bad news for you: check the EIR at your balance, not just the headline rate.

## Optimize your accounts

**Route:** [`/optimize`](https://hysa.jh123x.com/optimize)

**Desktop:** 12 chapters · 1:37 · captured 2026-12-10
**Mobile:** 12 chapters · 1:37 · captured 2026-12-10

Start from your current best account, read the conditions and net cost of each candidate, explore a change, and set which levers the optimizer should prefer.

**What you'll learn**

- How Optimize finds candidate changes from your current best account.
- How to read a candidate's EIR gain, yearly gain, conditions and net cost.
- How Explore applies one change and recalculates from the new profile.
- How account priorities change which actions are suggested first.

### Chapters — desktop

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Optimize starts from your current best account one. |
| 2 | `0:05` | Each row is one change that can raise your rate one. |
| 3 | `0:14` | Conditions, cost and net yearly gain — all there, no need to guess. |
| 4 | `0:23` | See something good? Press Explore to try it out. |
| 5 | `0:31` | Explore apply the change and recalculate from there. |
| 6 | `0:40` | New profile become the starting point for the next step. |
| 7 | `0:49` | Back one step is just above your current conditions. |
| 8 | `0:58` | Back one step bring you back to the comparison. |
| 9 | `1:03` | Want to change what Optimize tries first? Press Priorities. |
| 10 | `1:10` | Priorities decide which levers the optimizer try first. |
| 11 | `1:19` | Your preferred order stored on your local device. |
| 12 | `1:27` | Rates and conditions can change — check with the bank first, okay? |

### Chapters — mobile

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Optimize starts from your current best account one. |
| 2 | `0:05` | Each row is one change that can raise your rate one. |
| 3 | `0:14` | Conditions, cost and net yearly gain — all there, no need to guess. |
| 4 | `0:23` | See something good? Press Explore to try it out. |
| 5 | `0:31` | Explore apply the change and recalculate from there. |
| 6 | `0:40` | New profile become the starting point for the next step. |
| 7 | `0:49` | Back one step is just above your current conditions. |
| 8 | `0:58` | Back one step bring you back to the comparison. |
| 9 | `1:03` | Want to change what Optimize tries first? Press Priorities. |
| 10 | `1:10` | Priorities decide which levers the optimizer try first. |
| 11 | `1:19` | Your preferred order stored on your local device. |
| 12 | `1:27` | Rates and conditions can change — check with the bank first, okay? |

**Good to know**

- The optimizer only suggests a change when it raises your effective rate without lowering your yearly interest.
- Net cost includes both the extra spending or fees and any interest earned by the change.
- Explore is reversible: use Back one step to return and compare another candidate.
- This is a comparison tool, not financial advice — verify conditions with the bank.

## Find articles and check bank tiers

**Route:** [`/articles`](https://hysa.jh123x.com/articles)

**Desktop:** 8 chapters · 1:11 · captured 2026-12-10
**Mobile:** 8 chapters · 1:11 · captured 2026-12-10

Open the articles hub to see the pinned guide and changelog, search for an article with the header lookup, open the result, and switch to the tier guide to understand the MAS licence badge on every account.

**What you'll learn**

- How the articles hub keeps the HYSA guide and changelog pinned above the feed.
- How to open lookup from the header on any page.
- How to search across articles, accounts, banks and FAQ answers at once.
- How to open an article and jump to a section or its FAQ.
- Where to check a bank's MAS licence tier and what “Not a bank” means.

### Chapters — desktop

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | The pinned guide and changelog sit under the article filters. |
| 2 | `0:11` | Need an answer? The search icon in the header opens lookup. |
| 3 | `0:18` | Type a topic, not just an exact title — “fixed deposit” works. |
| 4 | `0:27` | Results group articles, accounts, banks and FAQ answers together. |
| 5 | `0:35` | Articles appear with the other result types — open the explainer. |
| 6 | `0:45` | Use the article contents and FAQ to jump straight to the answer. |
| 7 | `0:52` | Need the licence badge? Open Tiers from the header. |
| 8 | `0:59` | A tier is a licence type, not a safety score — check “Not a bank”. |

### Chapters — mobile

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | The pinned guide and changelog sit under the article filters. |
| 2 | `0:11` | Need an answer? The search icon in the header opens lookup. |
| 3 | `0:18` | Type a topic, not just an exact title — “fixed deposit” works. |
| 4 | `0:27` | Results group articles, accounts, banks and FAQ answers together. |
| 5 | `0:35` | Articles appear with the other result types — open the explainer. |
| 6 | `0:45` | Use the article contents and FAQ to jump straight to the answer. |
| 7 | `0:52` | Need the licence badge? Open Tiers from the header. |
| 8 | `0:59` | A tier is a licence type, not a safety score — check “Not a bank”. |

**Good to know**

- The articles hub filters by category and keeps the HYSA guide and changelog pinned above the feed.
- Search with a topic like “fixed deposit”, “no salary credit” or a bank name — not only an exact article title.
- Article results link straight to the relevant explainer, and the article contents list jumps to each section.
- A tier badge describes the licence type, not the quality or safety of the product.

## How the demos are made

1. **Encode the flow** in `src/walkthrough/flows.ts`: each step has a caption,
   optional narration, optional Playwright actions and a selector to spotlight.
2. **Capture** with `npm run walkthrough:capture`. The script starts Vite,
   seeds the demo profile into `localStorage`, replays every action in
   headless Chrome at 1440×900 and 390×844, and writes one screenshot per
   step plus a TTS track for each viewport.
3. **Compose** in the browser: the `/walkthrough` page reads the generated
   timeline YAML and plays it through Remotion's `<Player>` with a
   spotlight, synthetic cursor, captions and per-step audio.
4. **Regenerate docs** with `npm run walkthrough:docs` and verify everything
   with `npm run docs:check` (also run in CI).

### Commands

```bash
npm run walkthrough:capture            # desktop + mobile screenshots, TTS, timelines
npm run walkthrough:capture -- --device=mobile --only=eir  # one mobile flow
npm run walkthrough:docs               # rewrite docs/WALKTHROUGH.md + README block
npm run docs:check                     # CI: docs, timelines, media and sitemap
```

### Requirements

- **Playwright** browser (local Chrome is auto-detected; run
  `npx playwright install chromium` in CI).
- **Text-to-speech**: neural Edge TTS by default (`en-SG-LunaNeural`, no
  API key). Set `WALKTHROUGH_TTS_VOICE` to pick another Edge voice, or
  `WALKTHROUGH_TTS_PROVIDER=system` to use macOS `say` / Linux `espeak-ng`.
  A silent track is the final fallback.
- **Assets** live in `public/walkthrough/<flow>[-mobile]/` and are committed
  so the production site works without a build-time browser.
- **Mobile capture is the e2e test**: the phone steps replay against the
  mobile layout, so a missing control fails `npm run walkthrough:capture`

## Adding a flow

1. Append a `WalkthroughFlow` to `WALKTHROUGH_FLOWS` in `src/walkthrough/flows.ts`.
2. Add `data-walkthrough="..."` hooks to any new UI you need to click or highlight.
3. Run `npm run walkthrough:capture` (or `-- --only=<id>`) and
   `npm run walkthrough:docs`.
4. Run `npm run docs:check` and the test suite.
