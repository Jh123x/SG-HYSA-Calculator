/**
 * Feature changelog for the calculator, rendered on the HYSA guide page.
 *
 * Every entry is one pull request that shipped a visitor-facing feature. The
 * date is the day that pull request merged into `main`, so the list is a
 * factual record of when each part of the tool became available. Pure rate
 * updates are deliberately excluded: those are tracked per account as dated
 * `RateSnapshot`s and surface on the rate history page instead.
 *
 * Keep the list newest-first; `latestChangelogDate()` relies on that order and
 * `changelog.test.ts` guards it.
 */

export interface ChangelogLink {
    /** In-app route that shipped with the feature. */
    path: string;
    label: string;
}

export interface ChangelogEntry {
    /** ISO date (YYYY-MM-DD) the pull request merged into `main`. */
    date: string;
    /** Short, user-facing name of the shipped feature. */
    title: string;
    /** One or two sentences on what changed for visitors. */
    description: string;
    /** Pull request number in Jh123x/SG-HYSA-Calculator. */
    pr: number;
    /** Pages a reader can open to try the feature. */
    links?: readonly ChangelogLink[];
}

export const CHANGELOG_REPO_URL =
    "https://github.com/Jh123x/SG-HYSA-Calculator";

export const CHANGELOG_ENTRIES: readonly ChangelogEntry[] = [
    {
        date: "2026-12-08",
        pr: 107,
        title: "A full-width articles hub",
        description:
            "The articles page now uses the full page width, shows every article at the same card size, and keeps the pinned guide and changelog directly under the filters.",
        links: [{ path: "/articles", label: "Articles" }],
    },
    {
        date: "2026-12-08",
        pr: 106,
        title: "Article hub, pinned guide and changelog page",
        description:
            "The articles hub pins the HYSA guide and a dated changelog above the feed, and the calculator's feature history now has a page of its own.",
        links: [
            { path: "/articles", label: "Articles" },
            { path: "/changelog", label: "Changelog" },
            {
                path: "/high-yield-savings-account-singapore",
                label: "HYSA guide",
            },
        ],
    },
    {
        date: "2026-12-08",
        pr: 104,
        title: "UOB Stash, OCBC Savings and POSB Savings",
        description:
            "Three more accounts are compared with their own rate history and detail pages, including the always-available POSB Savings account.",
        links: [
            { path: "/bank/uob/stash-account", label: "UOB Stash" },
            { path: "/bank/ocbc/savings-account", label: "OCBC Savings" },
            { path: "/bank/dbs/posb-savings-account", label: "POSB Savings" },
        ],
    },
    {
        date: "2026-12-08",
        pr: 103,
        title: "Installed-app navigation and landscape charts",
        description:
            "Installed phones get a persistent bottom tab bar, an offline banner, a one-tap update reload and the native share sheet. The comparison chart also fits a phone held sideways.",
    },
    {
        date: "2026-12-04",
        pr: 96,
        title: "This guide, articles and search",
        description:
            "The High Yield Savings Account Singapore guide shipped alongside a dated articles hub and a single lookup search across accounts, banks, articles and FAQ answers.",
        links: [
            { path: "/articles", label: "Articles" },
            { path: "/lookup", label: "Lookup" },
        ],
    },
    {
        date: "2026-12-03",
        pr: 89,
        title: "Bank overview pages",
        description:
            "Every provider now has an overview page listing its tracked accounts, and account pages use the /bank/<bank>/<account> address. Older links redirect to the new one.",
    },
    {
        date: "2026-12-03",
        pr: 87,
        title: "Age as a profile input",
        description:
            "Age moved into the main input row. Accounts with an age limit show “Set age” and stay out of the ranking until you enter one, instead of showing 0.00%.",
    },
    {
        date: "2026-12-03",
        pr: 86,
        title: "MAS licence tier guide",
        description:
            "Banks are labelled with their MAS licence tier, non-bank providers are marked as such, and the tier guide explains what each licence covers.",
        links: [{ path: "/tiers", label: "Tier guide" }],
    },
    {
        date: "2026-12-03",
        pr: 85,
        title: "CIMB FastSaver",
        description:
            "CIMB FastSaver joined the comparison with its salary-credit and card-spend add-ons and its rate history back to 2022.",
        links: [{ path: "/bank/cimb/fastsaver", label: "CIMB FastSaver" }],
    },
    {
        date: "2026-12-03",
        pr: 82,
        title: "Every chart series by default",
        description:
            "The interest-versus-savings chart starts with every account plotted, with select-all and deselect-all controls for trimming the list.",
    },
    {
        date: "2026-12-03",
        pr: 81,
        title: "HSBC Everyday Global",
        description:
            "HSBC Everyday Global is compared with its Rewards+ bonus categories, balance cap and rate history.",
        links: [
            {
                path: "/bank/hsbc/everyday-global",
                label: "HSBC Everyday Global",
            },
        ],
    },
    {
        date: "2026-12-02",
        pr: 80,
        title: "Full-width phone charts and mobile tours",
        description:
            "The comparison chart runs edge to edge on phones with a scrollable legend and a touch tooltip, and every walkthrough is captured for both desktop and mobile.",
    },
    {
        date: "2026-12-01",
        pr: 77,
        title: "Narrated walkthroughs",
        description:
            "Short narrated tours of the calculator, rate history and optimize flows, with written steps and a transcript under each video.",
        links: [{ path: "/walkthrough", label: "Walkthroughs" }],
    },
    {
        date: "2026-11-30",
        pr: 75,
        title: "Optimize page",
        description:
            "Start from your profile and see the next salary, spending, GIRO, insurance or balance change worth making, with the extra interest and any annual cost.",
        links: [{ path: "/optimize", label: "Optimize" }],
    },
    {
        date: "2026-11-30",
        pr: 74,
        title: "Announced rate changes",
        description:
            "Future-dated rate snapshots appear as their own cards and dashed chart lines instead of replacing the current rate before it changes.",
    },
    {
        date: "2026-07-09",
        pr: 56,
        title: "Dashboard redesign",
        description:
            "The calculator moved to a dark card dashboard with a compact input panel, account cards and a simplified three-column comparison table.",
    },
    {
        date: "2026-07-03",
        pr: 42,
        title: "Trust Bank Flex Plan",
        description:
            "Trust Bank's Flex Plan is compared with its bonus-scoop categories and dated rate history.",
        links: [{ path: "/bank/trust/flex", label: "Trust Bank Flex" }],
    },
    {
        date: "2026-06-22",
        pr: 41,
        title: "FAQ question index",
        description:
            "A sticky question index tracks the FAQ you are reading; on phones it becomes a scrollable row of chips above the answers.",
        links: [{ path: "/faq", label: "FAQ" }],
    },
    {
        date: "2026-06-22",
        pr: 40,
        title: "Card-based layout",
        description:
            "The comparison table became account cards on mobile, in a single-column layout that puts the inputs first.",
    },
    {
        date: "2026-06-18",
        pr: 38,
        title: "Shareable profile URLs",
        description:
            "Your inputs are serialised into the URL, so a shared link opens the same savings, salary and spending profile on another device.",
    },
    {
        date: "2026-06-17",
        pr: 36,
        title: "FAQ page",
        description:
            "A dedicated FAQ page with answers visible by default, per-question anchors and FAQPage structured data, plus a short accordion on the calculator.",
        links: [{ path: "/faq", label: "FAQ" }],
    },
    {
        date: "2026-06-15",
        pr: 34,
        title: "Row actions",
        description:
            "Each account row gained one-click links to the bank's official website and to its rate history.",
    },
    {
        date: "2026-06-14",
        pr: 32,
        title: "Rate history",
        description:
            "A rate history view plots each account's effective interest rate over time and lists every dated rate change with its source.",
        links: [{ path: "/history", label: "Rate history" }],
    },
    {
        date: "2026-06-12",
        pr: 31,
        title: "Savings reference line",
        description:
            "A dashed vertical line marks your current savings amount on the interest chart, so you can see where you sit on every curve.",
    },
];

/**
 * Newest merge date in the changelog. The guide uses it as its `dateModified`
 * so a shipped feature refreshes the page even when no bank rate has changed.
 */
export function latestChangelogDate(): string {
    return CHANGELOG_ENTRIES[0]?.date ?? "";
}

/** GitHub pull request URL for one changelog entry. */
export function changelogPrUrl(entry: ChangelogEntry): string {
    return `${CHANGELOG_REPO_URL}/pull/${entry.pr}`;
}
