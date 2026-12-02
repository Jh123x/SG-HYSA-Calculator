import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  default: ({
    timeline,
  }: {
    timeline: { flowId: string; device?: string };
  }) => (
    <div data-testid="stub-player">
      player:{timeline.flowId}:{timeline.device}
    </div>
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
    // jsdom does not implement scrolling; keep deferred scrolls quiet.
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    document.querySelector("main")?.remove();
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    vi.restoreAllMocks();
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
      screen.getAllByText(/best rate sure go to the top/i).length,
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

  it("switches between the desktop and mobile recordings", async () => {
    renderPage("/walkthrough?flow=eir&device=desktop");
    expect(
      (await screen.findByTestId("stub-player")).textContent,
    ).toContain("player:eir:desktop");

    fireEvent.click(screen.getByRole("button", { name: "Mobile" }));

    expect(
      (await screen.findByTestId("stub-player")).textContent,
    ).toContain("player:eir:mobile");
    expect(
      screen.getByText("Recorded on a 390×844 phone with touch enabled."),
    ).toBeTruthy();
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

  it("scrolls the app shell, never the locked document, when a tour is picked", async () => {
    const scrollTo = vi.fn();
    const main = document.createElement("main");
    main.style.overflowY = "auto";
    Object.defineProperty(main, "clientHeight", { configurable: true, value: 800 });
    Object.defineProperty(main, "scrollHeight", { configurable: true, value: 2000 });
    main.scrollTo = scrollTo;
    document.body.appendChild(main);

    // The regression: scrollIntoView() also scrolls the document, which the
    // desktop layout locks, so the header can never be scrolled back into view.
    const scrollIntoView = vi.fn();
    (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView =
      scrollIntoView;
    const documentScroll = vi.mocked(window.scrollTo);
    documentScroll.mockClear();

    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /Historical rates/i }));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(documentScroll).not.toHaveBeenCalled();
    expect(scrollTo).toHaveBeenCalledTimes(1);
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
