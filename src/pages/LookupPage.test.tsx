import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { LookupPage } from "./LookupPage";

function renderPage() {
    return render(
        <MemoryRouter>
            <LookupPage />
        </MemoryRouter>,
    );
}

function search(value: string) {
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value } });
    return input;
}

describe("LookupPage", () => {
    it("shows popular lookups before a query", () => {
        renderPage();
        expect(
            screen.getByRole("heading", {
                level: 1,
                name: /find a rate, account or answer/i,
            }),
        ).toBeTruthy();
        expect(screen.getByText("Popular lookups")).toBeTruthy();
        expect(screen.getByText("OCBC 360")).toBeTruthy();
    });

    it("finds an account and links to its detail page", () => {
        renderPage();
        search("OCBC 360");

        const links = screen.getAllByRole("link", { name: /OCBC 360/i });
        expect(
            links.some(
                (link) =>
                    link.getAttribute("href") === "/bank/ocbc/360-account",
            ),
        ).toBe(true);
    });

    it("finds an article by topic", () => {
        renderPage();
        search("fixed deposit");

        const links = screen.getAllByRole("link", {
            name: /fixed deposit/i,
        });
        expect(
            links.some((link) =>
                link
                    .getAttribute("href")
                    ?.startsWith("/articles/"),
            ),
        ).toBe(true);
    });

    it("finds a FAQ answer and deep-links to it", () => {
        renderPage();
        search("SDIC");

        const links = screen.getAllByRole("link", { name: /SDIC/i });
        expect(
            links.some((link) =>
                link.getAttribute("href")?.startsWith("/faq#faq-"),
            ),
        ).toBe(true);
    });

    it("shows an empty state when nothing matches", () => {
        renderPage();
        search("zzzz-not-a-real-account");

        expect(screen.getByText(/no match for/i)).toBeTruthy();
        expect(screen.getByText(/0 results for/i)).toBeTruthy();
    });
});
