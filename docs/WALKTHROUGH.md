<!-- AUTO-GENERATED FILE. Run `npm run walkthrough:docs` instead of editing. -->

# Walkthrough demos

The [`/walkthrough`](https://hysa.jh123x.com/walkthrough) page plays short, narrated
product tours of the calculator. Each tour is encoded as plain data in
`src/walkthrough/flows.ts`, replayed with Playwright against the real app,
narrated with local text-to-speech, and composed in the browser with
Remotion's [`<Player>`](https://www.remotion.dev/docs/player).

Everything on this page is generated from the flow definitions, so the
written docs, the on-page documentation, the screenshots and the CI check
cannot drift apart.

## Flows

| Flow | Route | Chapters | Runtime |
| --- | --- | --- | --- |
| [Compare EIR and yearly interest](#compare-eir-and-yearly-interest) | `/` | 7 | 0:47 |
| [Track historical rates](#track-historical-rates) | `/history` | 8 | 0:46 |
| [Optimize your accounts](#optimize-your-accounts) | `/optimize` | 8 | 0:47 |

## Compare EIR and yearly interest

**Route:** [`/`](https://hysa.jh123x.com)  
**Runtime:** 0:47 · **Captured:** 2026-12-01

Start from your profile, rank every supported account by effective interest rate (EIR) or by the dollars you would earn this year, and read the comparison chart.

**What you'll learn**

- How your Savings, Salary and Spending inputs change every result.
- The difference between EIR (% p.a.) and yearly interest ($).
- How to sort the comparison and read the best account for your profile.
- How the chart compares projected interest up to a $200,000 balance.

**Chapters**

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Open the calculator. Every number is personalised to your profile. |
| 2 | `0:08` | Set Savings, Salary and Spending — the comparison updates instantly. |
| 3 | `0:15` | Sort by EIR — the best effective rate rises to the top. |
| 4 | `0:22` | The top card is the highest EIR available for your inputs. |
| 5 | `0:27` | Yearly interest turns that rate into dollars earned this year. |
| 6 | `0:33` | Compare projected interest across balances up to $200,000. |
| 7 | `0:40` | Then let Optimize show the one-step changes that could beat it. |

**Good to know**

- EIR already accounts for tiering and bonus conditions, so it is the fairest way to compare different account structures.
- Yearly interest is the dollar amount you would earn on your current balance over a year.
- Click any account card to open its full rate history and current conditions.

## Track historical rates

**Route:** [`/history`](https://hysa.jh123x.com/history)  
**Runtime:** 0:46 · **Captured:** 2026-12-01

Compare up to five accounts on one timeline, switch between EIR and yearly interest, then open a bank to read every rate snapshot and its change summary.

**What you'll learn**

- How to plot several banks on the same rate-history chart.
- How the EIR (%) and yearly interest ($) views differ.
- Where to find the date and description of every rate change.
- How to open a bank detail page for the full change log.

**Chapters**

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Open Rate History to compare accounts over time. |
| 2 | `0:05` | Switch between EIR (%) and yearly interest ($). |
| 3 | `0:10` | Pick up to five accounts to plot together. |
| 4 | `0:15` | The timeline is forward-filled, so every period is covered. |
| 5 | `0:22` | Every change is listed with its date and what changed. |
| 6 | `0:28` | Open a bank for its complete rate-change log. |
| 7 | `0:33` | The bank page charts EIR over time with step-after lines. |
| 8 | `0:39` | and lists every snapshot, newest first. |

**Good to know**

- The chart forward-fills each account, so a flat line means the rate did not change during that period.
- Pick accounts you are actually considering — the chart is easiest to read with two or three lines.
- A rate cut is not always bad news for you: check the EIR at your balance, not just the headline rate.

## Optimize your accounts

**Route:** [`/optimize`](https://hysa.jh123x.com/optimize)  
**Runtime:** 0:47 · **Captured:** 2026-12-01

Start from your current best account, read the conditions and net cost of each candidate, explore a change, and set which levers the optimizer should prefer.

**What you'll learn**

- How Optimize finds candidate changes from your current best account.
- How to read a candidate's EIR gain, yearly gain, conditions and net cost.
- How Explore applies one change and recalculates from the new profile.
- How account priorities change which actions are suggested first.

**Chapters**

| # | Time | Chapter |
| --- | --- | --- |
| 1 | `0:00` | Optimize starts from your current best account. |
| 2 | `0:06` | Each row is one change that could raise your rate. |
| 3 | `0:11` | Conditions, cost and net yearly gain are shown side by side. |
| 4 | `0:18` | Explore applies the change and recalculates from there. |
| 5 | `0:24` | Back one step returns you to the comparison. |
| 6 | `0:29` | Priorities control which levers the optimizer tries first. |
| 7 | `0:36` | Your preferred order is saved on this device. |
| 8 | `0:41` | Rates and conditions change — always verify with the bank. |

**Good to know**

- The optimizer only suggests a change when it raises your effective rate without lowering your yearly interest.
- Net cost includes both the extra spending or fees and any interest earned by the change.
- Explore is reversible: use Back one step to return and compare another candidate.
- This is a comparison tool, not financial advice — verify conditions with the bank.

## How the demos are made

1. **Encode the flow** in `src/walkthrough/flows.ts`: each step has a caption,
   optional narration, optional Playwright actions and a selector to spotlight.
2. **Capture** with `npm run walkthrough:capture`. The script starts Vite,
   seeds the demo profile into `localStorage`, replays every action in
   headless Chrome and writes one screenshot per step plus a TTS track.
   Add `-- --video` to also save the raw click-through as a WebM file.
3. **Compose** in the browser: the `/walkthrough` page reads the generated
   timeline JSON and plays it through Remotion's `<Player>` with Ken Burns
   zooms, a synthetic cursor, captions and per-step audio.
4. **Regenerate docs** with `npm run walkthrough:docs` and verify everything
   with `npm run docs:check` (also run in CI).

### Commands

```bash
npm run walkthrough:capture            # screenshots + TTS + timelines
npm run walkthrough:capture -- --video # also record the raw click-through
npm run walkthrough:docs               # rewrite docs/WALKTHROUGH.md + README block
npm run docs:check                     # CI: docs, timelines, media and sitemap
```

### Requirements

- **Playwright** browser (local Chrome is auto-detected; run
  `npx playwright install chromium` in CI). For `--video`, also install
  Playwright's ffmpeg build (`npx playwright install chromium ffmpeg`).
- **Text-to-speech**: macOS `say` + `afconvert`, Linux `espeak-ng`, or a
  silent fallback track when neither is available.
- **Assets** live in `public/walkthrough/<flow>/` and are committed so the
  production site works without a build-time browser.

## Adding a flow

1. Append a `WalkthroughFlow` to `WALKTHROUGH_FLOWS` in `src/walkthrough/flows.ts`.
2. Add `data-walkthrough="..."` hooks to any new UI you need to click or highlight.
3. Run `npm run walkthrough:capture` (or `-- --only=<id>`) and
   `npm run walkthrough:docs`.
4. Run `npm run docs:check` and the test suite.
