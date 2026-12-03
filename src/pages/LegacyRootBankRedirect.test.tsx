import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { LegacyRootBankRedirect } from "./LegacyRootBankRedirect";

const LocationDisplay = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
};

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/:legacySlug" element={<LegacyRootBankRedirect />} />
        <Route path="/bank/:bankId" element={<div>Bank page</div>} />
        <Route
          path="/bank/:bankId/:accountSegment"
          element={<div>Account page</div>}
        />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe("LegacyRootBankRedirect", () => {
  it("redirects an old root-level account slug to the canonical path", () => {
    renderAt("/uob-one-account");
    expect(screen.getByTestId("location").textContent).toBe(
      "/bank/uob/one-account",
    );
  });

  it("redirects non-prefixed account slugs", () => {
    renderAt("/mari-savings-account");
    expect(screen.getByTestId("location").textContent).toBe(
      "/bank/maribank/savings-account",
    );
  });

  it("redirects a bare bank segment to the bank overview", () => {
    renderAt("/uob");
    expect(screen.getByTestId("location").textContent).toBe("/bank/uob");
  });

  it("suggests a fuzzy account path for a typo", () => {
    renderAt("/uob-on-account");
    expect(screen.getByText(/Did you mean/)).toBeDefined();
    expect(
      screen.getByRole("link", { name: "UOB One" }).getAttribute("href"),
    ).toBe("/bank/uob/one-account");
  });
});
