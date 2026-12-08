import type { Profile } from "@/types/profile";
import type {
  WalkthroughDevice,
  WalkthroughFlow,
  WalkthroughStep,
} from "./types";

/**
 * A realistic profile used for every recorded demo.
 *
 * It is deliberately mid-range: several banks have actions to offer, but the
 * "best account" is not maxed out, so the Optimize flow has candidates.
 */
const WALKTHROUGH_DEMO_PROFILE: Profile = {
  Savings: 60_000,
  Age: 30,
  Salary: 4_500,
  Spending: 800,
  Investment: 0,
  Insurance: 0,
  GiroTransactions: 3,
  MonthlyAccIncrease: 500,
  LoanInstallment: 0,
  OneTimeLoan: 0,
  IsNTUCMember: true,
  ReferredCustomer: false,
  IsShopeeVip: false,
  PayNowReceived: 0,
  FXSpend: 0,
};

const eirFlow: WalkthroughFlow = {
  id: "eir",
  title: "Compare EIR and yearly interest",
  shortTitle: "EIR & yearly interest",
  tagline: "Find the account that pays you the most for your balance.",
  summary:
    "Start from your profile, rank every supported account by effective interest rate (EIR) or by the dollars you would earn this year, and read the comparison chart.",
  route: "/",
  demoProfile: WALKTHROUGH_DEMO_PROFILE,
  learn: [
    "How your Savings, Age, Salary and Spending inputs change every result.",
    "The difference between EIR (% p.a.) and yearly interest ($).",
    "How to sort the comparison and read the best account for your profile.",
    "How the chart compares projected interest up to a $200,000 balance.",
  ],
  tips: [
    "EIR already accounts for tiering and bonus conditions, so it is the fairest way to compare different account structures.",
    "Yearly interest is the dollar amount you would earn on your current balance over a year.",
    "Click any account card to open its full rate history and current conditions.",
  ],
  steps: [
    {
      id: "open",
      caption: "Open the calculator. This one ah, all the numbers follow your profile one.",
      narration:
        "Open the calculator. This one ah, all the numbers follow your own savings profile one, not some average.",
      actions: [{ kind: "goto", path: "/", description: "Open the current rates page" }],
    },
    {
      id: "profile",
      caption: "Key in Savings, Age, Salary and Spending — everything update straight away one.",
      narration:
        "Just key in your savings, age, monthly salary and card spending. Some accounts are age-gated, so include your age. Everything updates straight away one, no need to press anything.",
      actions: [
        {
          kind: "fill",
          selector: '[data-walkthrough="input-savings"] input',
          value: "50000",
          description: "Set Savings to $50,000",
        },
        {
          kind: "fill",
          selector: '[data-walkthrough="input-age"] input',
          value: "30",
          description: "Set Age to 30",
        },
      ],
      highlight: '[data-walkthrough="profile-inputs"]',
      cursorSelector: '[data-walkthrough="input-savings"] input',
    },
    {
      id: "more-cta",
      caption: "Need more fields? Click More to show everything.",
      narration:
        "Need GIRO, loans or the other fields? Click More to show everything.",
      highlight: '[data-walkthrough="profile-more"]',
      expectText: "More",
    },
    {
      id: "more",
      caption: "All fields visible now — fill in the ones that apply to you.",
      narration:
        "All fields are visible now. Fill in the ones that match your accounts, and the comparison will use them.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="profile-more"]',
          description: "Expand the additional profile fields",
        },
      ],
      highlight: '[data-walkthrough="profile-more-fields"]',
    },
    {
      id: "sort",
      caption: "Sort by EIR — best rate sure go to the top one.",
      narration:
        "Use the sort menu to rank by effective interest rate, or by the yearly interest you actually earn. Best rate sure go to the top one.",
      actions: [
        { kind: "click", selector: '[data-walkthrough="sort-select"]', description: "Open the sort menu" },
        {
          kind: "click",
          selector: '[data-walkthrough="sort-option-effectiveInterest"]',
          description: "Choose the EIR sort option",
        },
      ],
      highlight: '[data-walkthrough="sort-select"]',
    },
    {
      id: "best",
      caption: "Top card = highest EIR for your profile. That one best already.",
      narration:
        "The first card is the account with the highest effective interest rate for your inputs. That one is your best pick already, can already.",
      highlight: '[data-walkthrough="rate-card-best"]',
    },
    {
      id: "yearly",
      caption: "Yearly interest show the actual dollars you earn in one year.",
      narration:
        "Yearly interest show the actual dollars you earn over one year, based on your current balance. Not just the percentage.",
      highlight: '[data-walkthrough="rate-yearly-best"]',
    },
    {
      id: "graph",
      caption: "See how the interest compare from $0 all the way to $200,000.",
      narration:
        "The chart compare projected interest for every account, from zero all the way up to two hundred thousand dollars. One glance can see already.",
      highlight: '[data-walkthrough="interest-graph-chart"]',
    },
    {
      id: "inspect",
      caption: "Hover or swipe the chart to check any balance.",
      narration:
        "Hover or swipe across the chart to check the interest for any balance, not just your own one. Every plotted point can see one.",
      actions: [
        {
          kind: "hover",
          selector:
            '[data-walkthrough="interest-graph-chart"] .MuiChartsSurface-root',
          position: { x: 0.62, y: 0.46 },
          description: "Hover the middle of the comparison chart",
        },
      ],
      highlight: '[data-walkthrough="interest-graph-chart"]',
      cursorPosition: { x: 0.62, y: 0.46 },
    },
    {
      id: "next",
      caption: "Want better? Optimize will show you the next step one.",
      narration:
        "Want to do better? Optimize will show you the one-step changes that can unlock a better rate one. Steady lah.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-cta"]',
          description: "Open the Optimize page from the CTA",
        },
      ],
      highlight: '[data-walkthrough="optimize-conditions"]',
    },
  ],
};

