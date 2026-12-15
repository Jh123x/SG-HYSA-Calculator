import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormInputs } from "./Inputs";
import { buildShareText } from "@/logic/shareCopy";
import {
  shareSummaryForProfile,
  type ShareSummary,
} from "@/logic/shareSummary";
import { type Profile, NewProfile } from "@/types/profile";
import { afterEach, describe, it, expect, vi } from "vitest";

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
  vi.restoreAllMocks();
});

const renderInputs = (profile: Profile, shareSummary?: ShareSummary) =>
  render(
    <FormInputs
      currProfile={profile}
      setCurrProfile={(_: Profile) => { }}
      pendingUrlProfile={null}
      onAcceptShared={() => { }}
      onRejectShared={() => { }}
      shareSummary={shareSummary}
    ></FormInputs>,
  );

describe("Form Inputs", () => {
  it("should match snapshot if profile is empty", () => {
    const tree = renderInputs(NewProfile({})).asFragment();
    expect(tree).toMatchSnapshot();
  });
  it("shows Age in the compact row with a placeholder", () => {
    renderInputs(NewProfile({}));
    expect(screen.getByPlaceholderText("e.g. 30")).toBeTruthy();
  });
  it("should match snapshot if profile is not empty", () => {
    const tree = renderInputs(
      NewProfile({
        Savings: 100000,
        Salary: 3000,
        Spending: 1000,
        LoanInstallment: 0,
        Insurance: 0,
        Investment: 0,
        Age: 10,
        MonthlyAccIncrease: 500,
        GiroTransactions: 0,
      }),
    ).asFragment();
    expect(tree).toMatchSnapshot();
  });

  it("shares the computed result for the current profile", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const profile = NewProfile({
      Savings: 100_000,
      Age: 30,
      Salary: 3_000,
      Spending: 1_000,
      MonthlyAccIncrease: 500,
      GiroTransactions: 3,
    });
    const summary = shareSummaryForProfile(profile);
    expect(summary).toBeDefined();

    renderInputs(profile, summary);
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = writeText.mock.calls[0][0] as string;

    expect(copied.startsWith(buildShareText(summary))).toBe(true);
    expect(copied).toContain(summary!.accountName);
    expect(copied).toContain(
      `S$${Math.round(summary!.yearlyDollars).toLocaleString("en-SG")}/yr`,
    );
    expect(copied).toContain(`(${summary!.eirPercent.toFixed(2)}% EIR)`);
    expect(copied).toMatch(/\. Rates as of \d{1,2} [A-Z][a-z]{2} \d{4}\./);
    expect(copied).toContain("What does your balance earn?");
    expect(copied).toContain("Savings=100000");
    expect(copied).not.toContain("My savings profile");
    expect(copied).not.toMatch(/you should|guaranteed|best|recommend/i);
  });
});
