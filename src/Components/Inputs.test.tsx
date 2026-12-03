import { render, screen } from "@testing-library/react";
import { FormInputs } from "./Inputs";
import  {type Profile, NewProfile } from "../types/profile";
import { describe, it, expect } from "vitest";

describe("Form Inputs", () => {
  it("should match snapshot if profile is empty", () => {
    const tree = render(
      <FormInputs
        currProfile={NewProfile({})}
        setCurrProfile={(_: Profile) => { }}
        pendingUrlProfile={null}
        onAcceptShared={() => { }}
        onRejectShared={() => { }}
      ></FormInputs>,
    ).asFragment();
    expect(tree).toMatchSnapshot();
  });
  it("shows Age in the compact row with a placeholder", () => {
    render(
      <FormInputs
        currProfile={NewProfile({})}
        setCurrProfile={(_: Profile) => { }}
        pendingUrlProfile={null}
        onAcceptShared={() => { }}
        onRejectShared={() => { }}
      ></FormInputs>,
    );
    expect(screen.getByPlaceholderText("e.g. 30")).toBeTruthy();
  });
  it("should match snapshot if profile is not empty", () => {
    const tree = render(
      <FormInputs
        currProfile={NewProfile({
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
        setCurrProfile={(_: Profile) => { }}
        pendingUrlProfile={null}
        onAcceptShared={() => { }}
        onRejectShared={() => { }}
      ></FormInputs>,
    ).asFragment();
    expect(tree).toMatchSnapshot();
  });
});
