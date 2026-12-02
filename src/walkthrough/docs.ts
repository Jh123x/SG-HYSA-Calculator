import { buildChapters, formatRuntime, formatTimestamp, timelineKey } from "./timeline";
import { WALKTHROUGH_DEVICES } from "./devices";
import { getWalkthroughSteps } from "./flows";
import type { WalkthroughFlow, WalkthroughTimeline } from "./types";

export const README_START_MARKER = "<!-- walkthrough:start -->";
export const README_END_MARKER = "<!-- walkthrough:end -->";

export const DOCS_PATH = "docs/WALKTHROUGH.md";
export const README_PATH = "README.md";

const SITE_URL = "https://hysa.jh123x.com";

type TimelineMap = Record<string, WalkthroughTimeline | null | undefined>;

function escapeCell(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

function anchor(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function runtime(timeline: WalkthroughTimeline | null | undefined): string {
  return timeline ? formatRuntime(timeline.totalDurationMs) : "—";
}

/** Markdown summary of one viewport's recording. */
function recordingSummary(
  flow: WalkthroughFlow,
  timelines: TimelineMap,
  deviceId: "desktop" | "mobile",
): string {
  const timeline = timelines[timelineKey(flow.id, deviceId)];
  if (!timeline) return "—";
  const chapters = getWalkthroughSteps(flow, deviceId).length;
  return `${chapters} chapters · ${runtime(timeline)}`;
}

/** Markdown table of the flows, shared by the docs and the README excerpt. */
function flowTable(
  flows: WalkthroughFlow[],
  timelines: TimelineMap,
  linkToDocs: boolean,
): string[] {
  const lines = [
    "| Flow | Route | Desktop | Mobile |",
    "| --- | --- | --- | --- |",
  ];
  for (const flow of flows) {
    const name = linkToDocs
      ? `[${escapeCell(flow.title)}](#${anchor(flow.title)})`
      : `[${escapeCell(flow.shortTitle)}](${SITE_URL}/walkthrough?flow=${flow.id})`;
    const route = `\`${flow.route}\``;
    lines.push(
      `| ${name} | ${route} | ${recordingSummary(flow, timelines, "desktop")} | ${recordingSummary(flow, timelines, "mobile")} |`,
    );
  }
  return lines;
}

/**
 * Render the full developer-facing walkthrough documentation.
 *
 * Pure function: the browser page uses the same flow data directly, while CI
 * regenerates this markdown to prove that the checked-in docs still match the
 * encoded flows and captured timelines.
 */
export function renderWalkthroughDocs(
  flows: WalkthroughFlow[],
  timelines: TimelineMap = {},
): string {
  const lines: string[] = [
    "<!-- AUTO-GENERATED FILE. Run `npm run walkthrough:docs` instead of editing. -->",
    "",
    "# Walkthrough demos",
    "",
    "The [`/walkthrough`](" + SITE_URL + "/walkthrough) page plays short, narrated",
    "product tours of the calculator. Each tour is encoded as plain data in",
    "`src/walkthrough/flows.ts`, replayed with Playwright against the real app,",
    "narrated in Singlish with neural text-to-speech, and composed in the browser with",
    "Remotion's [`<Player>`](https://www.remotion.dev/docs/player).",
    "",
    "Everything on this page is generated from the flow definitions, so the",
    "written docs, the on-page documentation, the screenshots and the CI check",
    "cannot drift apart.",
    "",
    "## Flows",
    "",
    ...flowTable(flows, timelines, true),
    "",
  ];

  for (const flow of flows) {
    lines.push(`## ${flow.title}`, "");
    lines.push(
      `**Route:** [\`${flow.route}\`](${SITE_URL}${flow.route === "/" ? "" : flow.route})`,
    );
    lines.push("");
    for (const device of WALKTHROUGH_DEVICES) {
      const timeline = timelines[timelineKey(flow.id, device.id)];
      lines.push(
        `**${device.label}:** ${recordingSummary(flow, timelines, device.id)}${timeline ? ` · captured ${timeline.capturedAt}` : ""}`,
      );
    }
    lines.push("");
    lines.push(flow.summary, "");
    lines.push("**What you'll learn**", "");
    for (const item of flow.learn) lines.push(`- ${item}`);
    for (const device of WALKTHROUGH_DEVICES) {
      const timeline = timelines[timelineKey(flow.id, device.id)];
      const chapters = timeline ? buildChapters(timeline) : [];
      const steps = getWalkthroughSteps(flow, device.id);
      lines.push("", `### Chapters — ${device.label.toLowerCase()}`, "");
      lines.push("| # | Time | Chapter |", "| --- | --- | --- |");
      steps.forEach((step, index) => {
        const time =
          chapters.length > 0
            ? `\`${formatTimestamp(chapters[index].startMs)}\``
            : "—";
        lines.push(
          `| ${index + 1} | ${time} | ${escapeCell(step.caption)} |`,
        );
      });
    }
    lines.push("", "**Good to know**", "");
    for (const tip of flow.tips) lines.push(`- ${tip}`);
    lines.push("");
  }

  lines.push(
    "## How the demos are made",
    "",
    "1. **Encode the flow** in `src/walkthrough/flows.ts`: each step has a caption,",
    "   optional narration, optional Playwright actions and a selector to spotlight.",
    "2. **Capture** with `npm run walkthrough:capture`. The script starts Vite,",
    "   seeds the demo profile into `localStorage`, replays every action in",
    "   headless Chrome at 1440×900 and 390×844, and writes one screenshot per",
    "   step plus a TTS track for each viewport.",
    "3. **Compose** in the browser: the `/walkthrough` page reads the generated",
    "   timeline YAML and plays it through Remotion's `<Player>` with a",
    "   spotlight, synthetic cursor, captions and per-step audio.",
    "4. **Regenerate docs** with `npm run walkthrough:docs` and verify everything",
    "   with `npm run docs:check` (also run in CI).",
    "",
    "### Commands",
    "",
    "```bash",
    "npm run walkthrough:capture            # desktop + mobile screenshots, TTS, timelines",
    "npm run walkthrough:capture -- --device=mobile --only=eir  # one mobile flow",
    "npm run walkthrough:docs               # rewrite docs/WALKTHROUGH.md + README block",
    "npm run docs:check                     # CI: docs, timelines, media and sitemap",
    "```",
    "",
    "### Requirements",
    "",
    "- **Playwright** browser (local Chrome is auto-detected; run",
    "  `npx playwright install chromium` in CI).",
    "- **Text-to-speech**: neural Edge TTS by default (`en-SG-LunaNeural`, no",
    "  API key). Set `WALKTHROUGH_TTS_VOICE` to pick another Edge voice, or",
    "  `WALKTHROUGH_TTS_PROVIDER=system` to use macOS `say` / Linux `espeak-ng`.",
    "  A silent track is the final fallback.",
    "- **Assets** live in `public/walkthrough/<flow>[-mobile]/` and are committed",
    "  so the production site works without a build-time browser.",
    "- **Mobile capture is the e2e test**: the phone steps replay against the",
    "  mobile layout, so a missing control fails `npm run walkthrough:capture`",
    "",
    "## Adding a flow",
    "",
    "1. Append a `WalkthroughFlow` to `WALKTHROUGH_FLOWS` in `src/walkthrough/flows.ts`.",
    "2. Add `data-walkthrough=\"...\"` hooks to any new UI you need to click or highlight.",
    "3. Run `npm run walkthrough:capture` (or `-- --only=<id>`) and",
    "   `npm run walkthrough:docs`.",
    "4. Run `npm run docs:check` and the test suite.",
    "",
  );

  return `${lines.join("\n").trimEnd()}\n`;
}

/**
 * Render the README excerpt between the marker comments.
 *
 * Kept short on purpose: the README links to the full generated docs instead
 * of duplicating every chapter.
 */
export function renderReadmeSection(
  flows: WalkthroughFlow[],
  timelines: TimelineMap = {},
): string {
  const lines: string[] = [
    README_START_MARKER,
    "### Walkthrough demos",
    "",
    "Singlish-narrated, captioned product tours for the main flows are available at",
    `[hysa.jh123x.com/walkthrough](${SITE_URL}/walkthrough). They are generated from`,
    "the encoded flows in `src/walkthrough/flows.ts` using Playwright, local TTS",
    "and a Remotion player.",
    "",
    ...flowTable(flows, timelines, false),
    "",
    `See [\`${DOCS_PATH}\`](${DOCS_PATH}) for the full chapter list and the`,
    "capture/regeneration workflow. Run `npm run docs:check` after changing a",
    "flow — CI fails when the generated docs or media timelines are stale.",
    README_END_MARKER,
  ];
  return `${lines.join("\n")}\n`;
}
