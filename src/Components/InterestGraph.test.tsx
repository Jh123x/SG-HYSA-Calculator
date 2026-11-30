import { render } from "@testing-library/react";
import { InterestGraph } from "./InterestGraph";
import { NewProfile } from "../types/profile";
import { expect, it, describe, beforeEach, afterEach, vi } from "vitest";

describe("Interest Graph", () => {
  beforeEach(() => {
    // Freeze before OCBC's 1 Dec 2026 change so the future line is stable.
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should match snapshot if profile is empty", () => {
    const tree = render(
      <InterestGraph profile={NewProfile({})} />,
    ).asFragment();
    expect(tree).toMatchSnapshot();
  });
  it("includes current and announced future OCBC nodes", () => {
    const { container } = render(
      <InterestGraph profile={NewProfile({ Savings: 100000 })} />,
    );
    expect(container.textContent).toContain("OCBC 360 (Current)");
    expect(container.textContent).toContain("OCBC 360 (2026/12)");
  });

  it("should match snapshot if profile is not empty", () => {
    const tree = render(
      <InterestGraph
        profile={NewProfile({
          Savings: 100000,
          Salary: 3000,
          Spending: 1000,
          LoanInstallment: 0,
          Insurance: 0,
          Investment: 0,
          Age: 10,
          MonthlyAccIncrease: 500,
          GiroTransactions: 0,
        })}
      />,
    ).asFragment();
    expect(tree).toMatchSnapshot();
  });
});
