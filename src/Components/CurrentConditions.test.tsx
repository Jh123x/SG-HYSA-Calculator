import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurrentConditions } from "./CurrentConditions";
import { NewProfile } from "../types/profile";

describe("CurrentConditions", () => {
  it("marks increased values green and decreased values red", () => {
    const previous = NewProfile({
      Savings: 100_000,
      Spending: 500,
    });
    const current = NewProfile({
      Savings: 150_000,
      Spending: 300,
    });

    render(
      <CurrentConditions
        profile={current}
        previousProfile={previous}
      />,
    );

    expect(document.querySelectorAll('[data-trend="up"]').length).toBeGreaterThan(
      0,
    );
    expect(
      document.querySelectorAll('[data-trend="down"]').length,
    ).toBeGreaterThan(0);
  });

  it("does not highlight anything without a previous step", () => {
    render(<CurrentConditions profile={NewProfile({ Savings: 100_000 })} />);

    expect(document.querySelectorAll("[data-trend]")).toHaveLength(0);
  });
});
