#!/usr/bin/env node
/**
 * Shared loader for the walkthrough docs scripts.
 *
 * Flow definitions are TypeScript, so we load them through Vite's SSR module
 * runner (the repo already uses this trick for the optimize table generator).
 * Timelines are plain YAML and are read directly, which also lets the check
 * script verify the exact files that ship to production.
 */

import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";
import { parse as parseYaml } from "yaml";

export const ROOT = resolve(import.meta.dirname, "../..");
const TIMELINE_DIR = resolve(ROOT, "src/walkthrough/timelines");

/** Read every generated timeline, keyed by `<flowId>:<device>`. */
function loadTimelines() {
  let files = [];
  try {
    files = readdirSync(TIMELINE_DIR).filter(
      (file) => file.endsWith(".yaml") || file.endsWith(".yml"),
    );
  } catch {
    return {};
  }

  const timelines = {};
  for (const file of files) {
    const timeline = parseYaml(
      readFileSync(resolve(TIMELINE_DIR, file), "utf8"),
    );
    if (timeline && typeof timeline.flowId === "string") {
      const device = timeline.device === "mobile" ? "mobile" : "desktop";
      timelines[`${timeline.flowId}:${device}`] = timeline;
    }
  }
  return timelines;
}

/**
 * Start Vite, load the TS flow/docs modules, then hand everything to `fn`.
 * The server is always closed, even when `fn` throws.
 */
export async function withWalkthroughModules(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true },
  });

  try {
    const { WALKTHROUGH_FLOWS } = await server.ssrLoadModule(
      "/src/walkthrough/flows.ts",
    );
    const { WALKTHROUGH_DEVICES } = await server.ssrLoadModule(
      "/src/walkthrough/devices.ts",
    );
    const docs = await server.ssrLoadModule("/src/walkthrough/docs.ts");
    return await fn({
      flows: WALKTHROUGH_FLOWS,
      devices: WALKTHROUGH_DEVICES,
      docs,
      timelines: loadTimelines(),
    });
  } finally {
    await server.close();
  }
}

/** Replace the README block between the generated markers. */
export function replaceReadmeBlock(readme, block, startMarker, endMarker) {
  const start = readme.indexOf(startMarker);
  const end = readme.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(
      `README.md is missing the generated walkthrough block. Add ${startMarker} and ${endMarker} where the section should live.`,
    );
  }
  return (
    readme.slice(0, start) +
    block.trimEnd() +
    readme.slice(end + endMarker.length)
  );
}

/** Extract the current generated README block (including markers). */
export function extractReadmeBlock(readme, startMarker, endMarker) {
  const start = readme.indexOf(startMarker);
  const end = readme.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(
      `README.md is missing the generated walkthrough block. Add ${startMarker} and ${endMarker}.`,
    );
  }
  return readme.slice(start, end + endMarker.length);
}
