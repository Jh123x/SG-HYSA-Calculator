import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InstalledAppNav } from "./InstalledAppNav";

const { mockUseMobile, mockUseInstalledApp } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
  mockUseInstalledApp: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({ useMobile: mockUseMobile }));
vi.mock("@/hooks/useInstalledApp", () => ({
  useInstalledApp: mockUseInstalledApp,
}));
vi.mock("@/data/prefetch", () => ({ prefetchRoute: vi.fn() }));

const renderNav = (path = "/") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <InstalledAppNav />
    </MemoryRouter>,
  );

beforeEach(() => {
  mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  mockUseInstalledApp.mockReturnValue(true);
});

describe("InstalledAppNav", () => {
  it("renders the four app tabs when installed on a phone", () => {
    renderNav();
    const nav = screen.getByRole("navigation", { name: "App navigation" });
    expect(nav).toBeTruthy();
    expect(screen.getByRole("link", { name: "Rates" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "History" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Optimize" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "FAQs" })).toBeTruthy();
  });

  it("marks the current tab", () => {
    renderNav("/history");
    expect(
      screen.getByRole("link", { name: "History" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen.getByRole("link", { name: "Rates" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("treats bank detail pages as part of the rates tab", () => {
    renderNav("/bank/ocbc/360-account");
    expect(
      screen.getByRole("link", { name: "Rates" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("stays hidden in a browser tab", () => {
    mockUseInstalledApp.mockReturnValue(false);
    const { container } = renderNav();
    expect(container.childElementCount).toBe(0);
  });

  it("stays hidden on desktop even when installed", () => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
    const { container } = renderNav();
    expect(container.childElementCount).toBe(0);
  });
});
