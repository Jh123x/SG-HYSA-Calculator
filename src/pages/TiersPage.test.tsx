import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { TiersPage } from "./TiersPage";
import { LICENCE_TIERS } from "../data/masTiers";

function renderPage() {
  return render(
    <MemoryRouter>
      <TiersPage />
    </MemoryRouter>,
  );
}

describe("TiersPage", () => {
  it("shows a bank-level table for every licence tier", () => {
    renderPage();

    const table = screen.getByRole("table", {
      name: "MAS bank licence tiers",
    });
    for (const tier of LICENCE_TIERS) {
      expect(within(table).getByText(tier)).toBeTruthy();
    }

    expect(within(table).getByText("UOB")).toBeTruthy();
    expect(within(table).getByText("CIMB")).toBeTruthy();
    expect(within(table).getByText("Trust Bank")).toBeTruthy();
    expect(within(table).getByText("Bank of China")).toBeTruthy();

    // The table is bank-level, not account-level.
    expect(within(table).queryByText("UOB One")).toBeNull();
    expect(within(table).queryByText("CIMB FastSaver")).toBeNull();
  });

  it("explains every licence tier below the table", () => {
    renderPage();

    for (const tier of LICENCE_TIERS) {
      expect(screen.getAllByText(tier).length).toBeGreaterThan(0);
    }
    expect(screen.getByText("What the tiers mean")).toBeTruthy();
    expect(screen.getByText(/not a ranking of product quality or safety/)).toBeTruthy();
  });

  it("places SGS Primary Dealer in its own table and explains it", () => {
    renderPage();

    const table = screen.getByRole("table", {
      name: "SGS Primary Dealer banks",
    });
    expect(within(table).getByText("DBS")).toBeTruthy();
    expect(within(table).getByText("OCBC")).toBeTruthy();
    expect(within(table).getByText("UOB")).toBeTruthy();
    expect(within(table).getByText("Standard Chartered")).toBeTruthy();
    expect(within(table).getByText("Bank of China")).toBeTruthy();
    expect(within(table).queryByText("CIMB")).toBeNull();
    expect(screen.getByText(/market-making role/)).toBeTruthy();
  });

  it("lists non-bank providers separately", () => {
    renderPage();

    const table = screen.getByRole("table", {
      name: "Non-bank providers",
    });
    expect(within(table).getByText("Chocolate Finance")).toBeTruthy();
    expect(screen.getByText(/not a bank deposit/)).toBeTruthy();
  });

  it("links bank names to their MAS directory registration", () => {
    renderPage();

    const links = screen.getAllByRole("link", { name: "UOB" });
    expect(
      links.some((link) =>
        link
          .getAttribute("href")
          ?.includes("eservices.mas.gov.sg/fid"),
      ),
    ).toBe(true);
  });
});
