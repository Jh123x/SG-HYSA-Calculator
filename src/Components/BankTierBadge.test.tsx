import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BankTierBadge } from "./BankTierBadge";
import type { MasRegistration } from "../types/mas";

const registration: MasRegistration = {
  tier: "Local Bank",
  institution: "DBS Bank Ltd.",
  url: "https://eservices.mas.gov.sg/fid/institution/detail/166-DBS-BANK-LTD",
  also: ["SGS Primary Dealer"],
};

describe("BankTierBadge", () => {
  it("renders the MAS licence tier", () => {
    render(<BankTierBadge mas={registration} />);
    expect(screen.getByText("Local Bank")).toBeTruthy();
    expect(
      screen.getByLabelText("MAS licence tier: Local Bank"),
    ).toBeTruthy();
  });

  it("renders a red Not a bank badge without a MAS registration", () => {
    render(<BankTierBadge />);
    const badge = screen.getByLabelText("Not a bank");
    expect(badge).toBeTruthy();
    expect(screen.getByText("Not a bank")).toBeTruthy();
    expect(getComputedStyle(badge).backgroundColor).toBe(
      "rgb(244, 75, 66)",
    );
  });
});
