import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { LegalPage } from "./LegalPage";
import { SITE_URL } from "@/seo/site";

function renderPage() {
  return render(
    <MemoryRouter>
      <LegalPage />
    </MemoryRouter>,
  );
}

describe("LegalPage", () => {
  it("says the calculator is independent and not financial advice", () => {
    renderPage();

    expect(screen.getByText(/independent comparison calculator/i)).toBeTruthy();
    expect(screen.getByText(/Nothing on this site is financial advice/i)).toBeTruthy();
    expect(screen.getByText(/not affiliated with/i).textContent).toMatch(
      /any bank/i,
    );
    expect(screen.getByText(/Monetary Authority of Singapore \(MAS\)/i)).toBeTruthy();
  });

  it("explains where profile data lives and how sharing works", () => {
    renderPage();

    expect(screen.getByText(/saved to localStorage/i)).toBeTruthy();
    expect(screen.getByText(/no server-side storage of profiles/i)).toBeTruthy();
    expect(screen.getByText(/mirrored into the page URL/i)).toBeTruthy();
    expect(screen.getByText(/There is no account, no sign-in/i)).toBeTruthy();
  });

  it("names the analytics container and says profile values are excluded", () => {
    renderPage();

    expect(screen.getByText(/Google Tag Manager container/i)).toBeTruthy();
    expect(screen.getByText("GTM-NWMPBXKM")).toBeTruthy();
    expect(screen.getByText(/runs Google Analytics 4/i)).toBeTruthy();
    expect(screen.getByText(/profile values are not sent to analytics/i)).toBeTruthy();
    expect(screen.getByText(/removed from the address bar/i)).toBeTruthy();
  });

  it("uses the article layout's on-page navigation and section anchors", () => {
    renderPage();

    const navs = screen.getAllByRole("navigation", { name: "On this page" });
    expect(navs).toHaveLength(2);
    expect(within(navs[0]).getAllByRole("button")).toHaveLength(6);

    for (const id of [
      "what-this-site-is",
      "your-profile-data",
      "analytics",
      "links-to-bank-sites",
      "accuracy",
      "contact",
    ]) {
      expect(document.getElementById(id)).toBeTruthy();
      expect(document.getElementById(`${id}-heading`)).toBeTruthy();
    }
  });

  it("renders the review month from the constant", () => {
    renderPage();

    expect(
      screen.getAllByText("Last updated: December 2026").length,
    ).toBeGreaterThan(0);
  });

  it("links to the GitHub issues page already used by the footer", () => {
    renderPage();

    const link = screen.getByRole("link", { name: "GitHub issues page" });
    expect(link.getAttribute("href")).toBe(
      "https://github.com/Jh123x/SG-HYSA-Calculator/issues",
    );
  });

  it("sets its own canonical URL", () => {
    renderPage();

    expect(
      document.head
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href"),
    ).toBe(`${SITE_URL}/legal`);
  });
});
