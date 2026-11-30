import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { OptimizePageView } from "./OptimizePage";
import {
  formatChange,
  sourceLabel,
} from "../Components/OptimizeGraph";
import { buildOptimizeGraph, clearOptimizeCaches } from "../logic/optimize";
import { DEFAULT_ACTION_PRIORITIES } from "../logic/optimizePriorities";
import { OPTIMIZE_PRIORITIES_KEY } from "../consts/keys";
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
  localStorage.clear();
  mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("OptimizePage desktop", () => {
  it("renders the candidate table and current conditions by default", () => {
    clearOptimizeCaches();
    const expectedCandidates = buildOptimizeGraph(MID_PROFILE).candidates.length;
    renderPage(MID_PROFILE);

    expect(screen.getByTestId("optimize-table")).toBeTruthy();
    expect(screen.getAllByTestId("optimize-candidate-row")).toHaveLength(
      expectedCandidates,
    );
    expect(screen.queryByTestId("optimize-graph")).toBeNull();
    expect(screen.getByTestId("optimize-current-row")).toBeTruthy();
    expect(screen.getByText("Chocolate Finance")).toBeTruthy();
    expect(screen.getByText("Your current conditions")).toBeTruthy();
    expect(screen.getByText("$100,000")).toBeTruthy();
  });

  it("makes Explore the primary action and places it first", () => {
    renderPage(MID_PROFILE);

    const explore = screen.getAllByRole("button", { name: "Explore" });
    const useProfile = screen.getAllByRole("button", {
      name: "Use this profile",
    });

    expect(explore.length).toBeGreaterThan(0);
    expect(explore[0].className).toContain("MuiButton-contained");
    expect(useProfile[0].className).toContain("MuiButton-outlined");
    expect(
      explore[0].compareDocumentPosition(useProfile[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("can switch to the graph view", () => {
    clearOptimizeCaches();
    const expectedCandidates = buildOptimizeGraph(MID_PROFILE).candidates.length;
    const { container } = renderPage(MID_PROFILE);

    fireEvent.click(screen.getByRole("button", { name: "Graph" }));

    expect(screen.getByTestId("optimize-graph")).toBeTruthy();
    expect(
      container.querySelectorAll(".react-flow__node").length,
    ).toBe(expectedCandidates + 1);
    expect(screen.getAllByText("Best at this profile").length).toBeGreaterThan(0);
  });

  it("drills into a candidate and shows the previous layer", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getByRole("button", { name: "Graph" }));
    fireEvent.click(screen.getAllByText("Best at this profile")[0]);

    expect(screen.getByText("Previous")).toBeTruthy();
  });

  it("applies a candidate profile from the desktop table", () => {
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
    expect(screen.queryAllByTestId("optimize-candidate-row")).toHaveLength(0);
    expect(screen.getByTestId("optimize-current-row")).toBeTruthy();
  });
});

describe("OptimizePage mobile", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  });

  it("renders a swipeable card list instead of the graph", () => {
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
    expect(expected).toBeGreaterThan(3);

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

  it("shows requirement source bank names instead of slugs", () => {
    expect(sourceLabel(["standard-chartered-bonus-saver"])).toBe(
      "Standard Chartered Bonus$aver",
    );

    renderPage(MID_PROFILE);
    expect(
      screen.queryByText(/standard-chartered-bonus-saver/),
    ).toBeNull();
  });

  it("uses commitment wording for +$1 insurance/investment/loan", () => {
    expect(formatChange({ field: "Insurance", from: 0, to: 1 })).toBe(
      "Buy insurance",
    );
    expect(formatChange({ field: "Investment", from: 0, to: 1 })).toBe(
      "Buy investment",
    );
    expect(formatChange({ field: "LoanInstallment", from: 0, to: 1 })).toBe(
      "Take a loan",
    );
  });

  it("reorders and persists per-account priorities", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getByRole("button", { name: /Priorities/ }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    const upButtons = screen.getAllByRole("button", { name: /Move .* up/ });
    fireEvent.click(upButtons[1]);
    fireEvent.click(screen.getByRole("button", { name: "Save priorities" }));

    const raw = localStorage.getItem(OPTIMIZE_PRIORITIES_KEY);
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw!);
    expect(saved["uob-one-account"][0]).toBe(
      DEFAULT_ACTION_PRIORITIES["uob-one-account"][1],
    );
  });

  it("uses loan wording for DBS +$1 loan installments", () => {
    renderPage(MID_PROFILE);

    expect(screen.getAllByText("Take a loan").length).toBeGreaterThan(0);
    expect(screen.queryByText("Loan Install +$1/mo")).toBeNull();
  });

  it("marks net-negative actions", () => {
    renderPage(MID_PROFILE);
    expect(
      screen.getAllByText(/costs more than it earns/).length,
    ).toBeGreaterThan(0);
  });
});
