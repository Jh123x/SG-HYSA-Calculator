import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { App } from "@/App";
import { HysaGuidePage } from "@/pages/HysaGuidePage";
import { OptimizePageView } from "@/pages/OptimizePage";
import { CurrentRatesTab } from "@/pages/CurrentRatesTab";
import { BankWebsiteLink } from "@/Components/BankWebsiteLink";
import { ShareButton } from "@/Components/ShareButton";
import { NewProfile } from "@/types/profile";
import { clearOptimizeCaches } from "@/logic/optimize";

const { mockUseMobile } = vi.hoisted(() => ({
    mockUseMobile: vi.fn(),
}));

vi.mock("@/hooks/useMobile", () => ({
    useMobile: mockUseMobile,
}));

const PROFILE = NewProfile({
    Savings: 100_000,
    Age: 30,
    Salary: 3_000,
    Spending: 500,
    GiroTransactions: 3,
});

const events = (): Array<Record<string, unknown>> => window.dataLayer ?? [];

const findEvent = (
    name: string,
): Record<string, unknown> | undefined =>
    events().find((entry) => entry.event === name);

const expectNoProfileValues = (): void => {
    const serialised = JSON.stringify(events());
    for (const value of [100_000, 30, 3_000, 500, 3]) {
        expect(serialised).not.toContain(String(value));
    }
};

beforeEach(() => {
    window.dataLayer = [];
    window.history.replaceState(null, "", "/");
    localStorage.clear();
    sessionStorage.clear();
    delete window.__hysaSharedProfile;
    clearOptimizeCaches();
    mockUseMobile.mockReturnValue({
        isMobile: false,
        isCompact: false,
        isShortLandscape: false,
    });
});

afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/");
    delete window.dataLayer;
    delete window.__hysaSharedProfile;
    localStorage.clear();
    sessionStorage.clear();
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "clipboard");
});

describe("conversion events", () => {
    it("emits calculator_engaged once on the first profile edit", async () => {
        render(<App />);

        const savings = await screen.findByLabelText(
            "Savings",
            {},
            { timeout: 15_000 },
        );
        fireEvent.change(savings, { target: { value: "10000" } });
        await waitFor(() =>
            expect(findEvent("calculator_engaged")).toEqual({
                event: "calculator_engaged",
            }),
        );

        fireEvent.change(savings, { target: { value: "20000" } });
        await new Promise((resolve) => setTimeout(resolve, 50));

        expect(
            events().filter((entry) => entry.event === "calculator_engaged"),
        ).toHaveLength(1);
        expect(JSON.stringify(events())).not.toContain("10000");
        expect(JSON.stringify(events())).not.toContain("20000");
        // Let the lazy homepage chart settle before the test ends.
        await waitFor(
            () =>
                expect(
                    document.querySelector(
                        '[data-walkthrough="interest-graph"]',
                    ),
                ).not.toBeNull(),
            { timeout: 15_000 },
        );
    }, 20_000);

    it("emits guide_cta_click when the guide links to the calculator", () => {
        render(
            <MemoryRouter>
                <HysaGuidePage />
            </MemoryRouter>,
        );

        fireEvent.click(
            screen.getAllByRole("link", { name: /open (the )?calculator/i })[0],
        );

        expect(findEvent("guide_cta_click")).toEqual({
            event: "guide_cta_click",
        });
    });

    it("emits optimize_viewed when the optimize page mounts", async () => {
        render(
            <MemoryRouter>
                <OptimizePageView profile={PROFILE} />
            </MemoryRouter>,
        );

        await waitFor(() =>
            expect(findEvent("optimize_viewed")).toEqual({
                event: "optimize_viewed",
            }),
        );
        expectNoProfileValues();
    });

    it("emits share_clicked with the surface and no profile data", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: { writeText },
        });

        render(
            <ShareButton
                profile={NewProfile({ Savings: 50_000 })}
                surface="optimize"
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: /Share/ }));

        await waitFor(() =>
            expect(findEvent("share_clicked")).toEqual({
                event: "share_clicked",
                surface: "optimize",
            }),
        );
        expect(JSON.stringify(events())).not.toContain("50000");
    });

    it("emits sort_changed with the selected column only", async () => {
        render(
            <MemoryRouter>
                <CurrentRatesTab profile={NewProfile({ Savings: 50_000 })} />
            </MemoryRouter>,
        );

        const select = await screen.findByRole("combobox", {
            name: "Sort accounts by",
        });
        fireEvent.mouseDown(select);
        fireEvent.click(await screen.findByRole("option", { name: "Account Name" }));

        await waitFor(() =>
            expect(findEvent("sort_changed")).toEqual({
                event: "sort_changed",
                column: "name",
            }),
        );
        expect(JSON.stringify(events())).not.toContain("50000");
    });

    it("emits a sort event when only the direction changes", () => {
        render(
            <MemoryRouter>
                <CurrentRatesTab profile={NewProfile({ Savings: 50_000 })} />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Asc sort" }));

        expect(findEvent("sort_changed")).toEqual({
            event: "sort_changed",
            column: "effectiveInterest",
        });
    });

    it("emits account_opened and outbound_bank_click for an account link", () => {
        render(<BankWebsiteLink bankSlug="uob-one-account" />);

        fireEvent.click(screen.getByRole("link", { name: /Visit website/i }));

        expect(findEvent("account_opened")).toEqual({
            event: "account_opened",
            slug: "uob-one-account",
        });
        expect(findEvent("outbound_bank_click")).toEqual({
            event: "outbound_bank_click",
            slug: "uob-one-account",
        });
        expect(JSON.stringify(events())).not.toContain("100000");
    });
});
