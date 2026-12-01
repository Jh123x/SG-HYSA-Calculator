import { describe, expect, it } from "vitest";
import { renderReadmeSection, renderWalkthroughDocs } from "./docs";
import { WALKTHROUGH_FLOWS } from "./flows";
import { getTimeline } from "./timeline";

const timelines = Object.fromEntries(
  WALKTHROUGH_FLOWS.map((flow) => [flow.id, getTimeline(flow.id)]),
);

describe("generated walkthrough docs", () => {
  it("includes every flow, chapter and tip", () => {
    const docs = renderWalkthroughDocs(WALKTHROUGH_FLOWS, timelines);
    expect(docs).toContain("AUTO-GENERATED FILE");
    for (const flow of WALKTHROUGH_FLOWS) {
      expect(docs).toContain(flow.title);
      expect(docs).toContain(flow.summary);
      for (const step of flow.steps) expect(docs).toContain(step.caption);
      for (const tip of flow.tips) expect(docs).toContain(tip);
      expect(docs).toContain(`#${flow.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")}`);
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
