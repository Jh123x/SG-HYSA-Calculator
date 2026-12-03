#!/usr/bin/env node
/**
 * Replay the encoded walkthrough flows in a real browser and capture assets.
 *
 * For every step this script:
 *   1. replays the encoded Playwright actions,
 *   2. scrolls the highlighted element into view,
 *   3. takes a viewport screenshot,
 *   4. synthesizes the narration with local TTS,
 *   5. records the spotlight rectangle and cursor position.
 *
 * Every flow is captured twice — once at 1440×900 and once at 390×844 with
 * touch emulation — so the walkthrough page can toggle between desktop and
 * mobile. Replaying the mobile steps is also our end-to-end test for the phone
 * layout: a missing control fails the capture.
 *
 * Usage:
 *   npm run walkthrough:capture
 *   npm run walkthrough:capture -- --only=eir
 *   npm run walkthrough:capture -- --only=eir --device=mobile
 *
 * The generated files are committed:
 *   public/walkthrough/<flow>/step-XX-<id>.webp          (desktop)
 *   public/walkthrough/<flow>-mobile/step-XX-<id>.webp   (mobile)
 *   public/walkthrough/<flow>[-mobile]/audio/<step>.<ext>
 *   src/walkthrough/timelines/<flow>[-mobile].yaml
 */

import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { stringify as stringifyYaml } from "yaml";
import { synthesize, ttsEngine } from "./tts.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PUBLIC_ROOT = resolve(ROOT, "public/walkthrough");
const TIMELINE_ROOT = resolve(ROOT, "src/walkthrough/timelines");
const STORE_KEY = "current_profile";
const PRIORITIES_KEY = "optimize_action_priorities";

const args = process.argv.slice(2);
const onlyArg = args.find((arg) => arg.startsWith("--only="));
const only = onlyArg
  ? onlyArg
      .slice("--only=".length)
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
  : null;
const deviceArg = args.find(
  (arg) =>
    arg.startsWith("--device=") || arg.startsWith("--devices="),
);
const onlyDevices = deviceArg
  ? deviceArg
      .slice(deviceArg.indexOf("=") + 1)
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
  : null;
const portArg = args.find((arg) => arg.startsWith("--port="));
const PORT = Number(
  (portArg ? portArg.slice("--port=".length) : null) ??
    process.env.WALKTHROUGH_PORT ??
    4178,
);

process.on("unhandledRejection", (error) => {
  console.error(error);
  process.exitCode = 1;
});

