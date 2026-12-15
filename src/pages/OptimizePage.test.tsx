import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { OptimizePageView } from "./OptimizePage";
import { formatChange, sourceLabel } from "@/logic/optimizeFormat";
import { buildOptimizeGraph, clearOptimizeCaches } from "@/logic/optimize";
import { DEFAULT_ACTION_PRIORITIES } from "@/logic/optimizePriorities";
import { OPTIMIZE_PRIORITIES_KEY } from "@/consts/keys";
import { NewProfile, type Profile } from "@/types/profile";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const MID_PROFILE = NewProfile({
  Savings: 100_000,
  Age: 30,
  Salary: 3_000,
  Spending: 500,
  GiroTransactions: 3,
});

const INSURANCE_PROFILE = NewProfile({
  Savings: 50_000,
  Age: 30,
  Salary: 0,
  Spending: 500,
  GiroTransactions: 3,
});

const DBS_CHOICE_PROFILE = NewProfile({
  Savings: 100_000,
  Age: 30,
  Salary: 3_000,
  Spending: 500,
  LoanInstallment: 14_000,
  GiroTransactions: 3,
});

const OFFSET_PROFILE = NewProfile({
  Savings: 100_000,
  Age: 30,
  Salary: 5_000,
  Spending: 0,
  Insurance: 50_000,
  Investment: 50_000,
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

function renderPage(profile: Profile) {
  return render(
    <MemoryRouter>
      <OptimizePageView profile={profile} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  clearOptimizeCaches();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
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
    expect(screen.getByTestId("optimize-current-row")).toBeTruthy();
    expect(screen.queryByText(/best at this profile/i)).toBeNull();
    expect(screen.getByText("Chocolate Finance")).toBeTruthy();
    expect(screen.getByText("Your current conditions")).toBeTruthy();
    expect(screen.getByText("$100,000")).toBeTruthy();
  });

  it("shows a licence badge beside every bank name in the table", () => {
    renderPage(MID_PROFILE);

    const rows = [
      screen.getByTestId("optimize-current-row"),
      ...screen.getAllByTestId("optimize-candidate-row"),
    ];
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(
        row.querySelector(
          '[aria-label^="MAS licence tier:"], [aria-label="Not a bank"]',
        ),
      ).not.toBeNull();
    }
  });

  it("only offers Explore as a candidate action", () => {
    renderPage(MID_PROFILE);

    const explore = screen.getAllByRole("button", { name: "Explore" });
    expect(explore.length).toBeGreaterThan(0);
    expect(explore[0].className).toContain("MuiButton-contained");
    expect(
      screen.queryByRole("button", { name: "Use this profile" }),
    ).toBeNull();
  });

  it("caveats insurance purchase net estimates", () => {
    renderPage(INSURANCE_PROFILE);

    expect(
      screen.getByText(/Insurance costs may vary/),
    ).toBeTruthy();
  });

  it("shows the financial disclaimer", () => {
    renderPage(MID_PROFILE);

    expect(
      screen.getByText(/Calculated from the conditions you enter/i),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Not financial advice/i })
        .getAttribute("href"),
    ).toBe("/legal");
  });

  it("puts rate deltas beside EIR and yearly instead of separate columns", () => {
    renderPage(MID_PROFILE);

    expect(screen.queryByText("Δ EIR")).toBeNull();
    expect(screen.queryByText("Δ Yearly")).toBeNull();
    expect(screen.getByText("EIR")).toBeTruthy();
    expect(screen.getByText("Yearly")).toBeTruthy();
  });

  it("syncs the current Explore step to the URL for sharing", () => {
    renderPage(MID_PROFILE);

    expect(window.location.search).toContain("Savings=100000");
    const initial = window.location.search;

    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);

    expect(window.location.search).not.toBe(initial);
    expect(screen.getByRole("button", { name: /Share/ })).toBeTruthy();
  });

  it("links each bank to its official website", () => {
    renderPage(MID_PROFILE);

    const links = screen.getAllByRole("link", { name: /Visit website/i });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[0].getAttribute("href")).toMatch(/^https?:\/\//);
  });

  it("folds a rate-preserving decrease into the candidate cost", () => {
    renderPage(OFFSET_PROFILE);

    expect(
      screen.getByText(/Pays \$26,000\/yr less in premiums/),
    ).toBeTruthy();
    expect(
      document.querySelectorAll('[data-trend="down"]').length,
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);

    expect(
      document.querySelectorAll('[data-trend="down"]').length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: /Back one step/ }),
    ).toBeTruthy();
  });

  it("does not drill when a table row is clicked", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByTestId("optimize-candidate-row")[0]);

    expect(
      screen.queryByRole("button", { name: /Back one step/ }),
    ).toBeNull();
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

  it("resets the exploration when the profile source changes", () => {
    const { rerender } = renderPage(MID_PROFILE);
    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);
    expect(
      screen.getByRole("button", { name: /Back one step/ }),
    ).toBeTruthy();

    rerender(
      <MemoryRouter>
        <OptimizePageView profile={OFFSET_PROFILE} />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole("button", { name: /Back one step/ }),
    ).toBeNull();
  });

  it("renders a vertical card list on mobile", () => {
    renderPage(MID_PROFILE);

    expect(screen.getByText("Your current best")).toBeTruthy();
    expect(screen.getAllByTestId("optimize-candidate").length).toBeGreaterThan(
      0,
    );
  });

  it("shows a licence badge on every bank card", () => {
    renderPage(MID_PROFILE);

    const cards = [
      screen.getByTestId("optimize-current-card"),
      ...screen.getAllByTestId("optimize-candidate"),
    ];
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(
        card.querySelector(
          '[aria-label^="MAS licence tier:"], [aria-label="Not a bank"]',
        ),
      ).not.toBeNull();
    }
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

  it("does not drill when a card body is clicked", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByTestId("optimize-candidate")[0]);

    expect(
      screen.queryByRole("button", { name: /Back one step/ }),
    ).toBeNull();
  });

  it("drills into a candidate and puts Back below the current profile", () => {
    clearOptimizeCaches();
    const expected = buildOptimizeGraph(MID_PROFILE).candidates[0];

    renderPage(MID_PROFILE);
    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);

    expect(screen.getAllByText(expected.bankName).length).toBeGreaterThan(0);
    expect(screen.queryByText("Previous")).toBeNull();

    const current = screen.getByTestId("optimize-current-card");
    const back = screen.getByRole("button", { name: /Back one step/ });
    expect(
      current.compareDocumentPosition(back) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(back);
    expect(screen.getByText("Your current best")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /Back one step/ }),
    ).toBeNull();
  });

  it("highlights changed values and deltas after exploring", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);

    expect(
      document.querySelectorAll('[data-trend="up"]').length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/vs start:/i).length).toBeGreaterThan(0);
  });

  it("accumulates deltas from the starting profile", () => {
    renderPage(MID_PROFILE);

    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);
    const firstStep = screen.getByText(/vs start:/i).textContent;

    fireEvent.click(screen.getAllByRole("button", { name: "Explore" })[0]);
    const secondStep = screen.getByText(/vs start:/i).textContent;

    expect(secondStep).not.toBe(firstStep);
    expect(secondStep).toMatch(/vs start:/i);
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

  it("shows the DBS eligible transaction gap and its category choices", () => {
    renderPage(MID_PROFILE);

    expect(screen.getByText("Eligible Transaction +$11,500")).toBeTruthy();
    const select = screen.getByRole("combobox", {
      name: "Eligible transaction category",
    });
    fireEvent.mouseDown(select);
    expect(
      screen.getByRole("option", { name: "Loan Installment" }),
    ).toBeTruthy();
  });

  it("recomputes the DBS result when the category changes", () => {
    renderPage(DBS_CHOICE_PROFILE);

    const select = screen.getByRole("combobox", {
      name: "Eligible transaction category",
    });
    fireEvent.mouseDown(select);
    fireEvent.click(screen.getByRole("option", { name: "Investment" }));

    const dbsCard = screen
      .getAllByTestId("optimize-candidate")
      .find((card) => within(card).queryByText("DBS Multiplier"));
    expect(dbsCard).toBeTruthy();
    expect(
      within(dbsCard!).getByText(/Invests \$12,500\/mo more/),
    ).toBeTruthy();
    expect(dbsCard!.textContent).toContain("4.10%");
  });

  it("marks net-negative actions", () => {
    renderPage(MID_PROFILE);
    expect(
      screen.getAllByText(/costs more than it earns/).length,
    ).toBeGreaterThan(0);
  });
});
