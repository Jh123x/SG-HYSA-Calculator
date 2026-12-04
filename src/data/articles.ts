/**
 * On-site articles and rate updates.
 *
 * Kept as plain data so the sitemap and llms.txt generators can load it
 * through Vite's SSR loader without pulling React into the build scripts.
 */

export type ArticleCategory = "explainer" | "rate-watch" | "data";

export type ArticleBlock =
    | { kind: "p"; text: string }
    | { kind: "h2"; text: string }
    | { kind: "h3"; text: string }
    | { kind: "ul"; items: string[] }
    | { kind: "ol"; items: string[] }
    | {
          kind: "callout";
          title: string;
          text: string;
          tone?: "info" | "tip" | "warning";
      }
    | {
          kind: "table";
          caption?: string;
          headers: string[];
          rows: string[][];
      }
    | {
          kind: "accountRates";
          slugs: string[];
          caption?: string;
          /** Defaults to the salary-credited demo profile. */
          profile?: "default" | "no-salary";
      }
    | {
          kind: "rateChanges";
          /** Only include changes effective in this year. */
          year: number;
          limit?: number;
          caption?: string;
      }
    | { kind: "cta"; title: string; text: string; label: string; to: string };

export interface ArticleFaqEntry {
    question: string;
    answer: string;
}

export interface Article {
    slug: string;
    title: string;
    seoTitle: string;
    description: string;
    category: ArticleCategory;
    publishedAt: string;
    updatedAt: string;
    readingMinutes: number;
    summary: string;
    keywords: string[];
    blocks: ArticleBlock[];
    faq?: ArticleFaqEntry[];
}

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
    explainer: "Explainer",
    "rate-watch": "Rate watch",
    data: "Data",
};

