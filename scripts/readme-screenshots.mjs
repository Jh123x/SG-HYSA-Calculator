#!/usr/bin/env node
/**
 * Capture and verify the screenshots used by README.md.
 *
 * The images in `imgs/` are committed, hand-reviewed screenshots of the live
 * app. Keeping them in sync is easy to forget, so every image is paired with a
 * manifest entry containing:
 *
 *   - a hash of the rendered markup/text (the page content),
 *   - a hash of the generated Emotion CSS (the page styling),
 *   - a SHA-256 of the committed PNG itself.
 *
 * `--check` re-renders the pages in Playwright and fails when the app no longer
 * matches the manifest, or when an image no longer matches the manifest. The
 * committed image is therefore guaranteed to be the one captured for the
 * current UI, without making CI compare pixels across operating systems (font
 * rasterisation differs between macOS and the Linux runners).
 *
 * Usage:
 *   npm run readme:screenshots            # regenerate imgs/*.png + manifest
 *   npm run readme:screenshots -- --check # CI verification
 *
 * The browser renders at a fixed date and with a seeded profile, so rate
 * cards, "updated at" dates and the footer copyright do not drift between
 * runs. External requests (GTM/ads) are blocked to keep the capture offline
 * and deterministic.
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG_ROOT = resolve(ROOT, "imgs");
const MANIFEST_PATH = resolve(IMG_ROOT, "readme-screenshots.json");
const STORE_KEY = "current_profile";
const PRIORITIES_KEY = "optimize_action_priorities";

/**
 * Freeze the app clock to a date that shows the current rate cards. Bump this
 * only when you intentionally want the screenshots to move to a new date
 * (e.g. after adding a future-dated rate snapshot).
 */
const SCREENSHOT_DATE = "2026-12-04T12:00:00+08:00";

/** Deterministic demo profile used by every screenshot. */
const PROFILE = {
  Savings: 150000,
  Age: 30,
  Salary: 5000,
  Spending: 1000,
  Investment: 0,
  Insurance: 0,
  GiroTransactions: 0,
  MonthlyAccIncrease: 0,
  LoanInstallment: 0,
  OneTimeLoan: 0,
  IsNTUCMember: true,
  ReferredCustomer: false,
  IsShopeeVip: false,
  PayNowReceived: 0,
  FXSpend: 0,
};

const VIEWPORT = { width: 1440, height: 900 };

/**
 * The factor-chip row collapses based on measured text widths, so the same
 * card can render `+1` on macOS and all chips on Linux. Pin a
 * metric-compatible HTML font for screenshots (Arial locally, Liberation Sans
 * on the CI runner); SVG is excluded so MUI X Charts still draws its native
 * axis labels, and the fingerprint ignores SVG geometry anyway.
 */
const SCREENSHOT_FONT_CSS = `
  html, body { font-family: Arial, "Liberation Sans", sans-serif !important; }
  body *:not(svg):not(svg *) { font-family: Arial, "Liberation Sans", sans-serif !important; }
`;

const SHOTS = [
  {
    file: "HYSA Page.png",
    route: "/",
    label: "home page",
    waitFor: [
      '[data-walkthrough="interest-graph-chart"] svg',
      '[data-walkthrough="rate-cards"]',
      // The cards mount after the in-view observer fires; waiting for the
      // best card keeps the fingerprint from racing that lazy render.
      '[data-walkthrough="rate-card-best"]',
    ],
  },
  {
    file: "Graph Comparison.png",
    route: "/",
    label: "interest vs savings chart",
    selector: '[data-walkthrough="interest-graph"]',
    // The desktop graph card is taller than the 900px calculator viewport;
    // a taller, wider window lets the full card (chart + legend + notes) fit
    // without the sticky footer bleeding into the element screenshot.
    viewport: { width: 2560, height: 1600 },
    waitFor: [
      '[data-walkthrough="interest-graph-chart"] svg',
      '[data-walkthrough="rate-card-best"]',
    ],
  },
  {
    file: "Bank Details.png",
    route: "/bank/uob/one-account",
    label: "account detail page",
    // A little extra height shows the full top rows of the rate-change log
    // instead of cutting one in half at the fold.
    viewport: { width: 1440, height: 1000 },
    waitFor: [
      '[data-walkthrough="bank-detail-chart"] svg',
      '[data-walkthrough="bank-detail-log"]',
    ],
  },
];

