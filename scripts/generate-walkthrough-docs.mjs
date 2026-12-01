#!/usr/bin/env node
/**
 * Regenerate the walkthrough documentation from the encoded flows.
 *
 * Usage:
 *   npm run walkthrough:docs
 *
 * Writes:
 *   docs/WALKTHROUGH.md
 *   README.md (only the block between <!-- walkthrough:start/end -->)
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  ROOT,
  replaceReadmeBlock,
  withWalkthroughModules,
} from "./walkthrough/harness.mjs";

await withWalkthroughModules(({ flows, docs, timelines }) => {
  const markdown = docs.renderWalkthroughDocs(flows, timelines);
  const readmeBlock = docs.renderReadmeSection(flows, timelines);

  const docsPath = resolve(ROOT, docs.DOCS_PATH);
  mkdirSync(dirname(docsPath), { recursive: true });
  writeFileSync(docsPath, markdown, "utf8");

  const readmePath = resolve(ROOT, docs.README_PATH);
  const readme = readFileSync(readmePath, "utf8");
  const nextReadme = replaceReadmeBlock(
    readme,
    readmeBlock,
    docs.README_START_MARKER,
    docs.README_END_MARKER,
  );
  writeFileSync(readmePath, nextReadme, "utf8");

  console.log(
    `Wrote ${docs.DOCS_PATH} and the README block (${flows.length} flows).`,
  );
});
