import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { CurrentRatesTab } from "./CurrentRatesTab";
import { ShareSummaryContext } from "@/Components/ShareSummaryContext";
import { shareSummaryForProfile } from "@/logic/shareSummary";
import { NewProfile, type Profile } from "@/types/profile";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const profile = NewProfile({ Savings: 50000 });

beforeEach(() => {
  // Freeze before OCBC's 1 Dec 2026 change so the future node is stable.
  vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

function renderTab(p: Profile = profile) {
  return render(
    <MemoryRouter>
      <CurrentRatesTab profile={p} />
    </MemoryRouter>,
  );
}

/**
 * The chart is lazy so the page can paint first. It only mounts after
 * `useInView` fires and the dynamic import of the chart chunk resolves, which
 * on a cold, contended CI runner can take several seconds — well past
 * `waitFor`'s 1s default. Waiting on the default made the snapshot tests fail
 * intermittently with "expected null not to be null".
 */
const CHART_MOUNT_TIMEOUT = 15_000;

async function waitForChart(): Promise<void> {
  await waitFor(
    () =>
      expect(
        document.querySelector('[data-walkthrough="interest-graph"]'),
      ).not.toBeNull(),
    { timeout: CHART_MOUNT_TIMEOUT },
  );
}

describe("CurrentRatesTab desktop", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("should match snapshot", async () => {
    const { asFragment } = renderTab();
    // Wait for the chart so the snapshot covers the rendered chart rather
    // than the fallback.
    await waitForChart();
    expect(asFragment()).toMatchSnapshot();
  }, CHART_MOUNT_TIMEOUT * 2);

  it("renders exactly one page heading", () => {
    const { container } = renderTab();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("renders current and announced future rates as separate nodes", () => {
    renderTab();
    expect(screen.getAllByText("OCBC 360 (Current)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("OCBC 360 (2026/12)").length).toBeGreaterThan(0);
  });

  it("offers Optimize with the current best rate", () => {
    renderTab();
    expect(
      screen.getByRole("button", { name: /Optimize my rate/ }),
    ).toBeTruthy();
    expect(screen.getByText(/Your current best is/)).toBeTruthy();
  });

  it("shows MAS licence tiers on bank cards and flags non-banks", () => {
    const { container } = renderTab();
    expect(screen.getAllByLabelText("MAS licence tier: Local Bank").length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText("MAS licence tier: Qualifying Full Bank").length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText("MAS licence tier: Full Bank").length).toBeGreaterThan(0);

    const cards = container.querySelector('[data-walkthrough="rate-cards"]') as HTMLElement;
    const bankCards = cards.querySelectorAll(".MuiCard-root");
    expect(bankCards.length).toBeGreaterThan(0);
    for (const card of bankCards) {
      expect(
        card.querySelector(
          '[aria-label^="MAS licence tier:"], [aria-label="Not a bank"]',
        ),
      ).not.toBeNull();
    }

    const chocolateCard = within(cards).getByText("Chocolate Finance").closest(".MuiCard-root");
    expect(chocolateCard).not.toBeNull();
    expect(
      within(chocolateCard as HTMLElement).queryByLabelText(/^MAS licence tier:/),
    ).toBeNull();
    expect(
      within(chocolateCard as HTMLElement).getByLabelText("Not a bank"),
    ).toBeTruthy();
  });

  it("shows Set age for age-dependent accounts when age is blank", () => {
    renderTab();
    expect(screen.getAllByText("Set age").length).toBeGreaterThan(0);
  });

  it("does not show Set age once an age is entered", () => {
    renderTab(NewProfile({ ...profile, Age: 30 }));
    expect(screen.queryByText("Set age")).toBeNull();
  });

  it("does not rank age-dependent accounts as the current best", () => {
    renderTab();
    const cta = screen.getByText(/Your current best is/);
    expect(cta.textContent).not.toMatch(/CIMB|DBS Multiplier|Citi/);
  });
});

describe("CurrentRatesTab mobile", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  });

  it("should match snapshot", async () => {
    const { asFragment } = renderTab();
    // Wait for the chart so the snapshot covers the rendered chart rather
    // than the fallback.
    await waitForChart();
    expect(asFragment()).toMatchSnapshot();
  }, CHART_MOUNT_TIMEOUT * 2);

  it("renders exactly one page heading", () => {
    const { container } = renderTab();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("renders current and announced future rates as separate nodes", () => {
    renderTab();
    expect(screen.getAllByText("OCBC 360 (Current)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("OCBC 360 (2026/12)").length).toBeGreaterThan(0);
  });

  it("offers Optimize with the current best rate", () => {
    renderTab();
    expect(
      screen.getByRole("button", { name: /Optimize my rate/ }),
    ).toBeTruthy();
    expect(screen.getByText(/Your current best is/)).toBeTruthy();
  });

  it("shows Set age to compare for age-dependent accounts when age is blank", () => {
    renderTab();
    expect(screen.getAllByText("Set age to compare").length).toBeGreaterThan(0);
  });
});

describe("CurrentRatesTab rate transition", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("removes the future node once the change is effective", () => {
    vi.setSystemTime(new Date("2026-12-01T06:00:00Z"));
    renderTab();
    expect(screen.queryByText("OCBC 360 (2026/12)")).toBeNull();
    expect(screen.getAllByText("OCBC 360").length).toBeGreaterThan(0);
  });
});

// Kept after the snapshot describes: every extra render shifts the React
// useId counters that MUI X Charts bakes into those snapshots.
describe("CurrentRatesTab chart frame", () => {
  /**
   * Computed style of the box that wraps the chart card, after the chart has
   * mounted. The chart Paper is the frame's only child; locating it through
   * the existing walkthrough hook avoids a test-only attribute, which would
   * change the markup fingerprint used by the README screenshot check.
   */
  async function frameStyle(): Promise<CSSStyleDeclaration> {
    await waitForChart();
    const graph = document.querySelector('[data-walkthrough="interest-graph"]');
    expect(graph).not.toBeNull();
    return getComputedStyle(graph!.parentElement!);
  }

  it("keeps the desktop chart frame filling its panel", async () => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
    // The chart fills the desktop column; only phones may let the frame
    // size itself to the chart card.
    renderTab();
    expect((await frameStyle()).height).toBe("100%");
  }, CHART_MOUNT_TIMEOUT * 2);

  /**
   * The mobile chart card is taller than its plot: a 460px chart plus the
   * legend row and footnotes. The frame around it used to be a fixed 460px
   * box, so the card overflowed and its notes were painted on top of the sort
   * bar and the first rate cards.
   *
   * jsdom does not lay pages out, so this asserts the frame property that
   * caused the overlap: the frame must not fix its height or reserve a
   * hardcoded card height. The card's own content defines the frame, so a
   * shorter footnote block cannot leave a blank gap above the sort controls.
   */
  it("lets the mobile chart frame grow with the card", async () => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
    renderTab();
    const style = await frameStyle();
    expect(style.height).toBe("auto");
    expect(parseFloat(style.minHeight) || 0).toBe(0);
  }, CHART_MOUNT_TIMEOUT * 2);

  /**
   * A phone held sideways is shorter than the chart's 460px plot. The card
   * must switch to one dynamic viewport height (minus the installed app's
   * bottom bar) instead of overflowing the screen, and the space-hungry
   * desktop controls must drop out.
   */
  it("pins the chart to the viewport in short landscape", async () => {
    mockUseMobile.mockReturnValue({
      isMobile: true,
      isCompact: true,
      isShortLandscape: true,
    });
    renderTab();
    await waitForChart();

    const graph = document.querySelector(
      '[data-walkthrough="interest-graph"]',
    ) as HTMLElement;
    const style = getComputedStyle(graph);
    expect(style.height).toBe(
      "calc(100dvh - var(--app-bottom-inset, 0px))",
    );
    expect(style.maxHeight).toBe(
      "calc(100dvh - var(--app-bottom-inset, 0px))",
    );

    // The frame now grows with the card instead of reserving a fixed height.
    expect(getComputedStyle(graph.parentElement!).height).toBe("auto");

    // These only exist with room to spare.
    expect(screen.queryByText(/Touch and drag/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Select all" })).toBeNull();
    expect(document.body.textContent).toContain("Interest ($)");
    expect(document.body.textContent).not.toContain("Yearly Interest ($)");
  }, CHART_MOUNT_TIMEOUT * 2);
});

describe("CurrentRatesTab share summary", () => {
  it("publishes the computed share summary for the profile", () => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
    const publish = vi.fn();

    render(
      <MemoryRouter>
        <ShareSummaryContext.Provider value={publish}>
          <CurrentRatesTab profile={profile} />
        </ShareSummaryContext.Provider>
      </MemoryRouter>,
    );

    expect(publish).toHaveBeenCalled();
    const [publishedProfile, summary] =
      publish.mock.calls[publish.mock.calls.length - 1];
    expect(publishedProfile).toEqual(profile);
    expect(summary).toEqual(shareSummaryForProfile(profile));
    expect(summary?.accountName).toBeTruthy();
    expect(summary?.yearlyDollars).toBeGreaterThan(0);
    expect(summary?.eirPercent).toBeGreaterThan(0);
    // The message always carries a date, so it must be a real ISO date.
    expect(summary?.asOfDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
