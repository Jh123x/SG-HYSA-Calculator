#!/usr/bin/env node
/**
 * Generate and verify the 1200x630 Open Graph sharing cards.
 *
 * Every account gets one card (`public/og/<account-slug>.png`) and the rest of
 * the site falls back to `public/og/default.png`. The cards are rendered from
 * the static `scripts/og/template.html` with Playwright, the same way
 * `scripts/readme-screenshots.mjs` renders the app.
 *
 * Determinism:
 *   - the rate clock is pinned to `CARD_DATE` (override only while debugging),
 *   - the Inter woff2 in `scripts/og/fonts/` is inlined into the template,
 *   - the viewport, colour profile and font-rendering flags are fixed.
 *
 * `--check` re-renders every card and compares:
 *   - the SHA-256 of the exact HTML bytes rendered for the card (rates,
 *     labels, template and CSS all feed this hash),
 *   - the SHA-256 and dimensions of the committed PNG,
 *   - the raw PNG bytes when the manifest was generated on this platform.
 *
 * Comparing raw PNG bytes across operating systems is not possible: Chromium
 * rasterises glyphs with the platform font backend, so a macOS screenshot and
 * a Linux screenshot of the same HTML differ by a few antialiased pixels. The
 * content hash is the portable guard that fails when a rate or template is
 * stale; the raw byte check still runs on the machine that captured the cards.
 *
 * Usage:
 *   npm run og:images            # regenerate public/og/*.png + manifest.json
 *   npm run og:check             # CI verification
 *
 * If Playwright's browser cache lives outside the default location (as in the
 * agent workspace), point `PLAYWRIGHT_BROWSERS_PATH` at it when running.
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_PATH = resolve(ROOT, "scripts/og/template.html");
const FONT_PATH = resolve(ROOT, "scripts/og/fonts/InterVariable.woff2");
const LOGO_PATH = resolve(ROOT, "public/hysa_logo.webp");
const OG_DIR = resolve(ROOT, "public/og");
const MANIFEST_PATH = resolve(OG_DIR, "manifest.json");
const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const FOOTER_LINE =
  "hysa.jh123x.com · Not affiliated with any bank · Not financial advice";

/**
 * Frozen "today" for rate selection. This mirrors the README screenshot pin:
 * deriveCurrentFromHistory() must not move the cards to a new rate just
 * because CI runs on a different day. Bump it deliberately after a rate change
 * whose effective date is past the pin.
 */
const DEFAULT_CARD_DATE = "2026-12-04T12:00:00+08:00";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const FORBIDDEN_COPY = [
  { pattern: /\bbest\b/i, label: '"best"' },
  { pattern: /\bguaranteed\b/i, label: '"guaranteed"' },
  { pattern: /\brisk[-\s]?free\b/i, label: '"risk-free"' },
];

const args = process.argv.slice(2);
const check = args.includes("--check");

process.on("unhandledRejection", (error) => {
  console.error(error);
  process.exitCode = 1;
});

function assertInside(parent, child) {
  const root = `${parent}${sep}`;
  if (!child.startsWith(root)) {
    throw new Error(`Refusing to write outside ${parent}: ${child}`);
  }
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMoney(value) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatRateDate(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    throw new Error(`Expected an ISO rate date, received "${isoDate}"`);
  }
  const [year, month, day] = isoDate.split("-");
  const monthName = MONTHS[Number(month) - 1];
  if (!monthName) {
    throw new Error(`Invalid rate month in "${isoDate}"`);
  }
  return `${day} ${monthName} ${year}`;
}

/**
 * Run `fn` with Date pinned to a fixed instant. `todayISO()` inside
 * deriveCurrentFromHistory() reads `new Date()`, so this is the smallest
 * surface that makes current-rate selection reproducible.
 */
function withFixedClock(isoDate, fn) {
  const RealDate = globalThis.Date;
  const fixed = new RealDate(isoDate).getTime();
  if (Number.isNaN(fixed)) {
    throw new Error(`Invalid OG card date: ${String(isoDate)}`);
  }

  class FixedDate extends RealDate {
    constructor(...clockArgs) {
      if (clockArgs.length === 0) super(fixed);
      else super(...clockArgs);
    }

    static now() {
      return fixed;
    }
  }

  globalThis.Date = FixedDate;
  try {
    return fn();
  } finally {
    globalThis.Date = RealDate;
  }
}

function titleClass(name) {
  if (name.length <= 16) return "";
  if (name.length <= 22) return "title-lg";
  if (name.length <= 30) return "title-md";
  return "title-sm";
}

function statClass(value) {
  return value.length > 6 ? "stat-value-long" : "";
}