function localDate() {
  return new Date().toLocaleDateString("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function assertInside(parent, child) {
  const root = `${parent}${sep}`;
  if (!child.startsWith(root)) {
    throw new Error(`Refusing to write outside ${parent}: ${child}`);
  }
}

async function launchBrowser() {
  const channel = process.env.WALKTHROUGH_BROWSER;
  if (channel) {
    return chromium.launch({ channel, headless: true });
  }
  try {
    // CI installs the bundled Chromium.
    return await chromium.launch({ headless: true });
  } catch {
    // Local dev usually has Google Chrome but no Playwright browser.
    return chromium.launch({ channel: "chrome", headless: true });
  }
}

async function settle(page, ms = 500) {
  await page.waitForTimeout(ms);
}

async function runAction(page, base, action, flowId, stepId) {
  const label = `${flowId}/${stepId}: ${action.description}`;
  try {
    switch (action.kind) {
      case "goto": {
        await page.goto(new URL(action.path, base).href, {
          waitUntil: "domcontentloaded",
        });
        await page.waitForSelector("header", { timeout: 15_000 });
        await settle(page, 900);
        break;
      }
      case "click": {
        const locator = page.locator(action.selector).first();
        await locator.waitFor({ state: "visible", timeout: 15_000 });
        await locator.click();
        await settle(page, 650);
        break;
      }
      case "hover": {
        const locator = page.locator(action.selector).first();
        await locator.waitFor({ state: "visible", timeout: 15_000 });
        let position;
        if (action.position) {
          const box = await locator.boundingBox();
          if (box) {
            position = {
              x: Math.round(box.width * action.position.x),
              y: Math.round(box.height * action.position.y),
            };
          }
        }
        // The chart tooltip positions itself on the first pointermove after
        // opening. Move to the element centre first so the second move (to the
        // requested fraction) updates the tooltip anchor instead of leaving it
        // pinned at the viewport origin.
        await locator.hover();
        if (position) {
          await locator.hover({ position });
        }
        await settle(page, 500);
        break;
      }
      case "fill": {
        const locator = page.locator(action.selector).first();
        await locator.waitFor({ state: "visible", timeout: 15_000 });
        await locator.fill(action.value);
        await locator.press("Tab");
        await settle(page, 650);
        break;
      }
      case "press": {
        await page.keyboard.press(action.key);
        await settle(page, 450);
        break;
      }
      case "wait": {
        await settle(page, action.ms);
        break;
      }
      default:
        throw new Error(`Unknown action kind: ${action.kind}`);
    }
  } catch (error) {
    throw new Error(`Failed action — ${label}\\n${error.message}`);
  }
}

function cursorForFocus(box, viewport) {
  if (!box) return null;
  if (
    box.width >= viewport.width * 0.9 &&
    box.height >= viewport.height * 0.9
  ) {
    return { x: viewport.width / 2, y: viewport.height / 2 };
  }

  // Full-width highlights (mobile cards, inputs, charts) have no room to the
  // side, so point inside the element instead of clamping to the edge.
  if (box.width >= viewport.width * 0.6) {
    return {
      x: Math.max(
        8,
        Math.min(viewport.width - 8, box.x + box.width * 0.8),
      ),
      y: Math.max(
        8,
        Math.min(viewport.height - 8, box.y + box.height / 2),
      ),
    };
  }

  const gap = 18;
  let x = box.x + box.width + gap;
  if (x > viewport.width - 10) x = box.x - gap;
  return {
    x: Math.max(8, Math.min(viewport.width - 8, x)),
    y: Math.max(
      8,
      Math.min(viewport.height - 8, box.y + box.height / 2),
    ),
  };
}

function clampBox(box, viewport) {
  if (!box) return null;
  const x = Math.max(0, Math.min(box.x, viewport.width - 1));
  const y = Math.max(0, Math.min(box.y, viewport.height - 1));
  return {
    x,
    y,
    width: Math.max(1, Math.min(box.width, viewport.width - x)),
    height: Math.max(1, Math.min(box.height, viewport.height - y)),
  };
}

async function captureFlow(browser, base, flow, device, flowSteps) {
  const slug =
    device.id === "desktop" ? flow.id : `${flow.id}-${device.id}`;
  const flowPublic = resolve(PUBLIC_ROOT, slug);
  const audioDir = resolve(flowPublic, "audio");
  const timelinePath = resolve(TIMELINE_ROOT, `${slug}.yaml`);

  assertInside(PUBLIC_ROOT, flowPublic);
  assertInside(TIMELINE_ROOT, timelinePath);

  rmSync(flowPublic, { recursive: true, force: true });
  mkdirSync(audioDir, { recursive: true });
  rmSync(timelinePath, { force: true });

  const context = await browser.newContext({
    viewport: device.viewport,
    deviceScaleFactor: device.deviceScaleFactor,
    isMobile: device.isMobile,
    hasTouch: device.hasTouch,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-SG",
    timezoneId: "Asia/Singapore",
  });

  await context.addInitScript(
    ({ storeKey, prioritiesKey, profile }) => {
      localStorage.setItem(storeKey, JSON.stringify(profile));
      localStorage.removeItem(prioritiesKey);

      // Disable decorative motion and caret flicker so screenshots are stable.
      const apply = () => {
        const style = document.createElement("style");
        style.textContent = `
          *, *::before, *::after {
            animation-duration: 0s !important;
            animation-delay: 0s !important;
            transition-duration: 0s !important;
            caret-color: transparent !important;
            scroll-behavior: auto !important;
          }
        `;
        document.head.appendChild(style);
      };
      if (document.head) apply();
      else document.addEventListener("DOMContentLoaded", apply, { once: true });
    },
    { storeKey: STORE_KEY, prioritiesKey: PRIORITIES_KEY, profile: flow.demoProfile },
  );

  const page = await context.newPage();

  await page.goto(new URL(flow.startRoute ?? flow.route, base).href, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("header", { timeout: 20_000 });
  await settle(page, 1_200);

  const steps = [];
  let previousCursor = null;

  for (let index = 0; index < flowSteps.length; index += 1) {
    const step = flowSteps[index];
    const stepNumber = String(index + 1).padStart(2, "0");

    // Hover actions are deferred until the target is scrolled into view so
    // the resulting tooltip is anchored inside the captured viewport.
    const hoverActions = (step.actions ?? []).filter(
      (action) => action.kind === "hover",
    );
    for (const action of step.actions ?? []) {
      if (action.kind === "hover") continue;
      await runAction(page, base, action, flow.id, step.id);
    }

    let focus = null;
    let highlightLocator = null;
    if (step.highlight) {
      highlightLocator = page.locator(step.highlight).first();
      await highlightLocator.waitFor({ state: "visible", timeout: 15_000 });
      await highlightLocator.scrollIntoViewIfNeeded();
      await settle(page, 350);

      if (step.expectText) {
        const text = (await highlightLocator.innerText())
          .replace(/\s+/g, " ")
          .trim();
        if (!text.includes(step.expectText)) {
          throw new Error(
            `${flow.id}/${step.id}: highlight matched "${text}" but expected it to contain "${step.expectText}"`,
          );
        }
      }
    }

    for (const action of hoverActions) {
      await runAction(page, base, action, flow.id, step.id);
    }

    if (highlightLocator) {
      focus = clampBox(await highlightLocator.boundingBox(), device.viewport);
    }

    const imageName = `step-${stepNumber}-${step.id}.webp`;
    const imagePath = resolve(flowPublic, imageName);
    assertInside(flowPublic, imagePath);
    await page.screenshot({
      path: imagePath,
      type: "webp",
      quality: 82,
      animations: "disabled",
      caret: "hide",
    });

    const narration = step.narration ?? step.caption;
    const audio = await synthesize({
      text: narration,
      outDir: audioDir,
      id: step.id,
    });
    const durationMs = Math.min(
      16_000,
      Math.max(step.holdMs ?? 2_200, audio.durationMs + 400, 1_800),
    );

    let cursor = focus ? cursorForFocus(focus, device.viewport) : previousCursor;
    if (step.cursorSelector) {
      const cursorLocator = page.locator(step.cursorSelector).first();
      await cursorLocator.waitFor({ state: "visible", timeout: 15_000 });
      const cursorBox = clampBox(
        await cursorLocator.boundingBox(),
        device.viewport,
      );
      if (cursorBox) {
        cursor = {
          x: cursorBox.x + cursorBox.width / 2,
          y: cursorBox.y + cursorBox.height / 2,
        };
      }
    }
    if (step.cursorPosition && focus) {
      cursor = {
        x: focus.x + focus.width * step.cursorPosition.x,
        y: focus.y + focus.height * step.cursorPosition.y,
      };
    }
    if (cursor) previousCursor = cursor;

    steps.push({
      id: step.id,
      caption: step.caption,
      narration,
      image: `/walkthrough/${slug}/${imageName}`,
      audio: `/walkthrough/${slug}/audio/${audio.fileName}`,
      audioDurationMs: audio.durationMs,
      durationMs,
      focus,
      cursor,
      actionDescription:
        step.actions && step.actions.length > 0
          ? step.actions.map((action) => action.description).join(" → ")
          : "Show the current screen",
    });

    console.log(
      `  ${slug} ${stepNumber}/${String(flowSteps.length).padStart(2, "0")}  ${step.id}  ${(durationMs / 1000).toFixed(1)}s  ${audio.engine}`,
    );
  }

  await page.close();
  await context.close();

  const totalDurationMs = steps.reduce((sum, step) => sum + step.durationMs, 0);
  const timeline = {
    flowId: flow.id,
    device: device.id,
    title: flow.title,
    viewport: device.viewport,
    fps: 30,
    capturedAt: localDate(),
    steps,
    totalDurationMs,
  };

  mkdirSync(TIMELINE_ROOT, { recursive: true });
  writeFileSync(timelinePath, stringifyYaml(timeline, { lineWidth: 0 }), "utf8");
  console.log(
    `  wrote ${flowSteps.length} steps, ${(totalDurationMs / 1000).toFixed(1)}s → ${timelinePath.replace(`${ROOT}/`, "")}`,
  );
}

async function main() {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    server: { port: PORT, strictPort: true },
  });
  await server.listen();

  const { WALKTHROUGH_FLOWS, getWalkthroughSteps } =
    await server.ssrLoadModule("/src/walkthrough/flows.ts");
  const { WALKTHROUGH_DEVICES } = await server.ssrLoadModule(
    "/src/walkthrough/devices.ts",
  );
  const flows = only
    ? WALKTHROUGH_FLOWS.filter((flow) => only.includes(flow.id))
    : WALKTHROUGH_FLOWS;
  const devices = onlyDevices
    ? WALKTHROUGH_DEVICES.filter((device) =>
        onlyDevices.includes(device.id),
      )
    : WALKTHROUGH_DEVICES;

  if (flows.length === 0) {
    throw new Error(`No matching flows. Available: ${WALKTHROUGH_FLOWS.map((f) => f.id).join(", ")}`);
  }
  if (devices.length === 0) {
    throw new Error(
      `No matching devices. Available: ${WALKTHROUGH_DEVICES.map((d) => d.id).join(", ")}`,
    );
  }

  const base =
    server.resolvedUrls?.local?.[0] ??
    `http://localhost:${PORT}/`;

  console.log(`Walkthrough capture → ${base}`);
  console.log(`TTS engine: ${ttsEngine()}`);
  console.log(
    `Devices: ${devices.map((device) => `${device.label} (${device.viewport.width}×${device.viewport.height})`).join(", ")}`,
  );

  const browser = await launchBrowser();
  try {
    for (const flow of flows) {
      for (const device of devices) {
        await captureFlow(
          browser,
          base,
          flow,
          device,
          getWalkthroughSteps(flow, device.id),
        );
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }

  console.log("Done. Run `npm run walkthrough:docs` to refresh generated docs.");
}

main()
  .then(() => {
    // Some TTS transports keep sockets open after the work is done; exit
    // explicitly so CI does not wait for the event loop to drain.
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
