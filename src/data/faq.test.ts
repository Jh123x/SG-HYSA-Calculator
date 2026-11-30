import { describe, expect, it } from "vitest";
import { FULL_FAQ } from "./faq";
import { WALKTHROUGH_FLOWS } from "../walkthrough/flows";

describe("FAQ walkthrough links", () => {
  const flowIds = new Set(WALKTHROUGH_FLOWS.map((flow) => flow.id));

  it("only points at real walkthrough flows", () => {
    for (const entry of FULL_FAQ) {
      const ids = entry.walkthroughs ?? [];
      expect(new Set(ids).size, entry.question).toBe(ids.length);
      for (const id of ids) {
        expect(flowIds.has(id), `${entry.question} -> ${id}`).toBe(true);
      }
    }
  });

  it("covers every walkthrough flow", () => {
    const linked = new Set(
      FULL_FAQ.flatMap((entry) => entry.walkthroughs ?? []),
    );
    for (const flow of WALKTHROUGH_FLOWS) {
      expect(linked.has(flow.id), `no FAQ links to ${flow.id}`).toBe(true);
    }
  });
});