function assertCardCopy(card) {
  const copy = [
    card.eyebrow,
    card.title,
    card.subtitle,
    card.meta,
    card.statLabel,
    card.statUnit,
  ].join(" ");
  for (const { pattern, label } of FORBIDDEN_COPY) {
    if (pattern.test(copy)) {
      throw new Error(
        `OG card "${card.slug}" contains forbidden wording ${label}: ${copy}`,
      );
    }
  }
}

async function loadData() {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
  });

  try {
    const banks = await server.ssrLoadModule("/src/banks/index.ts");
    const currentRate = await server.ssrLoadModule(
      "/src/banks/core/current_rate.ts",
    );
    const walkthrough = await server.ssrLoadModule(
      "/src/walkthrough/flows.ts",
    );

    const flows = walkthrough.WALKTHROUGH_FLOWS;
    if (!Array.isArray(flows) || flows.length === 0) {
      throw new Error("No walkthrough flows found for the demo profile");
    }

    const demoProfile = flows[0].demoProfile;
    if (!demoProfile || typeof demoProfile.Savings !== "number") {
      throw new Error("Walkthrough demo profile is missing a Savings value");
    }

    return {
      bankRegistry: banks.bankRegistry,
      deriveCurrentFromHistory: currentRate.deriveCurrentFromHistory,
      demoProfile,
    };
  } finally {
    await server.close();
  }
}

function buildCards({ bankRegistry, deriveCurrentFromHistory, demoProfile }, rateDate) {
  if (Number.isNaN(Date.parse(rateDate))) {
    throw new Error(`Invalid OG_CARD_DATE: ${String(rateDate)}`);
  }

  const accountCards = [];
  for (const institution of bankRegistry.institutions) {
    for (const account of institution.accounts) {
      const current = withFixedClock(rateDate, () =>
        deriveCurrentFromHistory(account.history),
      );

      // Every tracked account must have a current, non-future snapshot. A
      // card without a date would violate the sharing-card contract, so fail
      // loudly instead of silently rendering "Coming soon".
      if (!/^\d{4}-\d{2}-\d{2}$/.test(current.lastUpdated)) {
        throw new Error(
          `Account "${account.slug}" has no current rate snapshot (lastUpdated: ${String(current.lastUpdated)}). Add a dated RateSnapshot before running og:images.`,
        );
      }

      const eir = current.interestFn(demoProfile).toYearlyPercent();
      const statValue = `${eir.toFixed(2)}%`;
      const card = {
        slug: account.slug,
        file: `${account.slug}.png`,
        route: bankRegistry.getAccountPath(account.slug),
        eyebrow: "Current EIR · Demo profile",
        title: account.name,
        titleClass: titleClass(account.name),
        subtitle: institution.name,
        meta:
          `Demo profile: S$${formatMoney(demoProfile.Savings)} savings · ` +
          `age ${demoProfile.Age} · S$${formatMoney(demoProfile.Salary)} monthly salary. ` +
          "EIR after bonus conditions and balance caps.",
        statLabel: "Current EIR",
        statValue,
        statClass: statClass(statValue),
        statUnit: "p.a. for this profile",
        rateDate: formatRateDate(current.lastUpdated),
        rawRateDate: current.lastUpdated,
        eir,
      };
      assertCardCopy(card);
      accountCards.push(card);
    }
  }

  const latestRateDate = accountCards
    .map((card) => card.rawRateDate)
    .sort()
    .at(-1);
  const accountCount = accountCards.length;
  const bankCount = bankRegistry.institutions.length;

  const defaultCard = {
    slug: "default",
    file: "default.png",
    route: "/",
    eyebrow: "Singapore high-yield savings",
    title: "Compare the EIR you actually earn",
    titleClass: "title-md",
    subtitle: `${accountCount} savings accounts from ${bankCount} banks, with the rate you actually earn.`,
    meta:
      "Current effective interest rate (EIR) after bonus conditions, " +
      "balance caps and salary requirements, with dated rate changes.",
    statLabel: "Accounts tracked",
    statValue: String(accountCount),
    statClass: "",
    statUnit: `from ${bankCount} banks`,
    rateDate: formatRateDate(latestRateDate),
    rawRateDate: latestRateDate,
  };
  assertCardCopy(defaultCard);

  return [defaultCard, ...accountCards];
}

function readTemplate() {
  const template = readFileSync(TEMPLATE_PATH, "utf8");
  if (!template.includes(FOOTER_LINE)) {
    throw new Error(
      `OG template is missing the required footer line: ${FOOTER_LINE}`,
    );
  }
  if (!template.includes("{{FONT_DATA_URL}}")) {
    throw new Error("OG template is missing the {{FONT_DATA_URL}} placeholder");
  }
  return template;
}

