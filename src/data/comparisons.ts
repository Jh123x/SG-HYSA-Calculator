/**
 * Head-to-head savings account comparisons.
 *
 * These pages answer the queries people type into forums and search engines
 * ("UOB One vs OCBC 360", "Chocolate Finance vs Maribank") with a side-by-side
 * table generated from the same bank registry the calculator uses. The prose
 * is deliberately stored as plain data so the page, the route manifest, the
 * RSS feed and the sitemap all read the same content without importing React.
 *
 * Keep `accountSlugs` in registry order where possible: the comparison table
 * renders them in that order, and `comparisonsForAccount()` uses the list to
 * cross-link every account detail page.
 */

import type { Profile } from "@/types/profile";
import { NewProfile } from "@/types/profile";
import type { ArticleBlock, ArticleFaqEntry } from "./articles";

export interface ComparisonProfile {
    /** Column heading in the rate table. */
    label: string;
    /** Small print explaining exactly which conditions the profile meets. */
    note: string;
    profile: Profile;
}

export interface Comparison {
    /** URL segment under `/compare/`. */
    slug: string;
    /** Visible H1. */
    title: string;
    /** Search-result title, kept short enough for a SERP. */
    seoTitle: string;
    description: string;
    summary: string;
    publishedAt: string;
    updatedAt: string;
    readingMinutes: number;
    keywords: string[];
    /** Registry slugs compared on this page, in table order. */
    accountSlugs: string[];
    /** One-paragraph answer shown above the table. */
    verdict: string;
    /** Illustrative profiles used to compute the rate table. */
    profiles: ComparisonProfile[];
    blocks: ArticleBlock[];
    faq: ArticleFaqEntry[];
}

const salaryAndSpend = (savings: number): Profile =>
    NewProfile({
        Savings: savings,
        Age: 30,
        Salary: 5_000,
        Spending: 1_000,
        GiroTransactions: 3,
    });

const noSalary = (savings: number): Profile =>
    NewProfile({ Savings: savings, Age: 30 });

