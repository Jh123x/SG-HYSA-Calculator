import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { CompareIndexPage } from "./CompareIndexPage";
import { ComparisonPage } from "./ComparisonPage";
import { COMPARISONS, comparisonPath } from "@/data/comparisons";
import { SITE_URL } from "@/seo/site";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/compare" element={<CompareIndexPage />} />
        <Route path="/compare/:slug" element={<ComparisonPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("CompareIndexPage", () => {
  it("lists every comparison with a link to its page", () => {
    renderAt("/compare");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /head-to-head savings account comparisons/i,
      }),
    ).toBeTruthy();
    for (const comparison of COMPARISONS) {
      const link = screen.getByRole("link", { name: comparison.title });
      expect(link.getAttribute("href")).toBe(comparisonPath(comparison.slug));
    }
  });
});

describe("ComparisonPage", () => {
  const comparison = COMPARISONS[0];

  it("renders the comparison and sets its canonical", () => {
    renderAt(comparisonPath(comparison.slug));

    expect(
      screen.getByRole("heading", { level: 1, name: comparison.title }),
    ).toBeTruthy();
    expect(
      document.head
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href"),
    ).toBe(`${SITE_URL}/compare/${comparison.slug}`);
  });

  it("renders the not-found view for an unknown slug", () => {
    renderAt("/compare/not-a-real-comparison");

    expect(
      screen.getByRole("heading", { name: /page not found/i }),
    ).toBeTruthy();
  });
});
