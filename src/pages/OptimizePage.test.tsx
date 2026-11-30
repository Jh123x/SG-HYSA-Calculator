import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { OptimizePageView } from "./OptimizePage";
import { buildOptimizeGraph, clearOptimizeCaches } from "../logic/optimize";
import { NewProfile, type Profile } from "../types/profile";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("../hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const MID_PROFILE = NewProfile({
  Savings: 100_000,
  Age: 30,
  Salary: 3_000,
  Spending: 500,
  GiroTransactions: 3,
});

const MAXED_PROFILE = NewProfile({
  Savings: 300_000,
  Age: 30,
  Salary: 5_000,
  Spending: 1_000,
  Investment: 50_000,
  Insurance: 50_000,
  GiroTransactions: 3,
  MonthlyAccIncrease: 3_000,
  LoanInstallment: 1_000,
  OneTimeLoan: 500_000,
  PayNowReceived: 2_000,
  FXSpend: 600,
  IsNTUCMember: true,
  ReferredCustomer: true,
  IsShopeeVip: true,
});

function renderPage(profile: Profile, onApplyProfile = vi.fn()) {
  return {
    onApplyProfile,
    ...render(
      <MemoryRouter>
        <OptimizePageView
          profile={profile}
          onApplyProfile={onApplyProfile}
        />
      </MemoryRouter>,
    ),
  };
}

beforeEach(() => {
  clearOptimizeCaches();
  mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("OptimizePage desktop", () => {
  it("renders the current node, candidates and connecting edges", () => {
    clearOptimizeCaches();
    const expectedCandidates = buildOptimizeGraph(MID_PROFILE).candidates.length;
    const { container } = renderPage(MID_PROFILE);

    expect(screen.getByTestId("optimize-graph")).toBeTruthy();
    expect(
      container.querySelectorAll(".react-flow__node").length,
    ).toBe(expectedCandidates + 1);
    expect(screen.getByText("Your current best")).toBeTruthy();
    expect(screen.getByText("Chocolate Finance")).toBeTruthy();
    expect(screen.getAllByText("Best at this profile").length).toBeGreaterThan(
      0,
    );
  });

  it("drills into a candidate and shows the previous layer", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByText("Best at this profile")[0]);

    expect(screen.getByText("Previous")).toBeTruthy();
  });

  it("applies a candidate profile from a desktop node", () => {
    const { onApplyProfile } = renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByText("Use this profile")[0]);

    expect(onApplyProfile).toHaveBeenCalledTimes(1);
  });

  it("renders the empty state when nothing qualifies", () => {
    renderPage(MAXED_PROFILE);

    expect(
      screen.getByText(
        "You're already at the best rate available for your inputs.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("Best at this profile")).toBeNull();
  });
});

describe("OptimizePage mobile", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  });

  it("renders a vertical list instead of the graph", () => {
    renderPage(MID_PROFILE);

    expect(screen.queryByTestId("optimize-graph")).toBeNull();
    expect(screen.getByText("Your current best")).toBeTruthy();
    expect(screen.getAllByTestId("optimize-candidate").length).toBeGreaterThan(
      0,
    );
  });

  it("does not truncate when many candidates qualify", () => {
    clearOptimizeCaches();
    const expected = buildOptimizeGraph(MID_PROFILE).candidates.length;
    expect(expected).toBeGreaterThan(5);

    renderPage(MID_PROFILE);

    expect(screen.getAllByTestId("optimize-candidate")).toHaveLength(expected);
  });

  it("shows the empty state", () => {
    renderPage(MAXED_PROFILE);

    expect(
      screen.getByText(
        "You're already at the best rate available for your inputs.",
      ),
    ).toBeTruthy();
    expect(screen.queryAllByTestId("optimize-candidate")).toHaveLength(0);
  });

  it("applies a candidate profile when Use this profile is clicked", () => {
    const { onApplyProfile } = renderPage(MID_PROFILE);
    const expected = buildOptimizeGraph(MID_PROFILE).candidates[0];

    fireEvent.click(screen.getAllByText("Use this profile")[0]);

    expect(onApplyProfile).toHaveBeenCalledTimes(1);
    expect(onApplyProfile.mock.calls[0][0]).toEqual(expected.profile);
  });

  it("drills into a candidate and can pop back", () => {
    clearOptimizeCaches();
    const expected = buildOptimizeGraph(MID_PROFILE).candidates[0];

    renderPage(MID_PROFILE);
    fireEvent.click(screen.getAllByTestId("optimize-candidate")[0]);

    expect(screen.getAllByText(expected.bankName).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Back one step/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Back one step/ }));
    expect(screen.getByText("Your current best")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /Back one step/ }),
    ).toBeNull();
  });

  it("uses purchase wording for +$1 insurance actions", () => {
    renderPage(MID_PROFILE);

    expect(screen.getAllByText("Buy insurance")).toHaveLength(1);
    expect(screen.queryByText("Insurance +$1")).toBeNull();
  });

  it("marks net-negative actions", () => {
    renderPage(MID_PROFILE);
    expect(
      screen.getAllByText(/costs more than it earns/).length,
    ).toBeGreaterThan(0);
  });
});