const args = process.argv.slice(2);
const check = args.includes("--check");
/** Optional debug dump of the exact DOM/CSS fingerprint inputs. */
const DUMP_DIR = process.env.README_SCREENSHOT_DUMP;
const portArg = args.find((arg) => arg.startsWith("--port="));
const PORT = Number(
  portArg?.slice("--port=".length) ??
    process.env.README_SCREENSHOT_PORT ??
    4185,
);

process.on("unhandledRejection", (error) => {
  console.error(error);
  process.exitCode = 1;
});

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function assertInside(parent, child) {
  const root = `${parent}${sep}`;
  if (!child.startsWith(root)) {
    throw new Error(`Refusing to write outside ${parent}: ${child}`);
  }
}

async function launchBrowser() {
  const channel = process.env.README_SCREENSHOT_BROWSER;
  if (channel) {
    return chromium.launch({ channel, headless: true });
  }
  try {
    // CI installs the bundled Chromium.
    return await chromium.launch({ headless: true });
  } catch {
    // Local dev may only have Google Chrome installed.
    return chromium.launch({ channel: "chrome", headless: true });
  }
}

/**
 * Serialize the parts of the page a screenshot can show. Scripts, styles and
 * other non-visual nodes are handled separately; attributes are sorted and
 * generated React/MUI ids are normalised so the hash is stable between runs
 * and browsers.
 *
 * SVG geometry is deliberately reduced to its identity: MUI X Charts computes
 * axis positions from text metrics, which differ between macOS and the Linux
 * CI runner. The chart's HTML legend, the rate cards and the rate-log table
 * carry the same information, so they catch data changes without making the
 * fingerprint font-dependent.
 */
function pageFingerprint() {
  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  const normalizeId = (value) =>
    value
      .replace(/:r[0-9a-z]+:/gi, ":id:")
      // React 19 useId / MUI chart voiceover ids, e.g. `_r_2h_`.
      .replace(/_r_[0-9a-z]+_/gi, "_r_id_")
      .replace(/«[^»]+»/g, "«id»")
      .replace(/\bmui-\d+\b/g, "mui-id");
  const skipTags = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
  const svgAttributes = new Set([
    "class",
    "data-testid",
    "data-walkthrough",
    "aria-hidden",
    "aria-label",
    "focusable",
    "role",
  ]);

  const serializeAttributes = (element, allowed) =>
    [...element.attributes]
      .filter((attribute) => !allowed || allowed.has(attribute.name))
      .map((attribute) => {
        let value = normalizeId(attribute.value);
        if (attribute.name === "class") {
          value = value.split(" ").filter(Boolean).sort().join(" ");
        }
        return `${attribute.name}="${normalize(value)}"`;
      })
      .sort()
      .join(" ");

  const serialize = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return normalize(node.textContent ?? "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const element = node;
    if (skipTags.has(element.tagName)) return "";

    if (element.tagName.toLowerCase() === "svg") {
      const attributes = serializeAttributes(element, svgAttributes);
      return `<SVG${attributes ? ` ${attributes}` : ""}></SVG>`;
    }

    const attributes = serializeAttributes(element);

    let extra = "";
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement
    ) {
      extra += ` value="${normalize(element.value)}"`;
      if (element instanceof HTMLInputElement) {
        extra += ` checked="${element.checked}"`;
      }
    }

    const children = [...element.childNodes].map(serialize).join("");
    return `<${element.tagName}${attributes ? ` ${attributes}` : ""}${extra}>${children}</${element.tagName}>`;
  };

  const styles = [...document.querySelectorAll("style")]
    .filter((style) => !style.hasAttribute("data-readme-screenshot"))
    .map((style) => normalize(style.textContent ?? ""))
    .filter(Boolean)
    .sort()
    .join("\n");

  return {
    title: document.title,
    body: serialize(document.body),
    styles,
  };
}

