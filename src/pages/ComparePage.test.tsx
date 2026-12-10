import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ComparePage } from "./ComparePage";
import { NewProfile } from "@/types/profile";

// The real chart renders SVG whose coordinates are not relevant here; the
// chart itself is covered by ComparisonChart tests.
vi.mock("@/Components/ComparisonChart", () => ({
  ComparisonChart: () => <div data-testid="comparison-chart" />,
}));

const profile = NewProfile({
  Savings: 50_000,
  Age: 30,
  Salary: 5_000,
  Spending: 1_000,
  GiroTransactions: 3,
});

beforeEach(() => {
  vi.setSystemTime(new Date("2026-12-04T12:00:00+08:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

function renderPage(
  p = profile,
  initialEntries: string[] = ["/compare"],
) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ComparePage profile={p} />
    </MemoryRouter>,
  );
}

describe("ComparePage", () => {
  it("renders the heading, both pickers, the chart, two tables and scores", async () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Compare Two Savings Accounts",
      }),
    ).toBeTruthy();
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
    expect(await screen.findByTestId("comparison-chart")).toBeTruthy();
    expect(screen.getAllByRole("table")).toHaveLength(2);
    expect(screen.getAllByText(/\/ 100/).length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByRole("heading", { level: 2, name: "Rate history" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "Bank information" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: /Score/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole("region", { name: "Comparison recommendation" }),
    ).toBeTruthy();
    expect(
      screen.getByText("How is the score calculated?"),
    ).toBeTruthy();
  });

  it("honours ?a= and ?b= and can swap the two sides", async () => {
    renderPage(profile, [
      "/compare?a=uob-one-account&b=ocbc-360-account",
    ]);

    expect(
      await screen.findByRole("table", {
        name: "UOB One account information",
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Swap accounts" }));

    await waitFor(() => {
      const tables = screen.getAllByRole("table");
      expect(tables[0].getAttribute("aria-label")).toBe(
        "OCBC 360 account information",
      );
    });
  });

  it("shows an empty state when savings are not entered", () => {
    renderPage(NewProfile({}));

    expect(
      screen.getByRole("heading", { name: "Add your savings to compare" }),
    ).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByTestId("comparison-chart")).toBeNull();
  });
});
