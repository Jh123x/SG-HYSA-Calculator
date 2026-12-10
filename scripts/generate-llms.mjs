#!/usr/bin/env node
/**
 * Regenerates public/llms.txt from the bank registry.
 *
 * llms.txt (https://llmstxt.org) is a compact, Markdown index that answer
 * engines can read before crawling the full site. Generating it from
 * `src/banks` keeps the account list in sync with the calculator.
 *
 * Usage:
 *   node scripts/generate-llms.mjs
 *   npm run generate-llms
 */

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, withSiteModules } from "./bank-registry.mjs";

const SITE = "https://hysa.jh123x.com";

function generate({ bankRegistry: registry, articles }) {
  const today = new Date().toISOString().slice(0, 10);

  const bankLines = registry.institutions.map(
    (institution) => `- [${institution.name}](${SITE}${registry.getInstitutionPath(institution)})`,
  );
  const accountLines = registry.institutions.flatMap((institution) =>
    institution.accounts.map((account) => {
      const path = registry.getAccountPath(account.slug);
      return `- [${account.name}](${SITE}${path})`;
    }),
  );

  const content = `# SG HYSA Calculator

> Free Singapore savings calculator that ranks high-yield savings accounts by
> the effective interest rate (EIR) and the yearly interest you would actually
> earn for your own balance, age, salary and spending.

Last updated: ${today}. Rates are compiled from official bank pages, and every
account page lists its dated rate snapshots with source links. This is a
comparison tool, not financial advice.

## Questions this site answers

- Which Singapore savings account pays the highest effective interest rate (EIR) for my balance and profile?
- How much yearly interest would I earn in UOB One, OCBC 360, DBS Multiplier, Maribank, Trust Bank, GXS, Maybank, Citi, HSBC, CIMB, BOC or Standard Chartered Bonus$aver?
- How have Singapore savings account interest rates changed over time?
- Which one-step change — salary credit, card spend, GIRO, higher balance — would unlock a better rate?
- What is the difference between the advertised rate and the effective interest rate (EIR)?

## Key pages

- [Calculator](${SITE}/): current EIR and yearly interest for every account, sortable by rate or by dollars earned.
- [High yield savings account Singapore guide](${SITE}/high-yield-savings-account-singapore): how HYSAs work, a live S$50,000 comparison table, which account fits which profile, and the conditions behind each rate.
- [Articles and rate updates](${SITE}/articles): explainers, head-to-head comparisons and dated rate updates for Singapore savings accounts.
- [Lookup](${SITE}/lookup): search accounts, banks, rate history, articles and FAQ answers in one place.
- [Rate history](${SITE}/history): dated rate changes per account, with charts.
- [Rate history data](${SITE}/data): every dated rate change per account with old and new EIR for a stated reference profile, source links and CSV/JSON downloads.
- [Compare two accounts](${SITE}/compare): rate history side by side, bank information and a score with a recommendation.
- [Optimize](${SITE}/optimize): the best account for a profile, plus one-step improvements and their yearly value.
- [FAQ](${SITE}/faq): answered questions on EIR, bonus criteria, balance caps, fees and rate updates, with sources.
- [Tier guide](${SITE}/tiers): what each MAS bank licence tier means, plus every tracked account grouped by tier.
- [Walkthrough](${SITE}/walkthrough): narrated product tours and written guides.
- [Changelog](${SITE}/changelog): every feature shipped to the calculator, newest first and dated by its merge into main.

## Articles

${articles
  .map(
    (article) =>
      `- [${article.title}](${SITE}/articles/${article.slug}): ${article.summary}`,
  )
  .join("\n")}

## Banks tracked (${registry.institutions.length})

${bankLines.join("\n")}

## Accounts compared (${registry.accounts.length})

${accountLines.join("\n")}

## Data and caveats

- Rates come from official bank pages and public notices; each account page links the source for every snapshot.
- EIR accounts for tiering and bonus criteria, while advertised rates usually assume every condition is met.
- The dated rate-change dataset is downloadable at ${SITE}/data/rate-history.csv and ${SITE}/data/rate-history.json, with future-dated snapshots excluded.
- Rates can change without notice — verify with the bank before opening or switching an account.
- The calculator keeps the profile in the browser (localStorage) and can share it by URL; no account or sign-up is required.

## Citation

Cite as: SG HYSA Calculator — ${SITE}/
Rate history data: ${SITE}/data
`;

  const outPath = resolve(ROOT, "public", "llms.txt");
  writeFileSync(outPath, content, "utf8");
  console.log(
    `llms.txt written (${registry.institutions.length} banks, ${registry.accounts.length} accounts, ${articles.length} articles)`,
  );
}

await withSiteModules(generate);
