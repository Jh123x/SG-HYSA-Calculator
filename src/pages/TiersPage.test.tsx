import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { TiersPage } from "./TiersPage";
import { MAS_BANKING_TIERS } from "../types/mas";

function renderPage() {
  return render(
    <MemoryRouter>
      <TiersPage />
    </MemoryRouter>,
  );
}

describe("TiersPage", () => {
  it("explains every MAS licence tier and the non-bank badge", () => {
    renderPage();

    for (const tier of MAS_BANKING_TIERS) {
      expect(screen.getAllByText(tier).length, tier).toBeGreaterThan(0);
    }
    expect(screen.getAllByText("Not a bank").length).toBeGreaterThan(0);
  });

  it("groups tracked accounts under their tier", () => {
    renderPage();

    expect(screen.getAllByText("UOB One").length).toBeGreaterThan(0);
    expect(screen.getByText("CIMB FastSaver")).toBeTruthy();
    expect(screen.getByText("Chocolate Finance")).toBeTruthy();
  });

  it("shows SGS Primary Dealer as an additional status", () => {
    renderPage();

    expect(screen.getByText(/Also held by:/)).toBeTruthy();
  });

  it("links accounts to their detail pages", () => {
    renderPage();

    const links = screen.getAllByRole("link", { name: "UOB One" });
    expect(
      links.some(
        (link) => link.getAttribute("href") === "/bank/uob-one-account",
      ),
    ).toBe(true);
  });
});
