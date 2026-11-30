import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { WalkthroughPage } from "./WalkthroughPage";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("../hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

vi.mock("../walkthrough/WalkthroughPlayerCard", () => ({
  default: ({ timeline }: { timeline: { flowId: string } }) => (
    <div data-testid="stub-player">player:{timeline.flowId}</div>
  ),
}));

function renderPage(path = "/walkthrough") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WalkthroughPage />
    </MemoryRouter>,
  );
}

describe("WalkthroughPage", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("renders the hero, flow picker and written guide", async () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "See the calculator in action" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Compare EIR and yearly interest" }),
    ).toBeTruthy();
    expect(
      screen.getAllByText(/the best effective rate rises to the top/i).length,
    ).toBeGreaterThan(0);
    expect((await screen.findByTestId("stub-player")).textContent).toContain(
      "player:eir",
    );
  });

  it("loads a flow directly from the query string", async () => {
    renderPage("/walkthrough?flow=history");
    expect(
      await screen.findByRole("heading", { name: "Track historical rates" }),
    ).toBeTruthy();
    expect((await screen.findByTestId("stub-player")).textContent).toContain(
      "player:history",
    );
  });

  it("switches flows and updates the guide", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("button", {
        name: /See the one-step changes that could raise your effective rate/i,
      }),
    );
    expect(
      await screen.findByRole("heading", { name: "Optimize your accounts" }),
    ).toBeTruthy();
    expect((await screen.findByTestId("stub-player")).textContent).toContain(
      "player:optimize",
    );
  });

  it("renders chapters, steps and the transcript", async () => {
    renderPage("/walkthrough?flow=optimize");
    await screen.findByTestId("stub-player");
    expect(screen.getByText("How to use this page")).toBeTruthy();
    expect(screen.getByText("Read the full transcript")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Play chapter 1" }),
    ).toBeTruthy();
  });
});
