import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { CurrentRatesTab } from "./CurrentRatesTab";
import { NewProfile } from "../types/profile";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("../hooks/useMobile", () => ({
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

function renderTab() {
  return render(
    <MemoryRouter>
      <CurrentRatesTab profile={profile} />
    </MemoryRouter>,
  );
}

describe("CurrentRatesTab desktop", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("should match snapshot", () => {
    const { asFragment } = renderTab();
    expect(asFragment()).toMatchSnapshot();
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

  it("paginates the rate cards and reports the visible range", () => {
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    renderTab();

    expect(screen.getByText(/Showing 1–9 of \d+ accounts/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Go to page 2" }));
    expect(screen.getByText(/Showing 10–\d+ of \d+ accounts/)).toBeTruthy();

    scrollSpy.mockRestore();
  });
});

describe("CurrentRatesTab mobile", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  });

  it("should match snapshot", () => {
    const { asFragment } = renderTab();
    expect(asFragment()).toMatchSnapshot();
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

  it("paginates the stacked cards six at a time", () => {
    renderTab();
    expect(screen.getByText(/Showing 1–6 of \d+ accounts/)).toBeTruthy();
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