const historyFlow: WalkthroughFlow = {
  id: "history",
  title: "Track historical rates",
  shortTitle: "Historical rates",
  tagline: "See how an account's rate changed over time before you commit.",
  summary:
    "Compare up to five accounts on one timeline, switch between EIR and yearly interest, then open a bank to read every rate snapshot and its change summary.",
  route: "/history",
  startRoute: "/",
  demoProfile: WALKTHROUGH_DEMO_PROFILE,
  learn: [
    "How to plot several banks on the same rate-history chart.",
    "How the EIR (%) and yearly interest ($) views differ.",
    "Where to find the date and description of every rate change.",
    "How to open a bank detail page for the full change log.",
  ],
  tips: [
    "The chart forward-fills each account, so a flat line means the rate did not change during that period.",
    "Pick accounts you are actually considering — the chart is easiest to read with two or three lines.",
    "A rate cut is not always bad news for you: check the EIR at your balance, not just the headline rate.",
  ],
  steps: [
    {
      id: "open",
      caption: "Start on Current Rates — hover over the History tab.",
      narration:
        "Start on Current Rates. Hover over the History tab to see where to click.",
      actions: [
        {
          kind: "hover",
          selector: '[data-walkthrough="nav-history"]',
          description: "Hover the History tab",
        },
      ],
      highlight: '[data-walkthrough="nav-history"]',
      expectText: "History",
    },
    {
      id: "open-history",
      caption: "Click History to compare accounts over time.",
      narration:
        "Click History to open the rate history for every account.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="nav-history"]',
          description: "Open the History tab",
        },
      ],
      highlight: '[data-walkthrough="history-bank-select"]',
    },
    {
      id: "mode",
      caption: "Can switch between EIR and yearly interest, whichever you prefer one.",
      narration:
        "Can switch the chart between effective interest rate and yearly interest in dollars, whichever you prefer one. Both also can.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="history-mode-eir"]',
          description: "Switch the chart to EIR",
        },
      ],
      highlight: '[data-walkthrough="history-mode-eir"]',
    },
    {
      id: "select",
      caption: "Pick up to five accounts to compare together.",
      narration:
        "Pick up to five accounts to compare. Here we add UOB One to the chart. Don't need to open five tabs.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="history-bank-select"]',
          description: "Open the bank picker",
        },
        {
          kind: "click",
          selector: '[data-walkthrough="history-bank-option-uob/one-account"]',
          description: "Select UOB One",
        },
        { kind: "press", key: "Escape", description: "Close the bank picker" },
      ],
      highlight: '[data-walkthrough="history-chart"]',
    },
    {
      id: "chart",
      caption: "Timeline is forward-filled, so no gaps one.",
      narration:
        "The chart keeps each account's last known rate, so the timeline no gaps one. Every period got covered.",
      highlight: '[data-walkthrough="history-chart"]',
    },
    {
      id: "logs",
      caption: "Every change got its date and explanation inside the table.",
      narration:
        "The table on the right got every rate snapshot, with the date and a plain-English explanation of what changed. No need to guess.",
      highlight: '[data-walkthrough="history-table"]',
    },
    {
      id: "details",
      caption: "Click a bank to see its full history.",
      narration:
        "Click a bank to see its complete rate history on one page. One click only.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="history-details-uob/one-account"]',
          description: "Open the UOB One detail page",
        },
      ],
      highlight: '[data-walkthrough="bank-detail-chart"]',
    },
    {
      id: "bank-chart",
      caption: "Bank page chart EIR over time, step by step.",
      narration:
        "The bank page chart the effective interest rate over time, stepping at each rate change. Very easy to see the pattern.",
      highlight: '[data-walkthrough="bank-detail-chart"]',
    },
    {
      id: "bank-log",
      caption: "Below that, every snapshot listed newest first.",
      narration:
        "Below the chart, every rate snapshot is listed newest first, with the yearly interest and EIR at your current balance. Latest one on top.",
      highlight: '[data-walkthrough="bank-detail-log"]',
    },
  ],
};

