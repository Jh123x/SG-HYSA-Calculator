import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { ARTICLES } from "@/data/articles";
import { latestRateDate } from "@/seo/accounts";
import { ArticlePage } from "./ArticlePage";

const RATE_WATCH_ARTICLES = ARTICLES.filter(
  (article) => article.category === "rate-watch",
);

function renderArticle(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/articles/${slug}`]}>
      <Routes>
        <Route path="/articles/:slug" element={<ArticlePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("rate-watch compliance block", () => {
  for (const article of RATE_WATCH_ARTICLES) {
    it(`${article.slug} renders dates, sources and the legal notes`, () => {
      renderArticle(article.slug);

      const block = screen.getByRole("region", {
        name: /rate-watch compliance/i,
      });

      expect(within(block).getByText("Effective date")).toBeTruthy();
      expect(
        block.querySelector(`time[datetime="${article.effectiveDate}"]`),
      ).toBeTruthy();

      expect(within(block).getByText("Data date")).toBeTruthy();
      expect(
        block.querySelector(`time[datetime="${latestRateDate()}"]`),
      ).toBeTruthy();

      expect(within(block).getByText(article.referenceProfile!)).toBeTruthy();
      expect(
        within(block).getByText(/conditions may have changed/i),
      ).toBeTruthy();
      expect(
        within(block).getByText(/not financial advice/i),
      ).toBeTruthy();
      expect(within(block).getByText(/not affiliated/i)).toBeTruthy();

      for (const source of article.sources ?? []) {
        const link = within(block).getByRole("link", {
          name: source.label,
        });
        expect(link.getAttribute("href")).toBe(source.url);
        expect(link.getAttribute("target")).toBe("_blank");
      }
    });
  }

  it("is absent from articles that are not rate-watch posts", () => {
    const explainer = ARTICLES.find(
      (article) => article.category === "explainer",
    );
    expect(explainer).toBeDefined();
    renderArticle(explainer!.slug);

    expect(
      screen.queryByRole("region", { name: /rate-watch compliance/i }),
    ).toBeNull();
  });
});