function fillTemplate(template, card, fontDataUrl, logoDataUrl) {
  const tokens = {
    FONT_DATA_URL: fontDataUrl,
    LOGO_SRC: logoDataUrl,
    RATE_DATE: card.rateDate,
    EYEBROW: card.eyebrow,
    TITLE: card.title,
    TITLE_CLASS: card.titleClass,
    SUBTITLE: card.subtitle,
    META: card.meta,
    STAT_LABEL: card.statLabel,
    STAT_VALUE: card.statValue,
    STAT_CLASS: card.statClass,
    STAT_UNIT: card.statUnit,
  };

  let html = template;
  for (const [key, value] of Object.entries(tokens)) {
    html = html.replaceAll(`{{${key}}}`, escapeHtml(value));
  }

  const unfilled = html.match(/\{\{[A-Z0-9_]+\}\}/);
  if (unfilled) {
    throw new Error(`Unfilled OG template placeholder: ${unfilled[0]}`);
  }
  return html;
}

function dataUrl(path, mime) {
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}

function pngSize(buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(signature)) {
    throw new Error("Rendered file is not a PNG");
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

async function launchBrowser() {
  const args = [
    "--force-color-profile=srgb",
    "--disable-lcd-text",
    "--font-render-hinting=none",
    "--disable-font-subpixel-positioning",
    "--hide-scrollbars",
    "--disable-gpu",
  ];

  const channel = process.env.OG_BROWSER;
  if (channel) {
    return chromium.launch({ channel, headless: true, args });
  }

  try {
    return await chromium.launch({ headless: true, args });
  } catch {
    return chromium.launch({ channel: "chrome", headless: true, args });
  }
}

async function renderCards(browser, cards, template, fontDataUrl, logoDataUrl) {
  const context = await browser.newContext({
    viewport: { width: CARD_WIDTH, height: CARD_HEIGHT },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-SG",
    timezoneId: "Asia/Singapore",
  });

  const page = await context.newPage();
  const rendered = [];

  try {
    for (const card of cards) {
      console.log(
        `  ${check ? "checking" : "rendering"} public/og/${card.file}`,
      );

      const html = fillTemplate(template, card, fontDataUrl, logoDataUrl);
      await page.setContent(html, {
        waitUntil: "load",
      });
      await page.evaluate(async () => {
        await document.fonts.load('400 16px "OG Inter"');
        await document.fonts.load('650 16px "OG Inter"');
        await document.fonts.load('720 16px "OG Inter"');
        await document.fonts.ready;
      });
      await page.waitForFunction(() =>
        [...document.images].every((image) => image.complete),
      );
      // Two frames let layout and the inlined font paint before capture.
      await page.evaluate(
        () =>
          new Promise((resolveFrame) => {
            requestAnimationFrame(() => requestAnimationFrame(resolveFrame));
          }),
      );

      const png = await page.screenshot({
        type: "png",
        animations: "disabled",
        caret: "hide",
        fullPage: false,
      });
      const size = pngSize(png);
      if (size.width !== CARD_WIDTH || size.height !== CARD_HEIGHT) {
        throw new Error(
          `Card ${card.file} rendered at ${size.width}x${size.height}, expected ${CARD_WIDTH}x${CARD_HEIGHT}`,
        );
      }

      rendered.push({ card, png, contentHash: sha256(html) });
    }
  } finally {
    await page.close();
    await context.close();
  }

  return rendered;
}

function expectedFiles(cards) {
  return new Set(cards.map((card) => card.file));
}

function listPngs() {
  if (!existsSync(OG_DIR)) return [];
  return readdirSync(OG_DIR)
    .filter((file) => file.endsWith(".png"))
    .sort();
}

function writeCards(rendered, cardDate) {
  mkdirSync(OG_DIR, { recursive: true });

  const expected = expectedFiles(rendered.map(({ card }) => card));
  for (const file of listPngs()) {
    if (expected.has(file)) continue;
    const stale = resolve(OG_DIR, file);
    assertInside(OG_DIR, stale);
    unlinkSync(stale);
    console.log(`  removed stale public/og/${file}`);
  }

  for (const { card, png } of rendered) {
    const file = resolve(OG_DIR, card.file);
    assertInside(OG_DIR, file);
    writeFileSync(file, png);
    console.log(
      `  wrote public/og/${card.file} (${(png.length / 1024).toFixed(1)} kB, EIR ${card.statValue}, ${card.rateDate})`,
    );
  }

  const manifest = {
    version: 1,
    cardDate,
    renderer: {
      platform: process.platform,
      arch: process.arch,
    },
    cards: rendered.map(({ card, png, contentHash }) => ({
      file: card.file,
      contentHash,
      imageSha256: sha256(png),
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
    })),
  };
  writeFileSync(
    MANIFEST_PATH,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log(
    `  wrote public/og/manifest.json (${rendered.length} cards, ${process.platform}/${process.arch})`,
  );
}

function readManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    throw new Error(
      `Missing ${MANIFEST_PATH}. Run \`npm run og:images\`.`,
    );
  }

  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  if (manifest?.version !== 1 || !Array.isArray(manifest.cards)) {
    throw new Error(
      "public/og/manifest.json has an unsupported format. Run `npm run og:images`.",
    );
  }
  return manifest;
}

