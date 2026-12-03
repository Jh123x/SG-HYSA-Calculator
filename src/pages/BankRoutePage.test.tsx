import { vi, describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { BankRoutePage } from "./BankRoutePage";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const LocationDisplay = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
};

function renderBankRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/bank/:bankId" element={<BankRoutePage />} />
        <Route
          path="/bank/:bankId/:accountSegment"
          element={<div>Account route</div>}
        />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe("BankRoutePage", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("renders the bank overview for a known bank", () => {
    renderBankRoute("/bank/uob");
    expect(screen.getAllByText("UOB").length).toBeGreaterThan(0);
    expect(screen.getByText("Accounts we track")).toBeDefined();
    expect(screen.getByText("UOB One")).toBeDefined();
    expect(screen.getByText(/other savings accounts/)).toBeDefined();
    expect(
      screen.getByRole("link", { name: /UOB One/ }).getAttribute("href"),
    ).toBe("/bank/uob/one-account");
    expect(screen.getByLabelText("MAS licence tier: Local Bank")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Official website/ }).getAttribute("href"),
    ).toBe("https://www.uob.com.sg/");
    expect(
      screen.getByText(/United Overseas Bank is a Singapore bank/),
    ).toBeDefined();
    expect(
      document.querySelector('img[src$="/uob/info/logo.webp"]'),
    ).toBeTruthy();
  });

  it("shows the Not a bank badge for non-bank providers", () => {
    renderBankRoute("/bank/chocolate");
    expect(screen.getByLabelText("Not a bank")).toBeTruthy();
    expect(screen.queryByLabelText(/^MAS licence tier:/)).toBeNull();
  });

  it("redirects a legacy account URL to the new path", () => {
    renderBankRoute("/bank/uob-one-account");
    expect(screen.getByTestId("location").textContent).toBe(
      "/bank/uob/one-account",
    );
  });

  it("redirects non-prefixed legacy account URLs", () => {
    renderBankRoute("/bank/mari-savings-account");
    expect(screen.getByTestId("location").textContent).toBe(
      "/bank/maribank/savings-account",
    );
  });

  it("redirects the non-bank provider legacy account URL", () => {
    renderBankRoute("/bank/chocolate-finance");
    expect(screen.getByTestId("location").textContent).toBe(
      "/bank/chocolate/savings",
    );
  });

  it("suggests a legacy account after fuzzy-matching bank then account", () => {
    renderBankRoute("/bank/uob-on-account");
    expect(screen.getByText(/Did you mean/)).toBeDefined();
    expect(
      screen.getByRole("link", { name: "UOB One" }).getAttribute("href"),
    ).toBe("/bank/uob/one-account");
  });

  it("offers a way back when nothing matches", () => {
    renderBankRoute("/bank/xyznothing");
    expect(screen.getByText(/couldn't find a bank/)).toBeDefined();
    expect(
      screen.getByRole("link", { name: "Back to the calculator" }),
    ).toBeDefined();
  });
});
