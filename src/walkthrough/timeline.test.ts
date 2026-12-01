import { describe, expect, it } from "vitest";
import { WALKTHROUGH_FLOWS } from "./flows";
import {
  buildChapters,
  formatRuntime,
  formatTimestamp,
  getTimeline,
  stepFrames,
  totalFrames,
} from "./timeline";

describe("walkthrough timeline helpers", () => {
  it("formats timestamps as m:ss", () => {
    expect(formatTimestamp(0)).toBe("0:00");
    expect(formatTimestamp(4_500)).toBe("0:05");
    expect(formatTimestamp(64_000)).toBe("1:04");
    expect(formatRuntime(46_700)).toBe("0:47");
  });

  it("derives stable chapter frames that sum to the composition length", () => {
    for (const flow of WALKTHROUGH_FLOWS) {
      const timeline = getTimeline(flow.id);
      expect(timeline, `missing timeline for ${flow.id}`).not.toBeNull();
      if (!timeline) continue;

      const chapters = buildChapters(timeline);
      expect(chapters).toHaveLength(flow.steps.length);
      expect(chapters[0].from).toBe(0);
      expect(chapters.reduce((sum, chapter) => sum + chapter.frames, 0)).toBe(
        totalFrames(timeline),
      );
      for (const chapter of chapters) {
        expect(chapter.frames).toBe(stepFrames(chapter.step));
        expect(chapter.frames).toBeGreaterThan(0);
      }
    }
  });

  it("keeps each chapter close to its narration length", () => {
    for (const flow of WALKTHROUGH_FLOWS) {
      const timeline = getTimeline(flow.id);
      if (!timeline) continue;
      for (const step of timeline.steps) {
        const tail = step.durationMs - step.audioDurationMs;
        expect(tail).toBeGreaterThanOrEqual(0);
        expect(tail).toBeLessThanOrEqual(1_500);
      }
    }
  });

  it("keeps timeline captions and step ids in sync with the flows", () => {
    for (const flow of WALKTHROUGH_FLOWS) {
      const timeline = getTimeline(flow.id);
      if (!timeline) continue;
      expect(timeline.flowId).toBe(flow.id);
      expect(timeline.steps.map((step) => step.id)).toEqual(
        flow.steps.map((step) => step.id),
      );
      expect(timeline.steps.map((step) => step.caption)).toEqual(
        flow.steps.map((step) => step.caption),
      );
    }
  });
});
