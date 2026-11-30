import type { Profile } from "../types/profile";
import type { WalkthroughFlow } from "./types";

/**
 * A realistic profile used for every recorded demo.
 *
 * It is deliberately mid-range: several banks have actions to offer, but the
 * "best account" is not maxed out, so the Optimize flow has candidates.
 */
export const WALKTHROUGH_DEMO_PROFILE: Profile = {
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
    "How your Savings, Salary and Spending inputs change every result.",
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
      caption: "Open the calculator. All the numbers follow your own profile one.",
      narration:
        "Start at the calculator home page. All the numbers here follow your own savings profile one, not some average.",
      actions: [{ kind: "goto", path: "/", description: "Open the current rates page" }],
    },
    {
      id: "profile",
      caption: "Key in Savings, Salary and Spending — everything updates straight away.",
      narration:
        "Just key in your savings balance, monthly salary and card spending. Everything updates straight away — no need to press anything one.",
      actions: [
        {
          kind: "fill",
          selector: '[data-walkthrough="input-savings"] input',
          value: "50000",
          description: "Set Savings to $50,000",
        },
      ],
      highlight: '[data-walkthrough="profile-inputs"]',
    },
    {
      id: "sort",
      caption: "Sort by EIR — the best rate sure go to the top one.",
      narration:
        "Use the sort menu to rank by effective interest rate, or by the yearly interest you actually earn. The best rate sure go to the top one.",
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
      caption: "The top card is the highest EIR for your profile, can already.",
      narration:
        "The first card is the account with the highest effective interest rate for your inputs. That one is your best pick already, can already.",
      highlight: '[data-walkthrough="rate-card-best"]',
    },
    {
      id: "yearly",
      caption: "Yearly interest shows the actual dollars you earn in a year.",
      narration:
        "Yearly interest turns that rate into actual dollars you earn over a year, based on your current balance.",
      highlight: '[data-walkthrough="rate-yearly-best"]',
    },
    {
      id: "graph",
      caption: "See how the interest compares from $0 all the way to $200,000.",
      narration:
        "The chart compares projected interest for every account, from zero all the way up to two hundred thousand dollars.",
      highlight: '[data-walkthrough="interest-graph"]',
    },
    {
      id: "next",
      caption: "Want to do better? Optimize will show you the next step.",
      narration:
        "When you're ready to improve your rate, Optimize will show you the one-step changes that can unlock a better rate one.",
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
      caption: "Open Rate History to see how the rates move over time.",
      narration:
        "Open the rate history tab to see how the accounts move over time.",
      actions: [{ kind: "goto", path: "/history", description: "Open the rate history page" }],
    },
    {
      id: "mode",
      caption: "Can switch between EIR (%) and yearly interest ($), whichever you prefer.",
      narration:
        "Can switch the chart between effective interest rate and yearly interest in dollars, whichever you prefer one.",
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
        "Pick up to five accounts to compare. Here we add UOB One to the chart.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="history-bank-select"]',
          description: "Open the bank picker",
        },
        {
          kind: "click",
          selector: '[data-walkthrough="history-bank-option-uob-one-account"]',
          description: "Select UOB One",
        },
        { kind: "press", key: "Escape", description: "Close the bank picker" },
      ],
      highlight: '[data-walkthrough="history-chart"]',
    },
    {
      id: "chart",
      caption: "The timeline is forward-filled, so no gaps one.",
      narration:
        "The chart keeps each account's last known rate, so the timeline no gaps one.",
      highlight: '[data-walkthrough="history-chart"]',
    },
    {
      id: "logs",
      caption: "Every change got its date and explanation in the table.",
      narration:
        "The table on the right lists every rate snapshot, with the date and a plain-English explanation of what changed.",
      highlight: '[data-walkthrough="history-table"]',
    },
    {
      id: "details",
      caption: "Click a bank to see its full history.",
      narration:
        "Click a bank to see its complete rate history on one page.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="history-details-uob-one-account"]',
          description: "Open the UOB One detail page",
        },
      ],
      highlight: '[data-walkthrough="bank-detail-chart"]',
    },
    {
      id: "bank-chart",
      caption: "The bank page charts EIR over time, step by step.",
      narration:
        "The bank page charts the effective interest rate over time, stepping at each rate change.",
      highlight: '[data-walkthrough="bank-detail-chart"]',
    },
    {
      id: "bank-log",
      caption: "Below that, every snapshot is listed, newest first.",
      narration:
        "Below the chart, every rate snapshot is listed newest first, with the yearly interest and EIR at your current balance.",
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
      caption: "Optimize starts from your current best account.",
      narration:
        "Optimize starts from your current profile and the account that pays you the most now.",
      actions: [{ kind: "goto", path: "/optimize", description: "Open the Optimize page" }],
    },
    {
      id: "candidates",
      caption: "Each row is one change that can raise your rate one.",
      narration:
        "Each candidate row is one change that can raise your effective interest rate one.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "cost",
      caption: "Conditions, cost and net yearly gain — all there to see.",
      narration:
        "For every option, you can see the conditions, the cost and the net yearly gain — so you can judge whether worth it or not.",
      highlight: '[data-walkthrough="optimize-candidate-best"]',
    },
    {
      id: "explore-cta",
      caption: "See something good? Press Explore to try it out.",
      narration:
        "See something promising? Press Explore to apply it to your working profile.",
      highlight: '[data-walkthrough="optimize-explore-best"]',
    },
    {
      id: "explore",
      caption: "Explore applies the change and recalculates from there.",
      narration:
        "Explore applies the change to your working profile and recalculates the next round of opportunities.",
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
      caption: "New profile becomes the starting point for the next step.",
      narration:
        "The applied change becomes your new profile, and Optimize recalculates the next set of candidates from there.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "back",
      caption: "Back one step brings you back to the comparison.",
      narration:
        "Use Back one step to return to the comparison and try another path.",
      actions: [
        {
          kind: "click",
          selector: '[data-walkthrough="optimize-back"]',
          description: "Go back one optimization step",
        },
      ],
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "priorities",
      caption: "Priorities decide which levers the optimizer tries first.",
      narration:
        "Open Priorities to choose which requirements the optimizer should try first for each account.",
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
      caption: "Your preferred order is saved on this device.",
      narration:
        "Your preferred order is saved on this device and used for future suggestions.",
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
        "Rates and conditions can change, so check the latest terms with the bank before acting. Better verify first, okay?",
      highlight: '[data-walkthrough="optimize-disclaimer"]',
    },
  ],
};

/** Single source of truth for the walkthrough page, docs and capture script. */
export const WALKTHROUGH_FLOWS: WalkthroughFlow[] = [
  eirFlow,
  historyFlow,
  optimizeFlow,
];

export const DEFAULT_WALKTHROUGH_FLOW_ID = WALKTHROUGH_FLOWS[0].id;

export function getWalkthroughFlow(
  id: string | null | undefined,
): WalkthroughFlow {
  return (
    WALKTHROUGH_FLOWS.find((flow) => flow.id === id) ?? WALKTHROUGH_FLOWS[0]
  );
}
