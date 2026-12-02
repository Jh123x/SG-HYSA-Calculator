import { describe, expect, it } from "vitest";
import { WALKTHROUGH_FLOWS, getWalkthroughSteps } from "./flows";

describe("walkthrough flow definitions", () => {
  it("has unique flow ids", () => {
    const ids = WALKTHROUGH_FLOWS.map((flow) => flow.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const flow of WALKTHROUGH_FLOWS) {
    describe(`flow: ${flow.id}`, () => {
      it("has the metadata the page and docs need", () => {
        expect(flow.title.length).toBeGreaterThan(0);
        expect(flow.shortTitle.length).toBeGreaterThan(0);
        expect(flow.tagline.length).toBeGreaterThan(0);
        expect(flow.summary.length).toBeGreaterThan(0);
        expect(flow.learn.length).toBeGreaterThan(0);
        expect(flow.tips.length).toBeGreaterThan(0);
        expect(flow.route.startsWith("/")).toBe(true);
      });

      it("has unique, caption-sized steps with narration", () => {
        expect(flow.steps.length).toBeGreaterThan(1);
        const ids = new Set<string>();
        for (const step of flow.steps) {
          expect(step.id.length).toBeGreaterThan(0);
          expect(ids.has(step.id)).toBe(false);
          ids.add(step.id);
          expect(step.caption.length).toBeGreaterThan(0);
          expect(step.caption.length).toBeLessThanOrEqual(120);
          expect((step.narration ?? step.caption).length).toBeGreaterThan(0);
        }
      });

      it("uses stable data-walkthrough selectors for highlights", () => {
        for (const device of ["desktop", "mobile"] as const) {
          for (const step of getWalkthroughSteps(flow, device)) {
            if (step.highlight) {
              expect(step.highlight).toContain("data-walkthrough");
            }
            if (step.cursorSelector) {
              expect(step.cursorSelector).toContain("data-walkthrough");
            }
            for (const action of step.actions ?? []) {
              if ("selector" in action) {
                expect(action.selector).toContain("data-walkthrough");
              }
            }
          }
        }
      });

      it("falls back to the shared steps when no mobile override exists", () => {
        expect(getWalkthroughSteps(flow, "desktop")).toBe(flow.steps);
        if (!flow.mobileSteps) {
          expect(getWalkthroughSteps(flow, "mobile")).toBe(flow.steps);
        }
      });

      it("starts with a sensible orientation", () => {
        if (flow.id === "history") {
          expect(flow.steps[0].highlight).toContain("nav-history");
          expect(flow.steps[0].actions?.[0]?.kind).toBe("hover");
        } else {
          expect(flow.steps[0].highlight).toBeUndefined();
        }
        if (flow.startRoute) expect(flow.startRoute.startsWith("/")).toBe(true);
      });
    });
  }
});
