import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { BankTierBadge } from "./BankTierBadge";
import type { MasRegistration } from "../banks/core/mas_registration";

const registration: MasRegistration = {
  tier: "Local Bank",
  institution: "DBS Bank Ltd.",
  url: "https://eservices.mas.gov.sg/fid/institution/detail/166-DBS-BANK-LTD",
  also: ["SGS Primary Dealer"],
};

describe("BankTierBadge", () => {
  it("renders the MAS licence tier and links to the tier guide", () => {
    render(
      <MemoryRouter>
        <BankTierBadge mas={registration} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Local Bank")).toBeTruthy();
    expect(
      screen.getByLabelText("MAS licence tier: Local Bank"),
    ).toBeTruthy();
    expect(screen.getByRole("link").getAttribute("href")).toBe("/tiers");
  });

  it("renders a red Not a bank badge without a MAS registration", () => {
    render(
      <MemoryRouter>
        <BankTierBadge />
      </MemoryRouter>,
    );
    const badge = screen.getByLabelText("Not a bank");
    expect(badge).toBeTruthy();
    expect(screen.getByText("Not a bank")).toBeTruthy();
    expect(getComputedStyle(badge).backgroundColor).toBe(
      "rgb(244, 75, 66)",
    );
    expect(screen.getByRole("link").getAttribute("href")).toBe("/tiers");
  });

  it("navigates from a nested badge without following the outer link", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <a href="/somewhere">
                <BankTierBadge mas={registration} nested />
              </a>
            }
          />
          <Route path="/tiers" element={<div>Tier guide page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(
      screen.getByLabelText("Local Bank — learn about MAS licence tiers"),
    );
    expect(screen.getByText("Tier guide page")).toBeTruthy();
  });
});