async function waitForShot(page, shot) {
  await page.waitForSelector("header", { timeout: 20_000 });
  for (const selector of shot.waitFor ?? []) {
    await page.waitForSelector(selector, { timeout: 20_000 });
  }
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1_200);
}

async function captureShot(browser, base, shot, screenshotDate, { withImage }) {
  const viewport = shot.viewport ?? VIEWPORT;
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-SG",
    timezoneId: "Asia/Singapore",
  });

  const origin = new URL(base).origin;
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (
      url.startsWith("data:") ||
      url.startsWith("blob:") ||
      url.startsWith(origin)
    ) {
      return route.continue();
    }
    // GTM, ads and other third-party requests are not part of the UI.
    return route.abort();
  });

  await context.addInitScript(
    ({ storeKey, prioritiesKey, profile, fontCss }) => {
      localStorage.setItem(storeKey, JSON.stringify(profile));
      localStorage.removeItem(prioritiesKey);

      const applyFont = () => {
        const style = document.createElement("style");
        style.setAttribute("data-readme-screenshot", "font");
        style.textContent = fontCss;
        document.head.appendChild(style);
      };
      if (document.head) applyFont();
      else document.addEventListener("DOMContentLoaded", applyFont, { once: true });
    },
    {
      storeKey: STORE_KEY,
      prioritiesKey: PRIORITIES_KEY,
      profile: PROFILE,
      fontCss: SCREENSHOT_FONT_CSS,
    },
  );

  const page = await context.newPage();
  try {
    await page.clock.setFixedTime(new Date(screenshotDate));
    await page.goto(new URL(shot.route, base).href, {
      waitUntil: "domcontentloaded",
    });
    await waitForShot(page, shot);

    const fingerprint = await page.evaluate(pageFingerprint);
    if (DUMP_DIR) {
      const dir = resolve(DUMP_DIR);
      mkdirSync(dir, { recursive: true });
      const stem = shot.file.replace(/\.png$/, "");
      writeFileSync(resolve(dir, `${stem}.html`), fingerprint.body, "utf8");
      writeFileSync(resolve(dir, `${stem}.css`), fingerprint.styles, "utf8");
    }
    // Checking only needs the DOM/CSS fingerprint; rendering the PNG is the
    // slow part and is only required when regenerating the images.
    const screenshot = withImage
      ? shot.selector
        ? await page.locator(shot.selector).first().screenshot({
            animations: "disabled",
            caret: "hide",
          })
        : await page.screenshot({
            animations: "disabled",
            caret: "hide",
            fullPage: false,
          })
      : null;

    return {
      fingerprint: {
        title: fingerprint.title,
        contentHash: sha256(fingerprint.body),
        styleHash: sha256(fingerprint.styles),
      },
      screenshot,
    };
  } finally {
    await page.close();
    await context.close();
  }
}

function readManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    throw new Error(
      `Missing ${MANIFEST_PATH}. Run \`npm run readme:screenshots\`.`,
    );
  }
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
}

function validateManifest(manifest) {
  if (manifest?.version !== 1) {
    throw new Error("README screenshot manifest version must be 1");
  }
  if (!Array.isArray(manifest.shots)) {
    throw new Error("README screenshot manifest must contain a shots array");
  }
}

function checkShot(manifestShot, shot, capture) {
  const prefix = `README screenshot "${shot.file}"`;
  const errors = [];

  if (!manifestShot) {
    errors.push(
      `${prefix}: missing from the manifest. Run \`npm run readme:screenshots\`.`,
    );
    return errors;
  }

  const viewport = shot.viewport ?? VIEWPORT;
  if (
    manifestShot.route !== shot.route ||
    (manifestShot.selector ?? null) !== (shot.selector ?? null) ||
    manifestShot.viewport?.width !== viewport.width ||
    manifestShot.viewport?.height !== viewport.height
  ) {
    errors.push(
      `${prefix}: manifest was captured from a different route/selector. Run \`npm run readme:screenshots\`.`,
    );
  }

  const file = resolve(IMG_ROOT, shot.file);
  assertInside(IMG_ROOT, file);
  if (!existsSync(file)) {
    errors.push(
      `${prefix}: image is missing. Run \`npm run readme:screenshots\`.`,
    );
  } else {
    const imageHash = sha256(readFileSync(file));
    if (imageHash !== manifestShot.imageSha256) {
      errors.push(
        `${prefix}: image does not match the manifest. Run \`npm run readme:screenshots\`.`,
      );
    }
  }

  if (capture.fingerprint.contentHash !== manifestShot.contentHash) {
    errors.push(
      `${prefix}: page content has changed since the screenshot was captured. Run \`npm run readme:screenshots\`.`,
    );
  }
  if (capture.fingerprint.styleHash !== manifestShot.styleHash) {
    errors.push(
      `${prefix}: page styling has changed since the screenshot was captured. Run \`npm run readme:screenshots\`.`,
    );
  }

  return errors;
}