const optimizeFlow: WalkthroughFlow = {
  id: "optimize",
  title: "Optimize your accounts",
  shortTitle: "Optimize",
  tagline: "See the one-step changes that could raise your effective rate.",
  summary:
    "Start from your current best account, read the conditions and net cost of each candidate, explore a change, and set which levers the optimizer should prefer.",
  route: "/optimize",
  demoProfile: WALKTHROUGH_DEMO_PROFILE,
  learn: [
    "How Optimize finds candidate changes from your current best account.",
    "How to read a candidate's EIR gain, yearly gain, conditions and net cost.",
    "How Explore applies one change and recalculates from the new profile.",
    "How account priorities change which actions are suggested first.",
  ],
  tips: [
    "The optimizer only suggests a change when it raises your effective rate without lowering your yearly interest.",
    "Net cost includes both the extra spending or fees and any interest earned by the change.",
    "Explore is reversible: use Back one step to return and compare another candidate.",
    "This is a comparison tool, not financial advice — verify conditions with the bank.",
  ],
  steps: [
    {
      id: "open",
      caption: "Optimize starts from your current best account one.",
      narration:
        "Optimize starts from your current profile and the account that pays you the most now.",
      actions: [{ kind: "goto", path: "/optimize", description: "Open the Optimize page" }],
    },
    {
      id: "candidates",
      caption: "Each row is one change that can raise your rate one.",
      narration:
        "Each candidate row is one change that can raise your effective interest rate one. One step at a time.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "cost",
      caption: "Conditions, cost and net yearly gain — all there, no need to guess.",
      narration:
        "For every option, you can see the conditions, the cost and the net yearly gain — so you can judge whether worth it or not.",
      highlight: '[data-walkthrough="optimize-candidate-best"]',
    },
    {
      id: "explore-cta",
      caption: "See something good? Press Explore to try it out.",
      narration:
        "See something promising? Press Explore to apply it to your working profile. Don't shy.",
      highlight: '[data-walkthrough="optimize-explore-best"]',
    },
    {
      id: "explore",
      caption: "Explore apply the change and recalculate from there.",
      narration:
        "Explore apply the change to your working profile and recalculate the next round of opportunities. Straight away one.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-explore-best"]',
          description: "Explore the first candidate",
        },
      ],
      highlight: '[data-walkthrough="optimize-current"]',
    },
    {
      id: "keep-exploring",
      caption: "New profile become the starting point for the next step.",
      narration:
        "The applied change become your new profile, and Optimize recalculate the next set of candidates from there. Keep going can already.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "back-cta",
      caption: "Back one step is just above your current conditions.",
      narration:
        "The Back one step button sits just above your current conditions. Press it to return to the comparison.",
      highlight: '[data-walkthrough="optimize-back"]',
      expectText: "Back one step",
    },
    {
      id: "back",
      caption: "Back one step bring you back to the comparison.",
      narration:
        "Use Back one step to return to the comparison and try another path lah.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-back"]',
          description: "Go back one optimization step",
        },
      ],
      highlight: '[data-walkthrough="optimize-candidates"]',
      cursorSelector: '[data-walkthrough="optimize-explore-best"]',
    },
    {
      id: "priorities-cta",
      caption: "Want to change what Optimize tries first? Press Priorities.",
      narration:
        "Want to control which levers the optimizer tries first? Press Priorities.",
      highlight: '[data-walkthrough="optimize-priorities"]',
      expectText: "Priorities",
    },
    {
      id: "priorities",
      caption: "Priorities decide which levers the optimizer try first.",
      narration:
        "Open Priorities to choose which requirements the optimizer should try first for each account. Set until you happy.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-priorities"]',
          description: "Open the priorities dialog",
        },
      ],
      highlight: '[data-walkthrough="optimize-priorities-dialog"]',
    },
    {
      id: "save",
      caption: "Your preferred order stored on your local device.",
      narration:
        "Your preferred order is stored on your local device and used for future suggestions. Next time no need to set again.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-priorities-save"]',
          description: "Save the priorities",
        },
      ],
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "disclaimer",
      caption: "Rates and conditions can change — check with the bank first, okay?",
      narration:
        "Rates and conditions can change, so check the latest terms with the bank before acting. Better verify first, can or not?",
      highlight: '[data-walkthrough="optimize-disclaimer"]',
    },
  ],
};

