import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { WatchWalkthroughButton } from "./WatchWalkthroughButton";

describe("WatchWalkthroughButton", () => {
  it("links to the matching walkthrough", () => {
    render(
      <MemoryRouter>
        <WatchWalkthroughButton flowId="history" />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", {
      name: "Watch the Historical rates walkthrough",
    });
    expect(link.getAttribute("href")).toBe("/walkthrough?flow=history");
    expect(link.textContent).toContain("Stuck? Watch walkthrough");
  });

  it("uses the short label in compact mode", () => {
    render(
      <MemoryRouter>
        <WatchWalkthroughButton flowId="optimize" compact />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", {
      name: "Watch the Optimize walkthrough",
    });
    expect(link.textContent).toContain("Watch");
  });
});
