#!/usr/bin/env node
/**
 * CI guard for everything the walkthrough feature generates.
 *
 * Verifies:
 *   1. docs/WALKTHROUGH.md matches the encoded flows and timelines,
 *   2. the README walkthrough block matches,
 *   3. every flow has a timeline whose steps, captions and narration match,
 *   4. every screenshot and audio track referenced by a timeline exists,
 *   5. public/sitemap.xml contains exactly the expected routes.
 *
 * Usage: npm run docs:check
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import {
  ROOT,
  extractReadmeBlock,
  withWalkthroughModules,
} from "./walkthrough/harness.mjs";
import { withSiteModules } from "./bank-registry.mjs";

const SITE = "https://hysa.jh123x.com";
const STATIC_ROUTES = [
  "/",
  "/high-yield-savings-account-singapore",
  "/articles",
  "/compare",
  "/changelog",
  "/lookup",
  "/history",
  "/faq",
  "/tiers",
  "/optimize",
  "/walkthrough",
  "/legal",
];
const errors = [];

function fail(message) {
  errors.push(message);
}

function readText(relativePath) {
  const path = resolve(ROOT, relativePath);
  if (!existsSync(path)) {
    fail(`Missing file: ${relativePath}`);
    return null;
  }
  return readFileSync(path, "utf8");
}

function firstDiff(expected, actual) {
  const expectedLines = expected.split("\n");
  const actualLines = actual.split("\n");
  const length = Math.max(expectedLines.length, actualLines.length);
  for (let index = 0; index < length; index += 1) {
    if (expectedLines[index] === actualLines[index]) continue;
    return [
      `  first difference at line ${index + 1}:`,
      `  expected: ${JSON.stringify(expectedLines[index] ?? "<end of file>")}`,
      `  actual:   ${JSON.stringify(actualLines[index] ?? "<end of file>")}`,
    ].join("\n");
  }
  return "  files differ only by trailing whitespace";
}

function publicPathToFile(urlPath) {
  if (typeof urlPath !== "string" || !urlPath.startsWith("/walkthrough/")) {
    return null;
  }
  const path = resolve(ROOT, "public", urlPath.replace(/^\//, ""));
  const publicRoot = resolve(ROOT, "public");
  return path.startsWith(`${publicRoot}${sep}`) ? path : null;
}

function checkTimeline(flow, steps, device, timeline, key) {
  const prefix = `timeline "${key}"`;
  if (!timeline) {
    fail(
      `${prefix}: missing. Run \`npm run walkthrough:capture -- --only=${flow.id} --device=${device.id}\`.`,
    );
    return;
  }

  if (timeline.flowId !== flow.id) fail(`${prefix}: flowId is "${timeline.flowId}"`);
  if (timeline.device !== device.id) {
    fail(`${prefix}: device is "${timeline.device}"`);
  }
  if (timeline.title !== flow.title) fail(`${prefix}: title does not match the flow`);
  if (timeline.fps !== 30) fail(`${prefix}: fps must be 30`);
  if (
    timeline.viewport?.width !== device.viewport.width ||
    timeline.viewport?.height !== device.viewport.height
  ) {
    fail(
      `${prefix}: expected a ${device.viewport.width}×${device.viewport.height} viewport`,
    );
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(timeline.capturedAt ?? "")) {
    fail(`${prefix}: capturedAt must be a YYYY-MM-DD date`);
  }
  if (!Array.isArray(timeline.steps)) {
    fail(`${prefix}: steps must be an array`);
    return;
  }
  if (timeline.steps.length !== steps.length) {
    fail(
      `${prefix}: has ${timeline.steps.length} steps but the flow has ${steps.length}`,
    );
  }

  let sum = 0;
  steps.forEach((step, index) => {
    const recorded = timeline.steps[index];
    if (!recorded) return;
    const stepPrefix = `${prefix} step ${index + 1} (${step.id})`;
    if (recorded.id !== step.id) {
      fail(`${stepPrefix}: id is "${recorded.id}"`);
    }
    if (recorded.caption !== step.caption) {
      fail(`${stepPrefix}: caption is stale`);
    }
    if (recorded.narration !== (step.narration ?? step.caption)) {
      fail(`${stepPrefix}: narration is stale`);
    }
    const expectedAction =
      step.actions && step.actions.length > 0
        ? step.actions.map((action) => action.description).join(" → ")
        : "Show the current screen";
    if (recorded.actionDescription !== expectedAction) {
      fail(`${stepPrefix}: replayed actions are stale`);
    }
    if (!Number.isFinite(recorded.durationMs) || recorded.durationMs < 1_000) {
      fail(`${stepPrefix}: durationMs must be at least 1000`);
    }
    if (
      Number.isFinite(recorded.audioDurationMs) &&
      recorded.audioDurationMs > recorded.durationMs
    ) {
      fail(`${stepPrefix}: audio is longer than the step`);
    }
    if (
      Number.isFinite(recorded.audioDurationMs) &&
      recorded.durationMs - recorded.audioDurationMs > 1_500
    ) {
      fail(`${stepPrefix}: more than 1.5s of silence after the narration`);
    }
    sum += recorded.durationMs;

    for (const key of ["image", "audio"]) {
      const value = recorded[key];
      if (!value) continue;
      const file = publicPathToFile(value);
      if (!file) {
        fail(`${stepPrefix}: ${key} must point into /walkthrough/, got "${value}"`);
        continue;
      }
      if (!existsSync(file) || statSync(file).size === 0) {
        fail(`${stepPrefix}: ${key} file is missing or empty (${value})`);
      }
    }

    if (recorded.focus && typeof recorded.focus !== "object") {
      fail(`${stepPrefix}: focus must be an object or null`);
    }
    if (recorded.cursor) {
      const { x, y } = recorded.cursor;
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        fail(`${stepPrefix}: cursor coordinates must be numbers`);
      }
    }
  });

  if (timeline.totalDurationMs !== sum) {
    fail(`${prefix}: totalDurationMs should be ${sum}, got ${timeline.totalDurationMs}`);
  }

}

function checkSitemap(registry, articles, comparisons) {
  const sitemap = readText("public/sitemap.xml");
  if (!sitemap) return;

  const expected = new Set([
    ...STATIC_ROUTES.map((route) => `${SITE}${route}`),
    ...registry.institutions.map(
      (institution) => `${SITE}${registry.getInstitutionPath(institution)}`,
    ),
    ...registry.institutions.flatMap((institution) =>
      institution.accounts.map((account) => {
        const path = registry.getAccountPath(account.slug);
        return path ? `${SITE}${path}` : "";
      }),
    ).filter(Boolean),
    ...articles.map((article) => `${SITE}/articles/${article.slug}`),
    ...comparisons.map(
      (comparison) => `${SITE}/compare/${comparison.slug}`,
    ),
  ]);
  const actual = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  const actualSet = new Set(actual);

  for (const url of expected) {
    if (!actualSet.has(url)) fail(`sitemap.xml is missing ${url}`);
  }
  const legacyAccountUrls = new Set(
    registry.accountSlugs.map((slug) => `${SITE}/bank/${slug}`),
  );
  for (const url of actualSet) {
    if (legacyAccountUrls.has(url)) {
      fail(`sitemap.xml must not list legacy account URL: ${url}`);
    }
    if (!expected.has(url)) fail(`sitemap.xml has an unexpected route: ${url}`);
  }
  if (actual.length !== actualSet.size) {
    fail("sitemap.xml contains duplicate <loc> entries");
  }
  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sitemap)) {
    fail("sitemap.xml is missing a valid <lastmod> date");
  }
}

const { bankRegistry: registry, articles, comparisons } =
  await withSiteModules((loaded) => loaded);

await withWalkthroughModules(async ({ flows, devices, docs, timelines }) => {
  const docsPath = docs.DOCS_PATH;
  const expectedDocs = docs.renderWalkthroughDocs(flows, timelines);
  const actualDocs = readText(docsPath);
  if (actualDocs !== null && actualDocs !== expectedDocs) {
    fail(
      `${docsPath} is stale. Run \`npm run walkthrough:docs\`.\n${firstDiff(
        expectedDocs,
        actualDocs,
      )}`,
    );
  }

  const readme = readText(docs.README_PATH);
  if (readme !== null) {
    const expectedBlock = docs.renderReadmeSection(flows, timelines);
    const actualBlock = extractReadmeBlock(
      readme,
      docs.README_START_MARKER,
      docs.README_END_MARKER,
    );
    if (actualBlock.trim() !== expectedBlock.trim()) {
      fail(
        `${docs.README_PATH} walkthrough block is stale. Run \`npm run walkthrough:docs\`.\n${firstDiff(
          expectedBlock,
          actualBlock,
        )}`,
      );
    }
  }

  const flowIds = new Set(flows.map((flow) => flow.id));
  for (const flow of flows) {
    const stepLists = [
      { label: "desktop", steps: flow.steps },
      ...(flow.mobileSteps
        ? [{ label: "mobile", steps: flow.mobileSteps }]
        : []),
    ];
    if (!flow.steps || flow.steps.length < 2) {
      fail(`flow "${flow.id}" needs at least two steps`);
      continue;
    }
    for (const { label, steps } of stepLists) {
      const stepIds = new Set();
      for (const step of steps) {
        if (stepIds.has(step.id)) {
          fail(
            `flow "${flow.id}" ${label} has duplicate step id "${step.id}"`,
          );
        }
        stepIds.add(step.id);
        if (!step.caption?.trim()) fail(`flow "${flow.id}" has an empty caption`);
        if (step.caption.length > 120) {
          fail(`flow "${flow.id}" step "${step.id}" caption is too long for a subtitle`);
        }
        for (const action of step.actions ?? []) {
          if (!action.description?.trim()) {
            fail(`flow "${flow.id}" step "${step.id}" action is missing a description`);
          }
          if (action.kind !== "wait" && action.kind !== "press" && !action.selector && !action.path) {
            fail(`flow "${flow.id}" step "${step.id}" action has no selector/path`);
          }
        }
        if (step.highlight && !step.highlight.startsWith("[data-walkthrough=")) {
          fail(
            `flow "${flow.id}" step "${step.id}" highlight should use a [data-walkthrough="..."] selector`,
          );
        }
      }
    }
    if (!STATIC_ROUTES.includes(flow.route)) {
      fail(`flow "${flow.id}" starts on unknown route "${flow.route}"`);
    }
    for (const device of devices) {
      const steps =
        device.id === "mobile" && flow.mobileSteps?.length
          ? flow.mobileSteps
          : flow.steps;
      checkTimeline(
        flow,
        steps,
        device,
        timelines[`${flow.id}:${device.id}`],
        `${flow.id}:${device.id}`,
      );
    }
  }

  for (const [key, timeline] of Object.entries(timelines)) {
    const device = timeline?.device === "mobile" ? "mobile" : "desktop";
    const matchesFlow = flowIds.has(timeline?.flowId);
    const matchesDevice = devices.some((entry) => entry.id === device);
    if (!matchesFlow || !matchesDevice) {
      fail(
        `Orphan timeline "${key}" (from ${timeline?.capturedAt ?? "unknown"}). Delete src/walkthrough/timelines/ or add the flow.`,
      );
    } else if (key !== `${timeline.flowId}:${device}`) {
      fail(
        `timeline "${key}" is mis-keyed; expected "${timeline.flowId}:${device}"`,
      );
    }
  }

  // Catch captured screenshots that are no longer referenced by any timeline.
  const referenced = new Set();
  for (const timeline of Object.values(timelines)) {
    for (const step of timeline?.steps ?? []) {
      if (step.image) referenced.add(resolve(ROOT, "public", step.image.replace(/^\//, "")));
      if (step.audio) referenced.add(resolve(ROOT, "public", step.audio.replace(/^\//, "")));
    }
  }
  const mediaRoot = resolve(ROOT, "public/walkthrough");
  if (existsSync(mediaRoot)) {
    for (const flowDir of readdirSync(mediaRoot)) {
      const dir = resolve(mediaRoot, flowDir);
      for (const file of readdirSync(dir, { recursive: true })) {
        const path = resolve(dir, file);
        if (statSync(path).isFile() && !referenced.has(path)) {
          fail(
            `Unreferenced walkthrough asset: public/walkthrough/${flowDir}/${file}. Re-run the capture or delete it.`,
          );
        }
      }
    }
  }

  checkSitemap(registry, articles, comparisons);
});

if (errors.length > 0) {
  console.error(`\n✗ docs:check failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`- ${error}`);
  console.error("\nFix with `npm run walkthrough:docs` and/or `npm run walkthrough:capture`.\n");
  process.exit(1);
}

console.log("✓ Walkthrough docs, timelines, media and sitemap are in sync.");
