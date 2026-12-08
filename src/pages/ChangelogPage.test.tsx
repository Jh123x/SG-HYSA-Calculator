import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ChangelogPage } from "./ChangelogPage";
import {
    CHANGELOG_ENTRIES,
    CHANGELOG_REPO_URL,
    latestChangelogDate,
} from "@/data/changelog";

function renderPage() {
    return render(
        <MemoryRouter>
            <ChangelogPage />
        </MemoryRouter>,
    );
}

describe("ChangelogPage", () => {
    it("renders every feature newest-first", () => {
        renderPage();
        expect(
            screen.getByRole("heading", {
                level: 1,
                name: "Calculator changelog",
            }),
        ).toBeTruthy();
        expect(
            screen.getByRole("heading", {
                level: 2,
                name: "Feature history",
            }),
        ).toBeTruthy();

        const list = screen.getByRole("list", {
            name: "Calculator feature changelog",
        });
        const items = within(list).getAllByRole("listitem");
        expect(items).toHaveLength(CHANGELOG_ENTRIES.length);
        expect(
            items.map((item) =>
                item.querySelector("time")?.getAttribute("datetime"),
            ),
        ).toEqual(CHANGELOG_ENTRIES.map((entry) => entry.date));
        expect(items[0]?.querySelector("time")?.getAttribute("datetime")).toBe(
            latestChangelogDate(),
        );
    });

    it("links every entry to its merged pull request", () => {
        renderPage();
        const list = screen.getByRole("list", {
            name: "Calculator feature changelog",
        });
        for (const entry of CHANGELOG_ENTRIES) {
            const link = within(list).getByRole("link", {
                name: `PR #${entry.pr}`,
            });
            expect(link.getAttribute("href")).toBe(
                `${CHANGELOG_REPO_URL}/pull/${entry.pr}`,
            );
        }
    });

    it("summarises the update count and latest merge date", () => {
        renderPage();
        expect(
            screen.getByText(`${CHANGELOG_ENTRIES.length} updates`),
        ).toBeTruthy();
        expect(screen.getByText(/^Latest /)).toBeTruthy();
    });

    it("links back to the calculator and the articles hub", () => {
        renderPage();
        expect(
            screen.getByRole("link", { name: /compare rates/i }).getAttribute(
                "href",
            ),
        ).toBe("/");
        expect(
            screen.getByRole("link", { name: /browse articles/i }).getAttribute(
                "href",
            ),
        ).toBe("/articles");
    });
});