async function main() {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    // Fall forward to the next free port if the default is taken locally.
    server: { port: PORT, strictPort: false },
  });
  await server.listen();

  const base =
    server.resolvedUrls?.local?.[0] ?? `http://localhost:${PORT}/`;
  const manifest = check ? readManifest() : null;
  if (manifest) validateManifest(manifest);

  const screenshotDate =
    process.env.README_SCREENSHOT_DATE ?? SCREENSHOT_DATE;
  if (!screenshotDate || Number.isNaN(Date.parse(screenshotDate))) {
    throw new Error(`Invalid screenshot date: ${String(screenshotDate)}`);
  }

  console.log(
    `README screenshots → ${check ? "check" : "capture"} (${base}, ${screenshotDate})`,
  );

  const browser = await launchBrowser();
  const errors = [];
  const captured = [];

  if (check) {
    if (manifest.screenshotDate !== screenshotDate) {
      errors.push(
        `README screenshot manifest was captured on ${manifest.screenshotDate}, expected ${screenshotDate}. Run \`npm run readme:screenshots\`.`,
      );
    }
    if (JSON.stringify(manifest.profile) !== JSON.stringify(PROFILE)) {
      errors.push(
        "README screenshot manifest uses a different demo profile. Run `npm run readme:screenshots`.",
      );
    }
  }

  try {
    for (const shot of SHOTS) {
      console.log(
        `  ${check ? "checking" : "capturing"} imgs/${shot.file} (${shot.label})`,
      );
      const capture = await captureShot(browser, base, shot, screenshotDate, {
        withImage: !check,
      });

      if (check) {
        const manifestShot = manifest.shots.find(
          (entry) => entry.file === shot.file,
        );
        errors.push(...checkShot(manifestShot, shot, capture));
      } else {
        captured.push({ shot, capture });
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }

  if (check) {
    const known = new Set(SHOTS.map((shot) => shot.file));
    for (const entry of manifest.shots) {
      if (!known.has(entry.file)) {
        errors.push(
          `README screenshot "${entry.file}": orphaned manifest entry. Remove it or add the shot to scripts/readme-screenshots.mjs.`,
        );
      }
    }

    if (errors.length > 0) {
      console.error("\nREADME screenshot check failed:");
      for (const error of errors) console.error(`  - ${error}`);
      process.exitCode = 1;
      return;
    }

    console.log("README screenshots are up to date.");
    return;
  }

  mkdirSync(IMG_ROOT, { recursive: true });
  const shots = captured.map(({ shot, capture }) => {
    const file = resolve(IMG_ROOT, shot.file);
    assertInside(IMG_ROOT, file);
    writeFileSync(file, capture.screenshot);
    console.log(
      `  wrote imgs/${shot.file} (${(capture.screenshot.length / 1024).toFixed(0)} kB)`,
    );
    return {
      file: shot.file,
      route: shot.route,
      selector: shot.selector ?? null,
      viewport: shot.viewport ?? VIEWPORT,
      contentHash: capture.fingerprint.contentHash,
      styleHash: capture.fingerprint.styleHash,
      imageSha256: sha256(capture.screenshot),
    };
  });

  const nextManifest = {
    version: 1,
    screenshotDate,
    profile: PROFILE,
    shots,
  };
  writeFileSync(
    MANIFEST_PATH,
    `${JSON.stringify(nextManifest, null, 2)}\n`,
    "utf8",
  );
  console.log(
    `  wrote imgs/readme-screenshots.json (${SHOTS.length} screenshots)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
