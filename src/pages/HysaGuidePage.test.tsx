import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { HysaGuidePage } from "./HysaGuidePage";
import { bankRegistry } from "@/banks";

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

    it("uses the article layout's on-page navigation and section anchors", () => {
        renderPage();

        const navs = screen.getAllByRole("navigation", {
            name: "On this page",
        });
        expect(navs).toHaveLength(2);
        expect(within(navs[0]).getAllByRole("button")).toHaveLength(7);

        for (const id of [
            "what-is-a-hysa",
            "compare-rates",
            "best-by-profile",
            "conditions",
            "open-an-account",
            "mistakes",
            "faqs",
        ]) {
            expect(document.getElementById(id)).toBeTruthy();
        }
    });

    it("links back to the calculator", () => {
        renderPage();
        const links = screen.getAllByRole("link", {
            name: /open the calculator/i,
        });
        expect(links.length).toBeGreaterThan(0);
        expect(links[0].getAttribute("href")).toBe("/");
    });

    it("links to the dedicated changelog", () => {
        renderPage();
        expect(
            screen.getByRole("link", { name: "changelog" }).getAttribute("href"),
        ).toBe("/changelog");
    });

    it("shows the canonical financial disclaimer", () => {
        renderPage();
        expect(
            screen.getByText(/Calculated from the conditions you enter/i),
        ).toBeTruthy();
        expect(
            screen
                .getByRole("link", { name: "Not financial advice" })
                .getAttribute("href"),
        ).toBe("/legal");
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