export const COMPARISONS: Comparison[] = [
    {
        slug: "uob-one-vs-ocbc-360",
        title: "UOB One vs OCBC 360: Which Pays More in 2026?",
        seoTitle: "UOB One vs OCBC 360: Interest Rates Compared",
        description:
            "Compare UOB One and OCBC 360 on the EIR you actually earn at S$50,000, S$100,000 and S$150,000, including salary, spend and monthly top-up conditions.",
        summary:
            "OCBC 360 pays more up to S$100,000 when you meet its salary, spend and top-up conditions. UOB One overtakes it above S$100,000 because its tiers still pay to S$150,000.",
        publishedAt: "2026-12-10",
        updatedAt: "2026-12-10",
        readingMinutes: 6,
        keywords: [
            "UOB One vs OCBC 360",
            "UOB One interest rate",
            "OCBC 360 interest rate",
            "best salary credit savings account Singapore",
        ],
        accountSlugs: ["uob-one-account", "ocbc-360-account"],
        verdict:
            "At S$100,000 or less, OCBC 360 pays more than UOB One when you meet the salary and card-spend conditions — especially if you also grow your balance by S$500 a month. UOB One overtakes it once your balance goes above S$100,000, because OCBC's bonus stops at S$100,000 while UOB's tiers still pay to S$150,000.",
        profiles: [
            {
                label: "S$50,000 · salary + spend",
                note: "Salary S$5,000, card spend S$1,000, 3 GIRO transactions, age 30.",
                profile: salaryAndSpend(50_000),
            },
            {
                label: "S$100,000 · salary + spend",
                note: "Same profile with a S$100,000 balance.",
                profile: salaryAndSpend(100_000),
            },
            {
                label: "S$100,000 · add S$500 top-up",
                note: "Adds a S$500 monthly balance increase, which meets OCBC 360's Save condition.",
                profile: NewProfile({
                    Savings: 100_000,
                    Age: 30,
                    Salary: 5_000,
                    Spending: 1_000,
                    GiroTransactions: 3,
                    MonthlyAccIncrease: 500,
                }),
            },
            {
                label: "S$150,000 · salary + spend",
                note: "Shows where each account's bonus cap starts to bite.",
                profile: salaryAndSpend(150_000),
            },
        ],
        blocks: [
            {
                kind: "h2",
                text: "How the two accounts earn interest",
            },
            {
                kind: "p",
                text: "Both accounts pay a small base rate and a much larger conditional bonus. The difference is what the bonus asks for and where it stops.",
            },
            {
                kind: "p",
                text: "UOB One's top tier needs a salary credit of at least S$1,600 **or** three GIRO transactions, plus at least S$500 of card spending each month. Its bonus tiers run to S$150,000: the first S$75,000 pays the lowest tier, the next S$50,000 pays more, and the next S$25,000 pays the most. That structure means the EIR keeps rising as the balance grows, even above S$100,000.",
            },
            {
                kind: "p",
                text: "OCBC 360 pays bonus interest on the first S$75,000 and the next S$25,000 only. The Salary, Save and Spend bonuses are the easy ones to meet: salary of at least S$1,800, a S$500 monthly increase in your average balance, and S$500 of card spending. Insurance and investment add more, and a S$250,000 balance unlocks a separate Grow bonus. Above S$100,000, ordinary balances earn the base rate, so the EIR falls unless the Grow bonus applies.",
            },
            {
                kind: "callout",
                title: "The cap decides the winner",
                text: "At S$150,000, UOB One still pays bonus interest on the whole balance. OCBC 360 pays its bonus on the first S$100,000 and only 0.05% on the last S$50,000. That is why the same two accounts can rank differently at S$50,000 and S$150,000.",
                tone: "info",
            },
            {
                kind: "h2",
                text: "Who each account suits",
            },
            {
                kind: "ul",
                items: [
                    "**Choose OCBC 360** if you can credit a salary of at least S$1,800, keep card spending above S$500, and grow your balance by S$500 a month. It pays more at S$100,000 and below, and the Save condition is often already met if you are building savings.",
                    "**Choose UOB One** if you want to avoid a monthly balance-growth condition, or if you plan to keep more than S$100,000 in one account. UOB also accepts three GIRO transactions instead of a salary credit, which helps if your income does not arrive as a salary.",
                    "**Split the balance** if you have more than S$100,000 and already meet both sets of conditions. Keeping up to S$100,000 in OCBC 360 and the rest in UOB One can earn more than either account alone, provided you keep the minimum balances and fee waivers in mind.",
                ],
            },
            {
                kind: "h2",
                text: "What the rate table hides",
            },
            {
                kind: "p",
                text: "The table uses one balance and one set of conditions at a time. UOB One's top tier is reached with a salary **or** three GIROs, while OCBC 360's Save bonus requires a real month-on-month increase in your average balance. If your balance is flat, OCBC still pays the salary and spend bonuses, but not the Save bonus, and the gap narrows.",
            },
            {
                kind: "p",
                text: "Both accounts can change their bonus rates without notice. The [rate history](/history) page records every dated change, and each account page links the source for the latest snapshot.",
            },
            {
                kind: "h2",
                text: "Before you switch",
            },
            {
                kind: "ol",
                items: [
                    "Check the fall-below fee and the minimum average daily balance at each bank.",
                    "Confirm whether your employer can split the salary credit, or whether only one bank will receive it.",
                    "Add up the card spending you already do. Spending S$500 more just to unlock a bonus can cost more than the extra interest.",
                    "Compare the EIR for your actual balance in the [calculator](/), not the advertised maximum rate.",
                ],
            },
            {
                kind: "cta",
                title: "Run the numbers on your own balance",
                text: "The calculator applies both accounts' tiering to your savings, salary and spending, then shows the yearly interest difference in dollars.",
                label: "Open the calculator",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Is UOB One or OCBC 360 better in 2026?",
                answer:
                    "OCBC 360 usually pays more at S$100,000 and below when you meet its salary, spend and monthly top-up conditions. UOB One pays more at S$150,000 because its bonus tiers run to S$150,000, while OCBC's bonus stops at S$100,000. The right answer depends on your balance and whether you will grow it by S$500 a month.",
            },
            {
                question: "Can I hold both UOB One and OCBC 360?",
                answer:
                    "Yes. The usual approach is to credit your salary to the account that pays the most for your balance and meet the other account's alternative condition. UOB One accepts three GIRO transactions instead of a salary credit, so it can still earn its top tier without a second salary credit. Check each bank's minimum balance and fee rules before splitting.",
            },
            {
                question: "Which account has the higher maximum rate?",
                answer:
                    "OCBC 360 advertises the higher maximum because insurance, investment and a S$250,000 balance can stack on top of salary, save and spend. UOB One's maximum is lower but easier to reach with salary and card spending alone. Maximum rates assume every condition is met, which is rarely the right comparison for most savers.",
            },
            {
                question: "Do I need to spend S$500 on a credit card?",
                answer:
                    "Both accounts use S$500 of monthly card spending as a bonus condition. If you already spend that much, the condition costs you nothing extra. If you would have to shift spending or spend more to hit it, subtract that cost before comparing the rates.",
            },
        ],
    },
    {
        slug: "ocbc-360-vs-dbs-multiplier",
        title: "OCBC 360 vs DBS Multiplier: Which Fits Your Profile?",
        seoTitle: "OCBC 360 vs DBS Multiplier: Interest Rates Compared",
        description:
            "Compare OCBC 360 and DBS Multiplier at S$50,000 and S$100,000, and see how salary, card spend, investment and balance caps change which account wins.",
        summary:
            "DBS Multiplier wins at S$50,000 on salary and card spend alone. OCBC 360 wins from S$100,000, and pulls ahead if you also grow your balance by S$500 a month.",
        publishedAt: "2026-12-10",
        updatedAt: "2026-12-10",
        readingMinutes: 6,
        keywords: [
            "OCBC 360 vs DBS Multiplier",
            "DBS Multiplier interest rate",
            "OCBC 360 interest rate",
            "DBS Multiplier calculator",
        ],
        accountSlugs: ["ocbc-360-account", "dbs-multiplier-account"],
        verdict:
            "DBS Multiplier wins at S$50,000 on salary and card spend alone. OCBC 360 wins from S$100,000, and it pulls further ahead if you can grow your balance by S$500 a month. DBS only catches up if you add a second product category — investment, insurance or a loan — and keep eligible transactions high.",
        profiles: [
            {
                label: "S$50,000 · salary + spend",
                note: "Salary S$5,000, card spend S$1,000, 3 GIRO transactions, age 30.",
                profile: salaryAndSpend(50_000),
            },
            {
                label: "S$100,000 · salary + spend",
                note: "Same profile with a S$100,000 balance.",
                profile: salaryAndSpend(100_000),
            },
            {
                label: "S$100,000 · add S$500 top-up",
                note: "Adds a S$500 monthly balance increase, which meets OCBC 360's Save condition.",
                profile: NewProfile({
                    Savings: 100_000,
                    Age: 30,
                    Salary: 5_000,
                    Spending: 1_000,
                    GiroTransactions: 3,
                    MonthlyAccIncrease: 500,
                }),
            },
            {
                label: "S$100,000 · add investment",
                note: "Adds S$12,000 a year of investments (S$1,000 a month), enough for DBS's investment category.",
                profile: NewProfile({
                    Savings: 100_000,
                    Age: 30,
                    Salary: 5_000,
                    Spending: 1_000,
                    GiroTransactions: 3,
                    Investment: 12_000,
                }),
            },
        ],
        blocks: [
            {
                kind: "h2",
                text: "The structural difference",
            },
            {
                kind: "p",
                text: "OCBC 360 pays for **activities**: salary, a rising balance, card spending, insurance and investment. DBS Multiplier pays for **categories**: card spending, insurance, investment and loan instalments. A salary credit helps DBS meet its eligible-transaction threshold, but it does not count as a category on its own.",
            },
            {
                kind: "p",
                text: "That distinction explains the table. With salary and card spending only, DBS has one category, so it pays its one-category rate on the first S$50,000 and the base rate above that. At S$100,000 the EIR is roughly halved. OCBC's bonus applies to the first S$100,000, so a larger balance does not dilute the rate in the same way.",
            },
            {
                kind: "p",
                text: "DBS's rate table has three transaction bands and three category counts. Two categories with eligible transactions between S$500 and S$15,000 pays 1.90% on the first S$100,000; three categories in the top transaction band can pay up to 4.10%. The catch is that the second and third categories usually require an insurance policy, an investment plan or a loan, not just more spending.",
            },
            {
                kind: "callout",
                title: "DBS is a product bundle, not just a salary account",
                text: "If you only have salary and a credit card, DBS Multiplier behaves like a S$50,000 account with a high base rate. OCBC 360 keeps paying bonus interest up to S$100,000, which is why it wins on larger balances.",
                tone: "info",
            },
            {
                kind: "h2",
                text: "Who each account suits",
            },
            {
                kind: "ul",
                items: [
                    "**Choose DBS Multiplier** if you keep roughly S$50,000 in savings, already spend on a DBS or POSB card, and do not want to manage a monthly balance-growth condition.",
                    "**Choose OCBC 360** if you keep closer to S$100,000, can grow your balance by S$500 a month, and prefer a straightforward salary-plus-spend setup without opening an investment or insurance product.",
                    "**Consider DBS Multiplier** if you already hold a DBS insurance policy, an investment plan or a home loan. The extra category is what unlocks its higher tiers, and you may already qualify without changing your behaviour.",
                    "**Consider OCBC 360's insurance and investment bonuses** if you were going to buy those products anyway. Do not buy a product solely to move a savings rate; the cost usually outweighs the interest.",
                ],
            },
            {
                kind: "h2",
                text: "What the table hides",
            },
            {
                kind: "p",
                text: "DBS has an age rule: savers under 29 can earn 1.50% on the first S$50,000 without a salary credit, while older savers without salary earn a flat 0.50%. OCBC 360's base rate is 0.05% when no bonus category is met. Age is part of the DBS calculation, so set it in the calculator before comparing.",
            },
            {
                kind: "p",
                text: "Both accounts cap bonus interest at S$100,000 (DBS) or on the first S$100,000 (OCBC). Anything above that earns a small base rate unless OCBC's S$250,000 Grow bonus applies. If you hold more than S$100,000, compare the excess balance in a separate account rather than assuming the headline rate applies to all of it.",
            },
            {
                kind: "h2",
                text: "Before you switch",
            },
            {
                kind: "ol",
                items: [
                    "List the product categories you already hold at each bank. A category you already have is free; a new one is a cost.",
                    "Check the eligible-transaction threshold. DBS counts salary, card spending, insurance premiums, investment contributions and loan instalments toward it.",
                    "Check the minimum average daily balance and fall-below fee at both banks.",
                    "Compare the EIR for your own balance in the [calculator](/), including your age.",
                ],
            },
            {
                kind: "cta",
                title: "See which one your profile favours",
                text: "Enter your salary, spending and investment amounts. The calculator will rank both accounts using their current tier tables.",
                label: "Compare my rates",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Is DBS Multiplier better than OCBC 360?",
                answer:
                    "DBS Multiplier is better at around S$50,000 if you only have salary and card spending, because its one-category rate applies to the first S$50,000. OCBC 360 is better at S$100,000 because its bonus applies to the full first S$100,000. DBS can beat OCBC at S$100,000 if you add a second category such as an investment or insurance product.",
            },
            {
                question: "Does salary count as a DBS Multiplier category?",
                answer:
                    "No. Salary counts toward DBS's eligible-transaction threshold, but the categories are card spending, insurance, investment and loan instalments. A salary-only profile has zero categories and earns the base rate. Adding salary and card spending gives you one category.",
            },
            {
                question: "How much do I need to invest for DBS Multiplier?",
                answer:
                    "DBS recognises a recurring investment plan from S$100 a month, or a lump sum of at least S$1,000 in the month it is invested. Insurance premiums and investment contributions are counted at one twelfth of the yearly amount, and only for the 12 months after the transaction. Check the current terms before relying on a category.",
            },
            {
                question: "Can I keep S$100,000 in both accounts?",
                answer:
                    "You can, but the usual reason to split is to keep each account below its bonus cap while still meeting the conditions. Splitting salary credits is often the hard part. UOB One accepts GIRO transactions instead of salary, but OCBC 360 and DBS Multiplier both need activity at their own bank. Compare the combined interest with a single account before splitting.",
            },
        ],
    },
    {
        slug: "maribank-vs-gxs-vs-trust",
        title: "Maribank vs GXS vs Trust: Which Digital Bank Pays Most?",
        seoTitle: "Maribank vs GXS vs Trust: Savings Rates Compared",
        description:
            "Compare Maribank, GXS Boost Pocket and Trust Bank Flex on EIR at S$50,000 and S$100,000, including lock-in, salary, Shopee VIP and Trust+ conditions.",
        summary:
            "GXS pays the most on a simple S$50,000 balance through its 3-month Boost Pocket, but the money is locked. Maribank is the simplest account, and Trust only competes at S$100,000+ or with several Flex scoops.",
        publishedAt: "2026-12-10",
        updatedAt: "2026-12-10",
        readingMinutes: 7,
        keywords: [
            "Maribank vs GXS vs Trust",
            "Maribank interest rate",
            "GXS Boost Pocket interest rate",
            "Trust Bank Flex interest rate",
            "best digital bank savings account Singapore",
        ],
        accountSlugs: [
            "mari-savings-account",
            "gxs-savings-account",
            "trust-bank-flex",
        ],
        verdict:
            "GXS pays the most on a simple S$50,000 balance because of its 3-month Boost Pocket, but the money is locked for the tenure. Maribank is the simplest MAS-regulated account and pays up to 1.48% with salary and Shopee VIP. Trust Bank only competes at S$100,000 or more, or when you already meet several Flex scoops.",
        profiles: [
            {
                label: "S$50,000 · no salary",
                note: "Age 30, no salary credit, no card spending.",
                profile: noSalary(50_000),
            },
            {
                label: "S$100,000 · no salary",
                note: "Same profile with a S$100,000 balance, which activates Trust Flex's S$100,000 ADB scoop.",
                profile: noSalary(100_000),
            },
            {
                label: "S$100,000 · salary + spend",
                note: "Salary S$5,000 and card spend S$1,000, with S$100,000 in the account.",
                profile: salaryAndSpend(100_000),
            },
            {
                label: "S$100,000 · add investment",
                note: "Adds S$20,000 in TrustInvest, which meets Trust Flex's investment scoop.",
                profile: NewProfile({
                    Savings: 100_000,
                    Age: 30,
                    Salary: 5_000,
                    Spending: 1_000,
                    GiroTransactions: 3,
                    Investment: 20_000,
                }),
            },
        ],
        blocks: [
            {
                kind: "h2",
                text: "Three very different products",
            },
            {
                kind: "p",
                text: "Maribank is a straightforward savings account: 0.88% p.a. on the first S$100,000, plus 0.20% for salary crediting and 0.40% for ShopeeVIP membership. The maximum is 1.48% p.a., nothing above S$100,000 earns interest, and the money stays available. It is a MAS-regulated bank deposit, so it falls under SDIC coverage up to S$100,000 per depositor.",
            },
            {
                kind: "p",
                text: "GXS works through pockets. The calculator models the 3-month Boost Pocket, which pays 1.50% p.a. on the first S$85,000, with the next S$10,000 in the Main Account at 0.88% p.a. The Boost Pocket requires a 3-month tenure and is limited to eight pockets. Saving Pockets are a limited-time promotion rather than a standing rate, so they are not modelled.",
            },
            {
                kind: "p",
                text: "Trust Bank's Flex Plan is the most conditional of the three. It requires Trust+ membership with at least S$100,000, then counts eight bonus scoops and pays the top three. Salary, card spending, a S$100,000 average daily balance, a S$20,000 investment, a referral, a balance increase, incoming PayNow and foreign-currency spending can each add a scoop. With none of them, the base rate is 0.05%.",
            },
            {
                kind: "callout",
                title: "Read the lock-in before chasing the highest number",
                text: "GXS's 1.50% is the highest simple rate in this comparison, but the Boost Pocket locks the money for its tenure. Maribank's 0.88% base is lower, yet the cash stays available and the account is simpler to manage. Match the product to the job: emergency fund, known future expense, or long-term cash.",
                tone: "tip",
            },
            {
                kind: "h2",
                text: "Who each account suits",
            },
            {
                kind: "ul",
                items: [
                    "**Maribank** — the best fit for an emergency fund or everyday savings. No lock-in, no minimum balance, and the salary and ShopeeVIP bonuses are easy to understand. The trade-off is that the rate is capped at S$100,000.",
                    "**GXS** — a good fit for cash you will not need for at least three months. The Boost Pocket pays the highest rate in this group, but you have to accept the tenure and keep the rest of the balance in the Main Account.",
                    "**Trust Bank Flex** — worth it only if you already hold S$100,000 at Trust and can stack several scoops, such as salary, card spending and an investment. Without those, the base rate is too low to compete with Maribank or GXS.",
                    "**Trust Bank Signature and Zen** — Signature is a simpler Trust account without the Flex scoop mechanics, and Zen pays a flat 0.40% up to S$1.2 million. Neither is likely to beat Maribank or GXS at a S$50,000 balance, but Zen can be useful for very large balances that exceed the other accounts' caps.",
                ],
            },
            {
                kind: "h2",
                text: "Where the caps matter",
            },
            {
                kind: "p",
                text: "Maribank pays nothing above S$100,000. GXS pays nothing above S$95,000 (S$85,000 Boost Pocket plus S$10,000 Main Account). Trust Flex pays up to S$1.2 million, but only at the rate produced by the top three scoops. If you hold S$200,000, the comparison is no longer about the headline rate; it is about how much of the balance actually earns interest.",
            },
            {
                kind: "p",
                text: "For a S$50,000 balance with no salary credit, GXS pays the most, Maribank is second, and Trust Flex is close to zero. At S$100,000 with salary and card spending, GXS still leads, Trust Flex moves up, and Maribank's salary bonus keeps it competitive. The [no salary credit article](/articles/best-savings-account-without-salary-credit-singapore) covers the wider shortlist if you do not want to move your income.",
            },
            {
                kind: "h2",
                text: "Before you open an account",
            },
            {
                kind: "ol",
                items: [
                    "Check whether the rate depends on a promotion. GXS Saving Pockets and Maribank's new-user bonus are time-limited and excluded from the standing comparison.",
                    "Check the withdrawal terms. A Boost Pocket that has not matured may not be accessible without losing the bonus.",
                    "Confirm SDIC coverage. Maribank, GXS and Trust are MAS-regulated banks, so each is covered up to S$100,000 per depositor per bank. Spreading cash across them can keep more of your balance insured.",
                    "Use the [calculator](/) with your own balance, salary and spending instead of relying on the table's illustrative profiles.",
                ],
            },
            {
                kind: "cta",
                title: "Compare all three on your balance",
                text: "The calculator applies Maribank's bonus tiers, the GXS Boost Pocket and Trust Flex's scoops to your own profile.",
                label: "Open the calculator",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Is Maribank or GXS better?",
                answer:
                    "GXS pays a higher rate on a simple balance because of its 3-month Boost Pocket, but the money is locked for the tenure. Maribank is simpler, keeps the cash available, and pays up to 1.48% with salary and ShopeeVIP. For an emergency fund, Maribank is usually the more practical choice; for cash you will not touch for three months, GXS can pay more.",
            },
            {
                question: "Is Trust Bank Flex worth it?",
                answer:
                    "Trust Flex is worth considering if you already hold at least S$100,000 at Trust and can meet several scoops, such as salary credit, card spending and a S$20,000 investment. With only salary and spending, its EIR is below Maribank and GXS at the same balance. The Trust+ membership and the top-three-scoop rule make the rate harder to predict.",
            },
            {
                question: "Are these accounts SDIC protected?",
                answer:
                    "Yes. Maribank, GXS and Trust Bank are MAS-regulated banks, so SGD deposits are covered by SDIC up to S$100,000 per depositor per bank. The Boost Pocket and Main Account are both deposits at GXS. Keep each bank's balance within the insured limit if full coverage matters to you.",
            },
            {
                question: "Can I use more than one digital bank?",
                answer:
                    "Yes, and it can be sensible. You can keep an accessible emergency fund in Maribank, put part of the balance in a GXS Boost Pocket for a higher rate, and use Trust Flex only if you already meet its conditions. Check the minimum balances, withdrawal terms and SDIC limits at each bank before splitting.",
            },
        ],
    },
    {
        slug: "chocolate-finance-vs-maribank",
        title: "Chocolate Finance vs Maribank: Higher Yield or SDIC Protection?",
        seoTitle: "Chocolate Finance vs Maribank: Interest Rates & Safety",
        description:
            "Compare Chocolate Finance's 2.2% first-tier rate with Maribank's SDIC-protected base rate, including caps, guarantees and what happens above S$100,000.",
        summary:
            "Chocolate Finance pays roughly twice Maribank's base rate, but it is not a bank and is not SDIC-protected. Maribank is the safer home for an emergency fund; Chocolate suits cash you can treat as an investment.",
        publishedAt: "2026-12-10",
        updatedAt: "2026-12-10",
        readingMinutes: 5,
        keywords: [
            "Chocolate Finance vs Maribank",
            "Chocolate Finance interest rate",
            "Maribank interest rate",
            "SDIC savings account Singapore",
            "is Chocolate Finance safe",
        ],
        accountSlugs: ["chocolate-finance", "mari-savings-account"],
        verdict:
            "Chocolate Finance pays roughly twice Maribank's base rate, but it is not a bank and your balance is not SDIC-protected. Maribank is the safer place for an emergency fund; Chocolate Finance suits cash you are prepared to treat as an investment after reading how the Top-Up Programme guarantee works.",
        profiles: [
            {
                label: "S$20,000 · no salary",
                note: "At Chocolate's first-tier boundary, age 30, no salary credit.",
                profile: noSalary(20_000),
            },
            {
                label: "S$50,000 · no salary",
                note: "A typical emergency-fund balance.",
                profile: noSalary(50_000),
            },
            {
                label: "S$100,000 · no salary",
                note: "The SDIC limit for a single bank, and Maribank's interest cap.",
                profile: noSalary(100_000),
            },
            {
                label: "S$150,000 · no salary",
                note: "Chocolate's guarantee cap; Maribank pays nothing above S$100,000.",
                profile: noSalary(150_000),
            },
        ],
        blocks: [
            {
                kind: "h2",
                text: "The yield comparison",
            },
            {
                kind: "p",
                text: "Chocolate Finance currently pays 2.20% p.a. on the first S$20,000 and 1.90% p.a. on the next S$130,000. The return is delivered through its Top-Up Programme, which is guaranteed on the first S$150,000 until 30 June 2027. Above S$150,000 the calculator treats the balance as earning 0%, because that portion is no longer covered by the guarantee and should not be modelled as savings.",
            },
            {
                kind: "p",
                text: "Maribank pays 0.88% p.a. on the first S$100,000. Salary crediting adds 0.20%, ShopeeVIP membership adds 0.40%, and the maximum is 1.48% p.a. Nothing above S$100,000 earns interest. The base rate is lower than every Chocolate tier, and the maximum only matches Chocolate's second tier when both bonuses apply.",
            },
            {
                kind: "callout",
                title: "The extra yield is payment for taking platform risk",
                text: "Chocolate Finance is an investment platform, not a bank. Its product is not a deposit and is not covered by SDIC. The Top-Up Programme is a contractual guarantee from Chocolate, not deposit insurance. Read the programme terms and understand what backs it before moving an emergency fund.",
                tone: "warning",
            },
            {
                kind: "h2",
                text: "What SDIC does and does not cover",
            },
            {
                kind: "p",
                text: "SDIC protects SGD deposits at MAS-regulated banks up to S$100,000 per depositor per bank. That includes savings accounts, current accounts and fixed deposits. It does not cover investment products, foreign-currency deposits or balances at non-bank providers. Maribank is a bank; Chocolate Finance is not.",
            },
            {
                kind: "p",
                text: "The limit is per depositor **per bank**, not per account. If you hold S$100,000 at Maribank and another S$100,000 at another bank, each bank gets its own S$100,000 cover. If you hold S$150,000 at Maribank, only S$100,000 is insured and the excess earns no interest in this comparison anyway.",
            },
            {
                kind: "h2",
                text: "Who each product suits",
            },
            {
                kind: "ul",
                items: [
                    "**Maribank** — the emergency fund, a sinking fund for a near-term expense, or any cash you cannot afford to lose. The rate is lower, but the deposit is SDIC-protected and available without a lock-in.",
                    "**Chocolate Finance** — cash you are comfortable treating as an investment after reading the Top-Up Programme terms. The extra 1% or so a year is meaningful on S$50,000, but it is not risk-free.",
                    "**Split the balance** — keep three to six months of expenses in Maribank, then consider Chocolate Finance for the surplus. This keeps the emergency fund insured while still earning a higher rate on money you will not need immediately.",
                ],
            },
            {
                kind: "h2",
                text: "Before you move your emergency fund",
            },
            {
                kind: "ol",
                items: [
                    "Read the current Top-Up Programme terms, including the guarantee period and how the return is generated.",
                    "Check how quickly you can withdraw. An emergency fund that takes days to access is not doing the job.",
                    "Keep at least S$100,000 per bank within SDIC limits if full deposit protection matters to you.",
                    "Re-check the rate before every top-up. Chocolate has changed its tiers repeatedly, and the guarantee has an end date.",
                ],
            },
            {
                kind: "cta",
                title: "Compare the two on your balance",
                text: "The calculator shows the EIR and yearly interest at your own balance, with each product's current tiers applied.",
                label: "Open the calculator",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Is Chocolate Finance a bank?",
                answer:
                    "No. Chocolate Finance is an investment platform, not a MAS-regulated bank. Its product is not a savings deposit and is not covered by SDIC deposit insurance. The return comes from a Top-Up Programme guarantee, which is a contractual promise from the platform rather than deposit protection.",
            },
            {
                question: "Is Maribank safer than Chocolate Finance?",
                answer:
                    "For deposit protection, yes. Maribank is a MAS-regulated bank, so SGD deposits are covered by SDIC up to S$100,000 per depositor. Chocolate Finance offers a higher rate but carries platform and investment risk that a bank deposit does not. The right choice depends on whether the money is an emergency fund or surplus cash.",
            },
            {
                question: "What happens after 30 June 2027?",
                answer:
                    "The current Top-Up Programme guarantee is scheduled to end on 30 June 2027. After that, the return is not guaranteed on the same terms. Do not assume the current rate will continue; re-check the programme terms and compare the rate again before that date.",
            },
            {
                question: "How much can I keep in each?",
                answer:
                    "Maribank pays interest on the first S$100,000 and nothing above it. SDIC covers up to S$100,000 per depositor at Maribank. Chocolate Finance's guarantee covers the first S$150,000 until 30 June 2027, and the calculator treats anything above that as earning 0%. Split larger balances across banks to stay within SDIC limits.",
            },
        ],
    },
];

export function getComparison(slug: string): Comparison | undefined {
    return COMPARISONS.find((comparison) => comparison.slug === slug);
}

export function comparisonPath(slug: string): string {
    return `/compare/${slug}`;
}

/** Comparisons that include the given registry account slug. */
export function comparisonsForAccount(accountSlug: string): Comparison[] {
    return COMPARISONS.filter((comparison) =>
        comparison.accountSlugs.includes(accountSlug),
    );
}
