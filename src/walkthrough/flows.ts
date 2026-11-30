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
      caption: "Open the calculator. Every number is personalised to your profile.",
      narration:
        "Start on the calculator home page. Every number here is based on your own savings profile, not an average.",
      actions: [{ kind: "goto", path: "/", description: "Open the current rates page" }],
    },
    {
      id: "profile",
      caption: "Set Savings, Salary and Spending — the comparison updates instantly.",
      narration:
        "Begin with your savings balance, monthly salary and card spending. The comparison updates as you type.",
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
      caption: "Sort by EIR — the best effective rate rises to the top.",
      narration:
        "Use the sort menu to rank accounts by effective interest rate, or by the yearly interest you actually earn.",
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
      caption: "The top card is the highest EIR available for your inputs.",
      narration:
        "The first card is the account with the highest effective interest rate for your inputs.",
      highlight: '[data-walkthrough="rate-card-best"]',
    },
    {
      id: "yearly",
      caption: "Yearly interest turns that rate into dollars earned this year.",
      narration:
        "Yearly interest translates the rate into the dollars you would earn over a year on your current balance.",
      highlight: '[data-walkthrough="rate-yearly-best"]',
    },
    {
      id: "graph",
      caption: "Compare projected interest across balances up to $200,000.",
      narration:
        "The chart projects yearly interest for every account across balances from zero up to two hundred thousand dollars.",
      highlight: '[data-walkthrough="interest-graph"]',
    },
    {
      id: "next",
      caption: "Then let Optimize show the one-step changes that could beat it.",
      narration:
        "When you are ready to improve your rate, Optimize shows the one-step changes that could unlock a better rate.",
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
      caption: "Open Rate History to compare accounts over time.",
      narration:
        "Open the rate history tab to compare how accounts have changed over time.",
      actions: [{ kind: "goto", path: "/history", description: "Open the rate history page" }],
    },
    {
      id: "mode",
      caption: "Switch between EIR (%) and yearly interest ($).",
      narration:
        "Switch the chart between effective interest rate and the yearly interest in dollars.",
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
      caption: "Pick up to five accounts to plot together.",
      narration:
        "Choose up to five accounts. Here we add UOB One to the comparison.",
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
      caption: "The timeline is forward-filled, so every period is covered.",
      narration:
        "The chart keeps each account's last known rate, so you can see the full timeline without gaps.",
      highlight: '[data-walkthrough="history-chart"]',
    },
    {
      id: "logs",
      caption: "Every change is listed with its date and what changed.",
      narration:
        "The table on the right lists every rate snapshot, with the date and a plain-English summary of what changed.",
      highlight: '[data-walkthrough="history-table"]',
    },
    {
      id: "details",
      caption: "Open a bank for its complete rate-change log.",
      narration:
        "Open a bank to see its complete rate history on one page.",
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
      caption: "The bank page charts EIR over time with step-after lines.",
      narration:
        "The bank page charts the effective interest rate over time, stepping at each rate change.",
      highlight: '[data-walkthrough="bank-detail-chart"]',
    },
    {
      id: "bank-log",
      caption: "and lists every snapshot, newest first.",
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
        "Optimize starts from your current profile and the account that currently pays you the most.",
      actions: [{ kind: "goto", path: "/optimize", description: "Open the Optimize page" }],
    },
    {
      id: "candidates",
      caption: "Each row is one change that could raise your rate.",
      narration:
        "Each candidate row is a single change that could raise your effective interest rate.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "cost",
      caption: "Conditions, cost and net yearly gain are shown side by side.",
      narration:
        "For every option you can see the conditions, the cost and the net yearly gain, so you can judge whether it is worth it.",
      highlight: '[data-walkthrough="optimize-candidate-best"]',
    },
    {
      id: "explore-cta",
      caption: "Pick a candidate and press Explore to apply it.",
      narration:
        "Found a promising change? Press Explore to apply it to your working profile.",
      highlight: '[data-walkthrough="optimize-explore-best"]',
    },
    {
      id: "explore",
      caption: "Explore applies the change and recalculates from there.",
      narration:
        "Explore applies the change to your working profile and recalculates the next set of opportunities.",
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
      caption: "Your new profile becomes the starting point for the next step.",
      narration:
        "The applied change becomes your new profile, and Optimize recalculates the next set of candidates from there.",
      highlight: '[data-walkthrough="optimize-candidates"]',
    },
    {
      id: "back",
      caption: "Back one step returns you to the comparison.",
      narration:
        "Use Back one step to return to the comparison and try a different path.",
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
      caption: "Priorities control which levers the optimizer tries first.",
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
      caption: "Rates and conditions change — always verify with the bank.",
      narration:
        "Rates and conditions change, so always verify the latest terms with the bank before acting.",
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