function checkCards(rendered, cardDate) {
  let manifest;
  try {
    manifest = readManifest();
  } catch (error) {
    return [error.message];
  }

  const errors = [];
  if (manifest.cardDate !== cardDate) {
    errors.push(
      `public/og/manifest.json: cards were generated for ${manifest.cardDate}, expected ${cardDate}. Run \`npm run og:images\`.`,
    );
  }

  const manifestByFile = new Map(
    manifest.cards.map((entry) => [entry.file, entry]),
  );
  const sameRenderer =
    manifest.renderer?.platform === process.platform &&
    manifest.renderer?.arch === process.arch;

  for (const { card, png, contentHash } of rendered) {
    const file = resolve(OG_DIR, card.file);
    assertInside(OG_DIR, file);
    const manifestCard = manifestByFile.get(card.file);

    if (!manifestCard) {
      errors.push(
        `public/og/${card.file}: missing from public/og/manifest.json. Run \`npm run og:images\`.`,
      );
    } else if (manifestCard.contentHash !== contentHash) {
      errors.push(
        `public/og/${card.file}: rates or card template changed since the card was generated. Run \`npm run og:images\`.`,
      );
    }

    if (!existsSync(file)) {
      errors.push(
        `public/og/${card.file}: missing. Run \`npm run og:images\`.`,
      );
      continue;
    }

    const committed = readFileSync(file);
    try {
      const size = pngSize(committed);
      if (size.width !== CARD_WIDTH || size.height !== CARD_HEIGHT) {
        errors.push(
          `public/og/${card.file}: is ${size.width}x${size.height}, expected ${CARD_WIDTH}x${CARD_HEIGHT}.`,
        );
      }
      if (
        manifestCard &&
        (manifestCard.width !== size.width ||
          manifestCard.height !== size.height)
      ) {
        errors.push(
          `public/og/${card.file}: dimensions do not match public/og/manifest.json. Run \`npm run og:images\`.`,
        );
      }
    } catch (error) {
      errors.push(`public/og/${card.file}: ${error.message}`);
    }

    if (
      manifestCard &&
      sha256(committed) !== manifestCard.imageSha256
    ) {
      errors.push(
        `public/og/${card.file}: committed image does not match public/og/manifest.json. Run \`npm run og:images\`.`,
      );
    }

    // Raw PNG bytes are only comparable on the machine that generated them:
    // Chromium's platform font backend changes the antialiasing between macOS
    // and Linux. The content hash above is the portable stale-card guard.
    if (sameRenderer && !committed.equals(png)) {
      errors.push(
        `public/og/${card.file}: does not match a fresh render of the current rates/template. Run \`npm run og:images\`.`,
      );
    }
  }

  const expected = expectedFiles(rendered.map(({ card }) => card));
  for (const file of listPngs()) {
    if (!expected.has(file)) {
      errors.push(
        `public/og/${file}: stale card with no matching account. Run \`npm run og:images\` to remove it.`,
      );
    }
  }
  for (const entry of manifest.cards) {
    if (!expected.has(entry.file)) {
      errors.push(
        `public/og/manifest.json: orphaned entry for ${entry.file}. Run \`npm run og:images\`.`,
      );
    }
  }

  return errors;
}

async function main() {
  const template = readTemplate();
  const fontDataUrl = dataUrl(FONT_PATH, "font/woff2");
  const logoDataUrl = dataUrl(LOGO_PATH, "image/webp");
  const cardDate = process.env.OG_CARD_DATE ?? DEFAULT_CARD_DATE;

  console.log(
    `Open Graph cards → ${check ? "check" : "generate"} (${cardDate})`,
  );

  const data = await loadData();
  const cards = buildCards(data, cardDate);
  console.log(
    `  ${cards.length - 1} account cards + 1 site-wide default card`,
  );

  const browser = await launchBrowser();
  let rendered;
  try {
    rendered = await renderCards(
      browser,
      cards,
      template,
      fontDataUrl,
      logoDataUrl,
    );
  } finally {
    await browser.close();
  }

  if (check) {
    const errors = checkCards(rendered, cardDate);
    if (errors.length > 0) {
      console.error("\nOpen Graph card check failed:");
      for (const error of errors) console.error(`  - ${error}`);
      process.exitCode = 1;
      return;
    }
    console.log("Open Graph cards are up to date.");
    return;
  }

  writeCards(rendered, cardDate);
  console.log(
    `  wrote ${rendered.length} cards to public/og (${CARD_WIDTH}x${CARD_HEIGHT})`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
