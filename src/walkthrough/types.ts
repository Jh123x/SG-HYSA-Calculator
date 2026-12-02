import type { Profile } from "../types/profile";

/** Recording viewport that a flow is captured for. */
export type WalkthroughDevice = "desktop" | "mobile";

/**
 * A single Playwright action that is replayed before a step is captured.
 *
 * Actions are intentionally serializable plain data: the browser app imports
 * the same flow definitions to render the docs, while the capture script
 * replays the actions in a real browser.
 */
type WalkthroughAction =
  | { kind: "goto"; path: string; description: string }
  | { kind: "click"; selector: string; description: string }
  | {
      kind: "hover";
      selector: string;
      /**
       * Optional pointer position inside the element as fractions of its
       * width/height (0–1). Useful for aiming at a chart data point.
       */
      position?: { x: number; y: number };
      description: string;
    }
  | { kind: "fill"; selector: string; value: string; description: string }
  | { kind: "press"; key: string; description: string }
  | { kind: "wait"; ms: number; description: string };

export interface WalkthroughStep {
  /** Stable id used by timelines, transcripts and chapter links. */
  id: string;
  /** Subtitle shown in the video. Keep this under ~100 characters. */
  caption: string;
  /** Spoken narration. Defaults to `caption` when omitted. */
  narration?: string;
  /** Replayed in order before the screenshot is taken. */
  actions?: WalkthroughAction[];
  /** CSS selector to spotlight after the actions run. */
  highlight?: string;
  /** Assert the highlighted element contains this text during capture. */
  expectText?: string;
  /** Optional selector for the cursor when the spotlight is larger. */
  cursorSelector?: string;
  /** Optional cursor position inside the highlight as width/height fractions. */
  cursorPosition?: { x: number; y: number };
  /** Minimum time the frame is held, in milliseconds. */
  holdMs?: number;
}

export interface WalkthroughFlow {
  id: string;
  /** Long title used by the docs and the page heading. */
  title: string;
  /** Short label used in the flow picker and tabs. */
  shortTitle: string;
  /** One sentence shown under the title. */
  tagline: string;
  summary: string;
  /** App route the flow is about (used by links and docs). */
  route: string;
  /** Optional route to begin the recording on, e.g. the tab's parent page. */
  startRoute?: string;
  /** Deterministic profile seeded into localStorage before capture. */
  demoProfile: Profile;
  /**
   * Optional mobile-only step list. When omitted the desktop steps are
   * replayed against the mobile layout, which also acts as an e2e test that
   * every mobile control keeps the same data-walkthrough hook.
   */
  mobileSteps?: WalkthroughStep[];
  /** User-facing "what you'll learn" bullets, rendered on the page and docs. */
  learn: string[];
  /** Practical notes shown after the chapters. */
  tips: string[];
  steps: WalkthroughStep[];
}

export interface WalkthroughTimelineFocus {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WalkthroughTimelineStep {
  id: string;
  caption: string;
  narration: string;
  /** Public URL of the captured screenshot. */
  image: string;
  /** Public URL of the generated narration audio, when available. */
  audio: string | null;
  audioDurationMs: number;
  /** Total time this step is shown in the video. */
  durationMs: number;
  focus: WalkthroughTimelineFocus | null;
  cursor: { x: number; y: number } | null;
  /** Human-readable summary of the replayed actions, for debugging. */
  actionDescription: string;
}

export interface WalkthroughTimeline {
  flowId: string;
  /** Captured viewport; older timelines without this field are desktop. */
  device?: WalkthroughDevice;
  title: string;
  viewport: { width: number; height: number };
  fps: number;
  /** Date-only stamp of the last capture, e.g. "2026-12-01". */
  capturedAt: string;
  steps: WalkthroughTimelineStep[];
  totalDurationMs: number;
}
