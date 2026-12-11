import { describe, expect, it } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import {
  AffiliationNotice,
  Disclaimer,
  VerificationNotice,
} from "./LegalNote";

const DISCLAIMER_TEXT =
  "Calculated from the conditions you enter. Not financial advice.";
const AFFILIATION_TEXT =
  "Not affiliated with, endorsed by or sponsored by any bank listed on this site.";
const VERIFICATION_TEXT =
  "Conditions may have changed — verify with the bank before acting on these rates.";

function renderNote(note: ReactNode) {
  return render(<MemoryRouter>{note}</MemoryRouter>);
}

describe("LegalNote", () => {
  it("renders the canonical disclaimer with a link to the legal page", () => {
    const { container } = renderNote(<Disclaimer />);

    expect(container.textContent).toContain(DISCLAIMER_TEXT);
    const link = screen.getByRole("link", { name: "Not financial advice" });
    expect(link.getAttribute("href")).toBe("/legal");
  });

  it("renders the canonical affiliation notice", () => {
    const { container } = renderNote(<AffiliationNotice />);

    expect(container.textContent).toContain(AFFILIATION_TEXT);
  });

  it("renders the canonical rate-change verification notice", () => {
    const { container } = renderNote(<VerificationNotice />);

    expect(container.textContent).toContain(VERIFICATION_TEXT);
  });

  it("renders the disclaimer as a callout in block mode", () => {
    const { container } = renderNote(
      <Disclaimer variant="block" data-walkthrough="optimize-disclaimer" />,
    );

    expect(
      container.querySelector('[data-walkthrough="optimize-disclaimer"]'),
    ).toBeTruthy();
    expect(container.querySelector("svg")).toBeTruthy();
    expect(container.textContent).toContain(DISCLAIMER_TEXT);
  });

  it("keeps inline mode free of block chrome", () => {
    const { container } = renderNote(<Disclaimer variant="inline" />);

    expect(container.querySelector("svg")).toBeNull();
  });
});
