import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { ComparisonChart } from "./ComparisonChart";
import { NewProfile } from "../types/profile";
import { ALL_SLUGS } from "../logic/slugs";

// The comparison chart uses a time axis that is extended to "today". Freezing
// today's date keeps the rendered SVG identical from run to run, otherwise the
// snapshot drifts every day and CI fails as soon as the date changes.
vi.mock("../logic/dates", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../logic/dates")>();
  return { ...actual, todayISO: () => "2027-02-01" };
});

describe("Comparison Chart", () => {
  it("should match snapshot", () => {
    const profile = NewProfile({
      Savings: 150_000,
      Spending: 500,
      Salary: 1000,
    });
    const { asFragment } = render(<ComparisonChart selectedBanks={ALL_SLUGS} profile={profile} chartMode="yearly" />);
    expect(asFragment()).toMatchSnapshot();
  });
});


