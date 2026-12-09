import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { ArticlesPage } from "./ArticlesPage";
import { ArticlePage } from "./ArticlePage";
import { ARTICLES } from "@/data/articles";

function renderArticles() {
    return render(
        <MemoryRouter initialEntries={["/articles"]}>
            <Routes>
                <Route path="/articles" element={<ArticlesPage />} />
            </Routes>
        </MemoryRouter>,
    );
}

function renderArticle(slug: string) {
    return render(
        <MemoryRouter initialEntries={[`/articles/${slug}`]}>
            <Routes>
                <Route path="/articles/:slug" element={<ArticlePage />} />
            </Routes>
        </MemoryRouter>,
    );
}

describe("ArticlesPage", () => {
    it("lists every article and links to its detail page", () => {
        renderArticles();

        expect(
            screen.getByRole("heading", {
                level: 1,
                name: /savings articles & rate updates/i,
            }),
        ).toBeTruthy();

        for (const article of ARTICLES) {
            const links = screen.getAllByRole("link", {
                name: new RegExp(article.title, "i"),
            });
            expect(links.length).toBeGreaterThan(0);
            expect(links[0].getAttribute("href")).toBe(
                `/articles/${article.slug}`,
            );
        }
    });

    it("filters to the selected category", () => {
        renderArticles();
        const explainers = ARTICLES.filter(
            (article) => article.category === "explainer",
        );
        const rateWatches = ARTICLES.filter(
            (article) => article.category === "rate-watch",
        );

        const filter = screen.getByRole("button", { name: /rate watch/i });
        fireEvent.click(filter);

        for (const article of rateWatches) {
            expect(
                screen.getByRole("link", {
                    name: new RegExp(article.title, "i"),
                }),
            ).toBeTruthy();
        }
        for (const article of explainers) {
            expect(
                screen.queryByRole("link", {
                    name: new RegExp(article.title, "i"),
                }),
            ).toBeNull();
        }
    });

    it("pins the HYSA guide and changelog below the filters", () => {
        renderArticles();

        const pinned = screen.getByRole("region", { name: "Pinned posts" });
        const guide = within(pinned).getByRole("link", {
            name: /read the guide/i,
        });
        expect(guide.getAttribute("href")).toBe(
            "/high-yield-savings-account-singapore",
        );

        const changelog = within(pinned).getByRole("link", {
            name: /view changelog/i,
        });
        expect(changelog.getAttribute("href")).toBe("/changelog");
        expect(within(pinned).getAllByText("Pinned")).toHaveLength(2);

        const isAfter = (node: HTMLElement) =>
            Boolean(
                node.compareDocumentPosition(pinned) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            );
        const isBefore = (node: HTMLElement) =>
            Boolean(
                pinned.compareDocumentPosition(node) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            );

        expect(
            isAfter(
                screen.getByRole("navigation", { name: /filter articles/i }),
            ),
        ).toBe(true);
        for (const article of ARTICLES) {
            expect(
                isBefore(
                    screen.getByRole("link", {
                        name: new RegExp(article.title, "i"),
                    }),
                ),
            ).toBe(true);
        }
    });

    it("keeps both pinned posts visible while filtering", () => {
        renderArticles();
        fireEvent.click(screen.getByRole("button", { name: /^explainer$/i }));

        const pinned = screen.getByRole("region", { name: "Pinned posts" });
        expect(
            within(pinned).getByRole("link", { name: /read the guide/i }),
        ).toBeTruthy();
        expect(
            within(pinned).getByRole("link", { name: /view changelog/i }),
        ).toBeTruthy();
    });
});

describe("ArticlePage", () => {
    it("renders the article, its tables and its visible FAQ", () => {
        const article = ARTICLES.find(
            (entry) => entry.slug === "high-yield-savings-account-vs-fixed-deposit",
        )!;
        renderArticle(article.slug);

        expect(
            screen.getByRole("heading", { level: 1, name: article.title }),
        ).toBeTruthy();
        expect(
            screen.getByRole("heading", {
                level: 2,
                name: /frequently asked questions/i,
            }),
        ).toBeTruthy();
        expect(screen.getByText(/Is a fixed deposit safer/i)).toBeTruthy();
        expect(screen.getAllByRole("table").length).toBeGreaterThan(0);
    });

    it("explains MAS licence tiers with links to MAS sources", () => {
        renderArticle("mas-bank-licence-tiers-explained");

        expect(
            screen.getByRole("heading", {
                level: 1,
                name: "MAS Bank Licence Tiers Explained",
            }),
        ).toBeTruthy();
        expect(screen.getAllByText(/Qualifying Full Bank/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Wholesale Bank/i).length).toBeGreaterThan(0);

        const masLinks = screen
            .getAllByRole("link")
            .filter((link) => link.getAttribute("href")?.includes("mas.gov.sg"));
        expect(masLinks.length).toBeGreaterThan(3);
    });

    it("renders a live account-rate table for the no-salary-credit article", () => {
        renderArticle("best-savings-account-without-salary-credit-singapore");

        const table = screen.getByRole("table", {
            name: /savings account rates without salary credit/i,
        });
        expect(within(table).getByText("Mari Savings")).toBeTruthy();
        expect(within(table).getByText("GXS Savings")).toBeTruthy();
        expect(within(table).getByText("CIMB FastSaver")).toBeTruthy();
    });

    it("renders a dated rate-change table for the rate watch article", () => {
        renderArticle("singapore-savings-rate-changes-2026");

        const table = screen.getByRole("table", {
            name: /savings rate changes in 2026/i,
        });
        expect(within(table).getAllByRole("row").length).toBeGreaterThan(1);
    });

    it("renders a comparison article with the live rate table and account links", () => {
        const article = ARTICLES.find(
            (entry) => entry.slug === "uob-one-vs-ocbc-360",
        )!;
        renderArticle(article.slug);

        expect(
            screen.getByRole("heading", { level: 1, name: article.title }),
        ).toBeTruthy();
        expect(screen.getByText(/Verdict/i)).toBeTruthy();

        const table = screen.getByRole("table", {
            name: /interest rate comparison/i,
        });
        expect(within(table).getByText("UOB One")).toBeTruthy();
        expect(within(table).getByText("OCBC 360")).toBeTruthy();

        expect(
            screen.getByRole("heading", {
                level: 2,
                name: /frequently asked questions/i,
            }),
        ).toBeTruthy();
        expect(
            screen.getByText(/Is UOB One or OCBC 360 better in 2026/i),
        ).toBeTruthy();

        for (const path of ["/bank/uob/one-account", "/bank/ocbc/360-account"]) {
            expect(
                screen
                    .getAllByRole("link")
                    .some((link) => link.getAttribute("href") === path),
            ).toBe(true);
        }

        expect(
            document.head
                .querySelector('link[rel="canonical"]')
                ?.getAttribute("href"),
        ).toBe(`https://hysa.jh123x.com/articles/${article.slug}`);
    });

    it("shows the not-found page for an unknown slug", () => {
        renderArticle("not-a-real-article");
        expect(
            screen.getByRole("heading", { level: 1, name: /page not found/i }),
        ).toBeTruthy();
    });
});