export const ARTICLES: Article[] = [
    {
        slug: "singapore-savings-rate-changes-2026",
        title: "Singapore Savings Account Rate Changes in 2026",
        seoTitle: "Singapore Savings Rate Changes in 2026 — HYSA Tracker",
        description:
            "A dated review of the Singapore savings-account rate changes tracked in 2026, which savers benefited, and what to check before the next repricing.",
        category: "rate-watch",
        publishedAt: "2026-12-04",
        updatedAt: "2026-12-04",
        readingMinutes: 6,
        summary:
            "Banks repriced bonus rates repeatedly in 2026. Here is the dated record, the direction of travel, and how to react without chasing every headline.",
        keywords: [
            "Singapore savings account rate changes 2026",
            "savings account interest rate Singapore",
            "HYSA rates 2026",
        ],
        blocks: [
            {
                kind: "p",
                text: "Singapore savings rates did not move in one direction in 2026. Several banks cut bonus rates in the first half of the year, then raised selected tiers or introduced limited-time bonuses later. Because most accounts pay a base rate plus conditional bonus interest, a single change to a salary, spend or balance tier can move your effective interest rate (EIR) by more than the headline rate suggests.",
            },
            {
                kind: "callout",
                title: "What this page covers",
                text: "Every change below is recorded in the site's dated rate history and, where available, links to the bank's source notice. The table is generated from the same registry as the [live calculator](/) and the [rate history](/history), so it cannot drift from the numbers used in the comparison.",
                tone: "info",
            },
            {
                kind: "h2",
                text: "2026 rate changes at a glance",
            },
            {
                kind: "rateChanges",
                year: 2026,
                limit: 12,
                caption:
                    "Most recent 2026 changes tracked across the accounts in the calculator.",
            },
            {
                kind: "p",
                text: "The table is deliberately limited to the most recent changes. The full record, including older snapshots and the source link for each change, is on each account page and in the [rate history](/history).",
            },
            {
                kind: "h2",
                text: "The direction of travel",
            },
            {
                kind: "p",
                text: "The first half of 2026 was mostly a repricing cycle. Trust Bank cut its base rate and several bonus tiers in March and again in June. OCBC lowered some 360 bonus rates in May, Standard Chartered lowered salary and spend bonuses on the first S$100,000, and GXS reduced its Boost Pocket rate in June. Maybank also simplified its iSAVvy tiers.",
            },
            {
                kind: "p",
                text: "The second half was more mixed. OCBC added a limited-time Save bonus in August and raised several categories in December. Maribank changed its base rate so it stacks with bonus tiers, GXS raised its three-month Boost Pocket rate in November, and Chocolate Finance increased its first S$20,000 rate. HSBC replaced its Everyday+ account with Rewards+ in November. The practical effect is that the gap between the best and worst account for a given profile widened, not that every rate fell.",
            },
            {
                kind: "h2",
                text: "Who benefited",
            },
            {
                kind: "ul",
                items: [
                    "Savers who already meet salary, spend and GIRO conditions, because the top tiers still pay materially more than flat-rate accounts.",
                    "Savers with larger balances at banks that raised their bonus cap or extended a higher tier, such as the OCBC Save changes and Chocolate Finance's expanded tier.",
                    "Savers willing to use a promotional or short-term pocket rate, such as the GXS Boost Pocket, as long as they track the expiry date.",
                ],
            },
            {
                kind: "h2",
                text: "What to do before the next change",
            },
            {
                kind: "ol",
                items: [
                    "Recalculate your EIR for your actual balance, salary and spending — not the advertised maximum. Use the [calculator](/) and check the result against your current account.",
                    "Check whether your bonus depends on a salary credit, card spend, GIRO count or balance growth. Missing one condition usually costs more than a small headline-rate change.",
                    "Keep an eye on the balance cap. A rate increase on the first S$75,000 does not help the part of your balance above it.",
                    "If you hold more than S$100,000 at one bank, compare the extra interest with the SDIC deposit-insurance limit. Splitting across banks can be both safer and higher-yielding.",
                ],
            },
            {
                kind: "h2",
                text: "How we track changes",
            },
            {
                kind: "p",
                text: "Each account page stores dated rate snapshots with a change summary and, where available, a source URL. The calculator uses the latest snapshot effective on or before today, so future-dated announcements do not affect the current comparison. The [high yield savings account Singapore guide](/high-yield-savings-account-singapore) explains how to compare the resulting EIR.",
            },
            {
                kind: "cta",
                title: "See what your balance earns today",
                text: "Enter your savings, age, salary and spending to rank every tracked account by the interest you would actually earn.",
                label: "Open the calculator",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Did savings account rates fall in 2026?",
                answer:
                    "Mostly in the first half. Trust Bank, OCBC, Standard Chartered and GXS reduced selected tiers between March and June. The second half was mixed, with OCBC, GXS and Chocolate Finance raising selected rates or bonuses. The effect on your account depends on which tier and conditions you actually meet.",
            },
            {
                question: "How often should I re-check my savings account?",
                answer:
                    "Check after any bank announcement and at least once a quarter. A rate change matters only if it affects the tier your balance or behaviour falls into, so recalculate your EIR rather than comparing headline rates.",
            },
        ],
    },
    {
        slug: "high-yield-savings-account-vs-fixed-deposit",
        title: "High Yield Savings Account vs Fixed Deposit in Singapore",
        seoTitle: "HYSA vs Fixed Deposit Singapore — Which Pays More?",
        description:
            "How high-yield savings accounts and fixed deposits differ on access, rate certainty, SDIC cover and returns — and when each one makes sense.",
        category: "explainer",
        publishedAt: "2026-11-20",
        updatedAt: "2026-12-04",
        readingMinutes: 7,
        summary:
            "A HYSA keeps your money accessible but the rate can move. A fixed deposit locks in a rate but your money. Here is how to choose between them.",
        keywords: [
            "HYSA vs fixed deposit Singapore",
            "high yield savings account vs fixed deposit",
            "fixed deposit Singapore",
        ],
        blocks: [
            {
                kind: "p",
                text: "Both a high-yield savings account (HYSA) and a fixed deposit pay interest on cash. The difference is what you give up to earn it: a HYSA keeps your money available but the rate can change, while a fixed deposit locks in a rate for a set term but restricts access. Which one is better depends less on the headline rate than on when you need the money.",
            },
            {
                kind: "callout",
                title: "The short answer",
                text: "Use a HYSA for your emergency fund and money you may need within 12 months. Use a fixed deposit for a known expense with a fixed date — a wedding, a renovation or a tax bill — when locking the rate is worth giving up access.",
                tone: "tip",
            },
            {
                kind: "h2",
                text: "How a high-yield savings account works",
            },
            {
                kind: "p",
                text: "A HYSA is a demand deposit account. You can withdraw at any time, usually with no penalty, and the bank pays a base rate plus bonus interest when you meet conditions such as salary crediting, card spending or GIRO payments. The [high yield savings account Singapore guide](/high-yield-savings-account-singapore) explains the common conditions and how to calculate your effective interest rate (EIR).",
            },
            {
                kind: "ul",
                items: [
                    "**Access:** withdraw any time, no fixed tenure.",
                    "**Rate:** variable; bonus tiers can change with little notice.",
                    "**Return:** depends on whether you meet the conditions and stay under the balance cap.",
                    "**Protection:** SGD deposits at MAS-regulated banks are covered by SDIC up to S$100,000 per depositor per bank.",
                    "**Tax:** interest earned by individuals is tax-free in Singapore.",
                ],
            },
            {
                kind: "h2",
                text: "How a fixed deposit works",
            },
            {
                kind: "p",
                text: "A fixed deposit pays a stated rate for a fixed term, typically 3 to 24 months. The rate is agreed at the start, so you know the return if you hold to maturity. Early withdrawal usually forfeits some or all of the interest, and some banks charge a fee. Minimum amounts are often higher than for a savings account.",
            },
            {
                kind: "ul",
                items: [
                    "**Access:** locked for the tenure; early withdrawal has a cost.",
                    "**Rate:** fixed for the term, regardless of later rate cuts.",
                    "**Return:** predictable if you hold to maturity.",
                    "**Protection:** also covered by SDIC up to S$100,000 per depositor per bank for SGD deposits.",
                    "**Tax:** interest is tax-free for individuals.",
                ],
            },
            {
                kind: "h2",
                text: "HYSA vs fixed deposit at a glance",
            },
            {
                kind: "table",
                headers: ["Feature", "High-yield savings account", "Fixed deposit"],
                rows: [
                    ["Access to money", "Any time", "At maturity; early exit has a penalty"],
                    ["Interest rate", "Variable, often base + bonus", "Fixed for the term"],
                    ["Conditions", "Salary, spend, GIRO or balance growth", "Usually none"],
                    ["Rate certainty", "Low", "High"],
                    ["Best for", "Emergency fund and short-term cash", "A known expense on a known date"],
                    ["SDIC cover", "Yes, up to S$100,000 per bank", "Yes, up to S$100,000 per bank"],
                    ["Typical minimum", "Often S$0–S$1,000", "Often S$5,000–S$20,000"],
                ],
            },
            {
                kind: "h2",
                text: "When a HYSA is the better choice",
            },
            {
                kind: "ul",
                items: [
                    "You need the money to stay available — an emergency fund, a home deposit or a car purchase you have not dated yet.",
                    "You already meet a bank's salary or spending conditions, so the bonus interest is genuinely achievable.",
                    "You want to split cash across several banks to stay within the SDIC limit.",
                    "You are comfortable recalculating your EIR when a bank changes its tiers.",
                ],
            },
            {
                kind: "h2",
                text: "When a fixed deposit is the better choice",
            },
            {
                kind: "ul",
                items: [
                    "You have a known payment date and will not need the money before then.",
                    "You expect rates to fall and want to lock in today's rate.",
                    "You would rather have a guaranteed return than chase bonus conditions.",
                    "You have already funded your emergency savings and want a separate bucket for a planned expense.",
                ],
            },
            {
                kind: "h2",
                text: "The break-even question",
            },
            {
                kind: "p",
                text: "The comparison is not only about the rate. A HYSA that pays 2.5% but requires S$500 of card spending you would not otherwise do is not really a 2.5% account. A fixed deposit at 2.2% with no conditions may be the better net result. The table below is illustrative; replace the rates with the ones you are actually offered.",
            },
            {
                kind: "table",
                caption: "Illustrative yearly interest, before tax and fees",
                headers: ["Balance", "HYSA at 2.50%", "Fixed deposit at 2.20%"],
                rows: [
                    ["S$25,000", "S$625", "S$550"],
                    ["S$50,000", "S$1,250", "S$1,100"],
                    ["S$100,000", "S$2,500", "S$2,200"],
                ],
            },
            {
                kind: "p",
                text: "The HYSA earns more in this example, but only if you meet the conditions and the rate stays at 2.50%. The fixed deposit earns less, but the return is known. That certainty has a price, and the gap above is a reasonable estimate of it.",
            },
            {
                kind: "h2",
                text: "SDIC and tax",
            },
            {
                kind: "p",
                text: "Both account types are covered by the Singapore Deposit Insurance Corporation up to S$100,000 per depositor per bank for SGD deposits. Foreign-currency deposits and investment products are not covered. Interest on both is tax-free for individuals. If you hold more than S$100,000 at one bank, the excess is uninsured — spreading deposits across banks keeps each one inside the limit.",
            },
            {
                kind: "h2",
                text: "How to decide",
            },
            {
                kind: "ol",
                items: [
                    "Separate your cash into an emergency fund, near-term spending and money with a fixed date.",
                    "Keep the emergency fund in a HYSA, even if the rate is lower than a promotional fixed deposit.",
                    "For the dated expense, compare the fixed-deposit rate with the HYSA rate you can realistically earn after conditions.",
                    "Check the early-withdrawal terms before locking anything in.",
                    "Revisit the decision when the fixed deposit matures or your HYSA rate changes.",
                ],
            },
            {
                kind: "cta",
                title: "Compare the HYSA side of the equation",
                text: "The calculator ranks every tracked Singapore savings account by the EIR you would actually earn for your balance and profile.",
                label: "Compare HYSA rates",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Is a fixed deposit safer than a high-yield savings account?",
                answer:
                    "Both are covered by SDIC up to S$100,000 per depositor per bank for SGD deposits. A fixed deposit has a fixed rate, so the return is more predictable, but your money is locked for the term. A HYSA is not riskier in terms of deposit protection; its rate is simply variable.",
            },
            {
                question: "Can I withdraw from a fixed deposit early?",
                answer:
                    "Usually yes, but early withdrawal typically forfeits interest and may incur a fee. The exact terms depend on the bank. Check the penalty before opening, especially if there is any chance you will need the money before maturity.",
            },
            {
                question: "Should I keep my emergency fund in a fixed deposit?",
                answer:
                    "Generally no. An emergency fund needs to be available immediately. A fixed deposit's early-withdrawal penalty works against the purpose of the fund. Keep the emergency portion in a savings account and use fixed deposits for money with a known future date.",
            },
        ],
    },
    {
        slug: "best-savings-account-without-salary-credit-singapore",
        title: "Best Savings Account in Singapore Without Salary Credit",
        seoTitle: "Best Savings Account Without Salary Credit Singapore",
        description:
            "The shortlist of Singapore savings accounts that do not require salary crediting, what they pay, and what you give up versus a salary-crediting account.",
        category: "explainer",
        publishedAt: "2026-11-27",
        updatedAt: "2026-12-04",
        readingMinutes: 6,
        summary:
            "No salary credit does not mean no interest. These accounts pay a flat or tiered rate without forcing you to move your income — with trade-offs worth understanding.",
        keywords: [
            "savings account without salary credit Singapore",
            "best savings account no salary credit",
            "no salary credit savings account",
        ],
        blocks: [
            {
                kind: "p",
                text: "Most of Singapore's highest-profile savings accounts are built around salary crediting. If you are self-employed, between jobs, studying, or simply do not want to move your salary, the advertised maximum rate is often out of reach. The alternative is a no-salary-credit account: a savings account that pays a flat or tiered rate without requiring your income to be credited there.",
            },
            {
                kind: "callout",
                title: "The short answer",
                text: "Maribank, GXS Savings, CIMB FastSaver and Maybank iSAVvy are the simplest accounts in this calculator that do not require salary crediting. They generally pay less than a fully optimised salary-crediting account, but they also ask less of you each month.",
                tone: "info",
            },
            {
                kind: "h2",
                text: "What counts as no salary credit",
            },
            {
                kind: "p",
                text: "A no-salary-credit account does not require a recurring salary credit to earn its main rate. It may still have other conditions — a minimum balance, a monthly top-up, or an optional bonus for card spending — but the core rate is available without moving your income. Accounts that pay a high rate only when you credit a salary are not no-salary-credit accounts, even if they also offer a base rate.",
            },
            {
                kind: "h2",
                text: "The shortlist",
            },
            {
                kind: "accountRates",
                profile: "no-salary",
                slugs: [
                    "mari-savings-account",
                    "gxs-savings-account",
                    "cimb-fastsaver",
                    "maybank-isavvy",
                ],
                caption:
                    "Illustrative EIR for a S$50,000 balance, age 30, with no salary credited to these accounts.",
            },
            {
                kind: "p",
                text: "The EIR above uses a S$50,000 balance and a profile that does not credit salary into these accounts. It is a like-for-like starting point, not a recommendation. Your own balance can change the ranking because several of these accounts use tiers.",
            },
            {
                kind: "h3",
                text: "Maribank",
            },
            {
                kind: "p",
                text: "Maribank's savings account is one of the simplest: a base rate with optional boosts for salary crediting or Shopee VIP membership. It is a digital bank, so onboarding is app-based, and the account is covered by SDIC like any other MAS-regulated bank deposit.",
            },
            {
                kind: "h3",
                text: "GXS Savings",
            },
            {
                kind: "p",
                text: "GXS uses a main account plus savings pockets. The main account rate and promotional pocket rates change periodically, so check the current terms in the calculator rather than relying on a headline. GXS is also MAS-regulated and SDIC-covered.",
            },
            {
                kind: "h3",
                text: "CIMB FastSaver",
            },
            {
                kind: "p",
                text: "CIMB FastSaver pays a tiered base rate and offers optional bonuses for salary crediting or card spending. Without those bonuses it is a straightforward place to keep cash, and the tiering rewards larger balances up to a point.",
            },
            {
                kind: "h3",
                text: "Maybank iSAVvy",
            },
            {
                kind: "p",
                text: "Maybank iSAVvy uses flat, non-additive tiers: the whole balance earns the rate for its tier. That makes it easy to reason about, but the rate is lower than a fully optimised bonus account. iSAVvy Plus is a separate product with a monthly top-up condition, so check which one you are opening.",
            },
            {
                kind: "h2",
                text: "What you give up versus a salary-crediting account",
            },
            {
                kind: "table",
                headers: ["Feature", "No-salary-credit account", "Salary-crediting account"],
                rows: [
                    ["Top EIR", "Usually lower", "Usually higher when all conditions are met"],
                    ["Monthly admin", "Minimal", "Salary, card spend, GIRO and balance checks"],
                    ["Rate stability", "Often simpler", "Can change with each bonus category"],
                    ["Best for", "Freelancers, students, no-move salary", "Savers who already meet the conditions"],
                ],
            },
            {
                kind: "p",
                text: "The gap can be significant. A salary-crediting account might pay two or three times the EIR of a flat-rate account — but only if you would have met the conditions anyway. If you would need to add S$500 of card spending or move your salary away from a better banking relationship, the net benefit is smaller than the headline suggests.",
            },
            {
                kind: "h2",
                text: "How to choose",
            },
            {
                kind: "ol",
                items: [
                    "Start with the amount you can leave untouched. A higher balance can unlock a better tier at some banks.",
                    "Check whether the account needs a minimum average daily balance or has a fall-below fee.",
                    "Compare the EIR for your actual balance in the [calculator](/), not the advertised maximum.",
                    "Consider whether you might qualify for an optional bonus later — a salary credit or card spend can change the ranking.",
                    "Keep the emergency portion accessible. Do not lock it in a fixed deposit to chase a slightly higher rate.",
                ],
            },
            {
                kind: "h2",
                text: "Common mistakes",
            },
            {
                kind: "ul",
                items: [
                    "Comparing a no-salary-credit account's base rate with a salary-crediting account's maximum rate.",
                    "Opening several accounts and tripping a fall-below fee on each one.",
                    "Ignoring a promotional rate's expiry date.",
                    "Assuming a digital bank is not SDIC-covered — MAS-regulated digital banks are.",
                    "Putting more than S$100,000 with one bank without considering the insurance limit.",
                ],
            },
            {
                kind: "cta",
                title: "Check the no-salary-credit ranking for your balance",
                text: "The calculator applies each account's tiering to your savings, age and profile — no salary credit required.",
                label: "Open the calculator",
                to: "/",
            },
        ],
        faq: [
            {
                question: "Which savings account pays the most without salary credit?",
                answer:
                    "It depends on your balance and whether you meet any optional conditions. Maribank, GXS, CIMB FastSaver and Maybank iSAVvy are the main no-salary-credit options in this calculator. Use the live comparison for a S$50,000 balance as a starting point, then change the balance to your own.",
            },
            {
                question: "Do no-salary-credit accounts still have conditions?",
                answer:
                    "Some do. They may require a minimum balance, a monthly top-up or a minimum initial deposit. What they do not require is a recurring salary credit. Read the account page for the exact conditions and the source link for the current terms.",
            },
        ],
    },
];

export function getArticle(slug: string): Article | undefined {
    return ARTICLES.find((article) => article.slug === slug);
}

export function articlePath(slug: string): string {
    return `/articles/${slug}`;
}
