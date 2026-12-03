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
  it("shows a bank-level table with icons for every tier and Not a bank", () => {
    renderPage();

    const table = screen.getByRole("table", {
      name: "Bank tiers and Not a bank",
    });
    for (const tier of LICENCE_TIERS) {
      expect(within(table).getByText(tier)).toBeTruthy();
    }
    expect(within(table).getByText("Not a bank")).toBeTruthy();

    expect(within(table).getByText("UOB")).toBeTruthy();
    expect(within(table).getByText("CIMB")).toBeTruthy();
    expect(within(table).getByText("Trust Bank")).toBeTruthy();
    expect(within(table).getByText("Bank of China")).toBeTruthy();
    expect(within(table).getByText("Chocolate Finance")).toBeTruthy();

    // The table is bank-level, not account-level.
    expect(within(table).queryByText("UOB One")).toBeNull();
    expect(within(table).queryByText("CIMB FastSaver")).toBeNull();

    const icons = table.querySelectorAll("img");
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of Array.from(icons)) {
      expect(icon.getAttribute("src")).toMatch(/logo\.(png|svg)$/);
    }
  });

  it("explains every licence tier and the Not a bank tier", () => {
    renderPage();

    for (const tier of LICENCE_TIERS) {
      expect(screen.getAllByText(tier).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText("Not a bank").length).toBeGreaterThan(0);
    expect(screen.getByText("What the tiers mean")).toBeTruthy();
    expect(
      screen.getByText(/not a ranking of product quality or safety/),
    ).toBeTruthy();
    expect(screen.getByText(/No SDIC deposit insurance/)).toBeTruthy();
    expect(screen.getByText(/S\$100,000/)).toBeTruthy();
  });

  it("links to the CNA explainer from the Not a bank explanation", () => {
    renderPage();

    const link = screen.getByRole("link", { name: /CNA Explains/ });
    expect(link.getAttribute("href")).toBe(
      "https://www.channelnewsasia.com/singapore/mas-licence-sdic-investment-chocolate-finance-4995486",
    );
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

  it("links bank names to their MAS directory registration", () => {
    renderPage();

    const links = screen.getAllByRole("link", { name: "UOB" });
    expect(
      links.some((link) =>
        link.getAttribute("href")?.includes("eservices.mas.gov.sg/fid"),
      ),
    ).toBe(true);
  });
});
