import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { HysaGuidePage } from "./HysaGuidePage";
import { bankRegistry } from "@/banks";
import {
    CHANGELOG_ENTRIES,
    CHANGELOG_REPO_URL,
    latestChangelogDate,
} from "@/data/changelog";

function renderPage() {
    return render(
        <MemoryRouter>
            <HysaGuidePage />
        </MemoryRouter>,
    );
}

describe("HysaGuidePage", () => {
    it("targets the head term in the page heading", () => {
        renderPage();
        expect(
            screen.getByRole("heading", {
                level: 1,
                name: "High Yield Savings Account Singapore",
            }),
        ).toBeTruthy();
    });

    it("renders a comparison row for every tracked account", () => {
        renderPage();
        const table = screen.getByRole("table", {
            name: /Singapore high-yield savings account rates/i,
        });
        for (const account of bankRegistry.accounts) {
            expect(
                within(table).getByRole("link", { name: account.name }),
            ).toBeTruthy();
        }
    });

    it("keeps the FAQ answers visible for the FAQPage schema", () => {
        renderPage();
        expect(
            screen.getByRole("heading", {
                level: 3,
                name: "What is the best high-yield savings account in Singapore?",
            }),
        ).toBeTruthy();
        expect(
            screen.getByText(/There is no single best account/i),
        ).toBeTruthy();
    });

    it("links back to the calculator", () => {
        renderPage();
        const links = screen.getAllByRole("link", {
            name: /open the calculator/i,
        });
        expect(links.length).toBeGreaterThan(0);
        expect(links[0].getAttribute("href")).toBe("/");
    });

    it("lists the newest feature first in the changelog", () => {
        renderPage();
        expect(
            screen.getByRole("heading", {
                level: 2,
                name: "What's new in the calculator",
            }),
        ).toBeTruthy();
        expect(
            screen.getByRole("link", { name: "What's new" }).getAttribute("href"),
        ).toBe("#changelog");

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

    it("links each changelog entry to its merged pull request", () => {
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

    it("carries enough editorial copy to compete for an informational query", () => {
        const { container } = renderPage();
        const words = (container.textContent ?? "")
            .replace(/\s+/g, " ")
            .trim()
            .split(" ")
            .filter(Boolean);
        expect(words.length).toBeGreaterThan(1_200);
    });
});