const discoverFlow: WalkthroughFlow = {
  id: "discover",
  title: "Find articles and check bank tiers",
  shortTitle: "Articles & tiers",
  tagline:
    "Browse the articles hub, search for an explainer, then check what a bank's licence badge means.",
  summary:
    "Open the articles hub to see the pinned guide and changelog, search for an article with the header lookup, open the result, and switch to the tier guide to understand the MAS licence badge on every account.",
  route: "/articles",
  startRoute: "/",
  demoProfile: WALKTHROUGH_DEMO_PROFILE,
  learn: [
    "How the articles hub keeps the HYSA guide and changelog pinned above the feed.",
    "How to open lookup from the header on any page.",
    "How to search across articles, accounts, banks and FAQ answers at once.",
    "How to open an article and jump to a section or its FAQ.",
    "Where to check a bank's MAS licence tier and what “Not a bank” means.",
  ],
  tips: [
    "The articles hub filters by category and keeps the HYSA guide and changelog pinned above the feed.",
    "Search with a topic like “fixed deposit”, “no salary credit” or a bank name — not only an exact article title.",
    "Article results link straight to the relevant explainer, and the article contents list jumps to each section.",
    "A tier badge describes the licence type, not the quality or safety of the product.",
  ],
  steps: [
    {
      id: "hub",
      caption: "The pinned guide and changelog sit under the article filters.",
      narration:
        "Every explainer and rate update lives on the articles hub. The HYSA guide and changelog are pinned right under the filters, above the feed.",
      actions: [
        {
          kind: "goto",
          path: "/articles",
          description: "Open the articles hub",
        },
      ],
    },
    {
      id: "open-lookup",
      caption: "Need an answer? The search icon in the header opens lookup.",
      narration:
        "Need to find something? The search icon in the header opens lookup from any page.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="header-lookup"]',
          description: "Open the lookup page from the header",
        },
        { kind: "wait", ms: 500, description: "Wait for the lookup page" },
      ],
    },
    {
      id: "search",
      caption: "Type a topic, not just an exact title — “fixed deposit” works.",
      narration:
        "Type a topic instead of an exact title. Try “fixed deposit”, “no salary credit” or a bank name.",
      highlight: '[data-walkthrough="lookup-input"] input',
    },
    {
      id: "query",
      caption: "Results group articles, accounts, banks and FAQ answers together.",
      narration:
        "Results group articles, accounts, banks and FAQ answers together, so you can pick the right kind of answer.",
      actions: [
        {
          kind: "fill",
          selector: '[data-walkthrough="lookup-input"] input',
          value: "fixed deposit",
          description: "Search for fixed deposit articles",
        },
      ],
      highlight: '[data-walkthrough="lookup-group-article"]',
      expectText: "ARTICLES",
    },
    {
      id: "open-article",
      caption: "Articles appear with the other result types — open the explainer.",
      narration:
        "Articles appear alongside accounts, banks and FAQ answers. Open the explainer to read the full comparison.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="lookup-result-article"]',
          description: "Open the matching article",
        },
        { kind: "wait", ms: 800, description: "Wait for the article page" },
      ],
      highlight: '[data-walkthrough="article-content"]',
      expectText: "Both a high-yield savings account",
    },
    {
      id: "article-faq",
      caption: "Use the article contents and FAQ to jump straight to the answer.",
      narration:
        "Every article has a contents list and a FAQ at the end, so you can jump straight to the part you need.",
      highlight: '[data-walkthrough="article-faq"]',
      expectText: "Frequently asked questions",
    },
    {
      id: "tiers",
      caption: "Need the licence badge? Open Tiers from the header.",
      narration:
        "Need to understand the licence badge on an account? Open the tier guide from the header.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="header-tiers"]',
          description: "Open the MAS tier guide",
        },
        { kind: "wait", ms: 700, description: "Wait for the tier guide" },
      ],
      highlight: '[data-walkthrough="tiers-table"]',
      expectText: "Full Bank",
    },
    {
      id: "not-a-bank",
      caption: "A tier is a licence type, not a safety score — check “Not a bank”.",
      narration:
        "A tier badge describes the licence type, not the quality or safety of the product. Check the “Not a bank” explanation too, especially for non-bank providers.",
      highlight: '[data-walkthrough="tiers-not-a-bank"]',
      expectText: "Not a bank",
    },
  ],
};

/** Steps to replay for a device, falling back to the shared desktop list. */
export function getWalkthroughSteps(
  flow: WalkthroughFlow,
  device: WalkthroughDevice,
): WalkthroughStep[] {
  if (device === "mobile" && flow.mobileSteps && flow.mobileSteps.length > 0) {
    return flow.mobileSteps;
  }
  return flow.steps;
}

/** Single source of truth for the walkthrough page, docs and capture script. */
export const WALKTHROUGH_FLOWS: WalkthroughFlow[] = [
  eirFlow,
  historyFlow,
  optimizeFlow,
  discoverFlow,
];

export function getWalkthroughFlow(
  id: string | null | undefined,
): WalkthroughFlow {
  return (
    WALKTHROUGH_FLOWS.find((flow) => flow.id === id) ?? WALKTHROUGH_FLOWS[0]
  );
}
