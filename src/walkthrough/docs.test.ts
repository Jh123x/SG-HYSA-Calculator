import { describe, expect, it } from "vitest";
import { WALKTHROUGH_DEVICES } from "./devices";
import { renderReadmeSection, renderWalkthroughDocs } from "./docs";
import { WALKTHROUGH_FLOWS, getWalkthroughSteps } from "./flows";
import { getTimeline, timelineKey } from "./timeline";

const timelines = Object.fromEntries(
  WALKTHROUGH_FLOWS.flatMap((flow) =>
    WALKTHROUGH_DEVICES.map((device) => [
      timelineKey(flow.id, device.id),
      getTimeline(flow.id, device.id),
    ]),
  ),
);

describe("generated walkthrough docs", () => {
  it("includes every flow, chapter and tip", () => {
    const docs = renderWalkthroughDocs(WALKTHROUGH_FLOWS, timelines);
    expect(docs).toContain("AUTO-GENERATED FILE");
    for (const flow of WALKTHROUGH_FLOWS) {
      expect(docs).toContain(flow.title);
      expect(docs).toContain(flow.summary);
      for (const device of WALKTHROUGH_DEVICES) {
        for (const step of getWalkthroughSteps(flow, device.id)) {
          expect(docs).toContain(step.caption);
        }
        expect(docs).toContain(`### Chapters — ${device.label.toLowerCase()}`);
      }
      for (const tip of flow.tips) expect(docs).toContain(tip);
      expect(docs).toContain(
        `#${flow.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")}`,
      );
    }
    expect(docs).not.toContain("undefined");
    expect(docs).not.toContain("NaN");
  });

  it("renders the README excerpt with markers and flow links", () => {
    const section = renderReadmeSection(WALKTHROUGH_FLOWS, timelines);
    expect(section).toContain("<!-- walkthrough:start -->");
    expect(section).toContain("<!-- walkthrough:end -->");
    expect(section).toContain("docs/WALKTHROUGH.md");
    for (const flow of WALKTHROUGH_FLOWS) {
      expect(section).toContain(`walkthrough?flow=${flow.id}`);
    }
  });
});
