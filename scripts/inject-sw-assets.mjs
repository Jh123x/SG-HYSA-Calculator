#!/usr/bin/env node
/**
 * Inject the hashed production assets into the copied service worker.
 *
 * `public/sw.js` is served as-is by Vite, so it cannot know the content hashes
 * of the build output. This runs after `vite build` and replaces the empty
 * placeholder with every JS/CSS asset from `.vite/manifest.json`, letting the
 * installed app load offline on the first visit instead of waiting for a
 * second online visit to warm the cache.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST_PATH = resolve(ROOT, "build/.vite/manifest.json");
const SW_PATH = resolve(ROOT, "build/sw.js");
const PLACEHOLDER = /const BUILD_ASSETS = \[\];[^\n]*/;

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
const assets = new Set();

for (const entry of Object.values(manifest)) {
  if (entry.file) assets.add(`/${entry.file}`);
  for (const css of entry.css ?? []) assets.add(`/${css}`);
  for (const asset of entry.assets ?? []) assets.add(`/${asset}`);
}

const source = readFileSync(SW_PATH, "utf8");
if (!PLACEHOLDER.test(source)) {
  throw new Error(`Missing BUILD_ASSETS placeholder in ${SW_PATH}`);
}

writeFileSync(
  SW_PATH,
  source.replace(
    PLACEHOLDER,
    `const BUILD_ASSETS = ${JSON.stringify([...assets].sort())}; // injected by scripts/inject-sw-assets.mjs`,
  ),
);

console.log(`Service worker precache → ${assets.size} build assets`);
