/**
 * On-site articles and rate updates.
 *
 * Kept as plain data so the sitemap and llms.txt generators can load it
 * through Vite's SSR loader without pulling React into the build scripts.
 */

import type { Profile } from "@/types/profile";
import { COMPARISON_ARTICLES } from "./comparisonArticles";
import { RATE_HISTORY_REFERENCE_PROFILE_LABEL } from "./referenceProfile";

export type ArticleCategory =
    | "explainer"
    | "rate-watch"
    | "data"
    | "comparison";

/** One primary source backing a rate-watch article's claims. */
export interface ArticleSource {
    /** Short, factual label — never a bank's marketing copy. */
    label: string;
    url: string;
}

export interface ArticleComparisonProfile {
    /** Column heading in the rate table. */
    label: string;
    /** Small print explaining exactly which conditions the profile meets. */
    note: string;
    profile: Profile;
}

/** Metadata for the live side-by-side table inside a comparison article. */
export interface ArticleComparison {
    /** Registry slugs compared, in table order. */
    accountSlugs: string[];
    profiles: ArticleComparisonProfile[];
    /** One-paragraph answer shown above the table. */
    verdict: string;
}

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
    | { kind: "comparisonRates" }
    | { kind: "accountLinks"; slugs: string[]; intro?: string }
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
    /** Present when the article renders the live comparison rate table. */
    comparison?: ArticleComparison;
    /** Primary sources for the rate claims. Required on rate-watch posts. */
    sources?: ArticleSource[];
    /** ISO date the most recent quoted rate change takes effect. */
    effectiveDate?: string;
    /** Profile the quoted EIR figures assume, shown in the compliance block. */
    referenceProfile?: string;
}

export { ARTICLE_CATEGORY_LABELS, articlePath } from "./articleMeta";

const BASE_ARTICLES: Article[] = [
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
        effectiveDate: "2026-12-01",
        referenceProfile: RATE_HISTORY_REFERENCE_PROFILE_LABEL,
        sources: [
            {
                label: "Trust Bank — Trust+ and Flex Plan",
                url: "https://trustbank.sg/trust-plus/",
            },
            {
                label: "OCBC — 360 Account rates",
                url: "https://www.ocbc.com/personal-banking/deposits/360-savings-account",
            },
            {
                label: "Standard Chartered — Bonus$aver revision",
                url: "https://www.sc.com/sg/important-information/revision-of-bonusaver-myway-jumpstartaccount/",
            },
            {
                label: "GXS — Savings Account",
                url: "https://www.gxs.com.sg/savings-account",
            },
            {
                label: "Maybank — 2026 savings rate changes",
                url: "https://www.maybank2u.com.sg/en/personal/about_us/important-notices/2026/changes-current-savings-accounts-interest-hibah-tiers-rates.page",
            },
            {
                label: "Maribank — Mari Savings Account",
                url: "https://www.maribank.sg/product/mari-savings-account/",
            },
            {
                label: "Chocolate Finance — How it works",
                url: "https://www.chocolatefinance.com/how-it-works",
            },
            {
                label: "HSBC — Rewards+ account",
                url: "https://www.hsbc.com.sg/accounts/rewardsplus/",
            },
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
        slug: "mas-bank-licence-tiers-explained",
        title: "MAS Bank Licence Tiers Explained",
        seoTitle: "MAS Bank Licence Tiers Explained — Full vs Wholesale",
        description:
            "What Full, Qualifying Full, Wholesale and Merchant Bank licences actually permit, plus finance companies, representative offices and SGS primary dealers — sourced from MAS.",
        category: "explainer",
        publishedAt: "2026-12-04",
        updatedAt: "2026-12-04",
        readingMinutes: 9,
        summary:
            "A bank badge tells you what a provider is licensed to do, not how safe it is. Here is every MAS banking licence type, what it permits, and what it means for your savings.",
        keywords: [
            "MAS bank licence tiers",
            "full bank vs wholesale bank",
            "qualifying full bank Singapore",
            "merchant bank Singapore",
            "finance company licence Singapore",
        ],
        blocks: [
            {
                kind: "p",
                text: "Every bank account on this site carries a small badge: Local Bank, Qualifying Full Bank, Full Bank, Wholesale Bank, Merchant Bank, Finance Company, Representative Office, Financial Holding Company or SGS Primary Dealer. Those labels come from the MAS Financial Institutions Directory, but they are often read as a quality ranking. They are not. A tier describes the **type of licence or status** a provider holds and therefore what it is allowed to do in Singapore.",
            },
            {
                kind: "callout",
                title: "The one-line version",
                text: "A MAS licence tier tells you what a provider may do — take retail deposits, lend, advise, hold a banking group, or merely act as a liaison office. It is not a safety score, a credit rating or a recommendation.",
                tone: "info",
            },
            {
                kind: "h2",
                text: "Why MAS has different licence types",
            },
            {
                kind: "p",
                text: "MAS regulates different financial activities under different Acts. A bank taking Singapore-dollar retail deposits needs a banking licence under the [Banking Act](https://sso.agc.gov.sg/Act/BA1970). A finance company taking deposits and making loans is licensed under the [Finance Companies Act](https://sso.agc.gov.sg/Act/FCA1967). A group that owns a bank may be supervised as a financial holding company under the [Financial Holding Companies Act](https://sso.agc.gov.sg/Act/FHCA2013). The licence follows the activity, not the brand name.",
            },
            {
                kind: "p",
                text: "That is why a familiar logo can sit next to a different tier. A foreign bank may operate through a full bank branch, a Qualifying Full Bank, a wholesale bank or a representative office. An investment platform may be MAS-licensed without being a bank at all. The [MAS page on types of deposit-taking institutions](https://www.mas.gov.sg/regulation/banking/types-of-deposit-taking-institutions) is the primary reference for the banking categories.",
            },
            {
                kind: "h2",
                text: "The tiers at a glance",
            },
            {
                kind: "table",
                caption:
                    "Retail deposit access is a simplification for savers; the exact permitted business is set by the licence and the Banking Act.",
                headers: [
                    "Tier",
                    "Who it is",
                    "Retail savings account?",
                    "What it means for you",
                ],
                rows: [
                    [
                        "Local Bank",
                        "Singapore-incorporated full bank",
                        "Yes",
                        "Universal banking: deposits, cheques, lending and other MAS-regulated services.",
                    ],
                    [
                        "Qualifying Full Bank",
                        "Foreign full bank with QFB privileges",
                        "Yes",
                        "Wider retail network — up to 25 locations, ATM sharing and CPF/SRS accounts.",
                    ],
                    [
                        "Full Bank",
                        "Foreign bank with a full banking licence",
                        "Yes",
                        "Broad banking business, but generally a smaller retail network than a QFB.",
                    ],
                    [
                        "Wholesale Bank",
                        "Bank serving corporates and institutions",
                        "No SGD retail banking",
                        "Same broad banking range as a full bank, except Singapore-dollar retail banking.",
                    ],
                    [
                        "Merchant Bank",
                        "Corporate-finance / wholesale bank",
                        "Not an ordinary retail bank",
                        "Underwriting, advisory, M&A and capital-markets work; not a consumer savings bank.",
                    ],
                    [
                        "Finance Company",
                        "Licensed under the Finance Companies Act",
                        "Yes",
                        "Deposits and loans, including SME lending; narrower services than a bank.",
                    ],
                    [
                        "Representative Office (Banking)",
                        "Foreign bank's liaison office",
                        "No",
                        "Liaison, research and feasibility studies only; cannot transact banking business.",
                    ],
                    [
                        "Financial Holding Company (Banking)",
                        "Holding company of a banking group",
                        "No",
                        "Owns the bank; it is not itself a bank and does not take retail deposits.",
                    ],
                    [
                        "SGS Primary Dealer",
                        "Market-maker appointed by MAS",
                        "Not a licence tier",
                        "A role in the SGS market; the institution's banking licence is listed separately.",
                    ],
                ],
            },
            {
                kind: "h2",
                text: "Full banks: local and foreign",
            },
            {
                kind: "h3",
                text: "Local full banks",
            },
            {
                kind: "p",
                text: "A local bank is incorporated in Singapore and licensed under the Banking Act. It may undertake universal banking: deposit taking, cheque services, lending, and other businesses regulated or authorised by MAS, including financial advisory, insurance broking and capital-market services. Full banks are prohibited from non-financial activities, and [section 30 of the Banking Act](https://sso.agc.gov.sg/Act/BA1970) defines the permissible activities.",
            },
            {
                kind: "h3",
                text: "Foreign full banks and Qualifying Full Banks",
            },
            {
                kind: "p",
                text: "A foreign bank can operate in Singapore through a full bank branch. A Qualifying Full Bank (QFB) is a foreign full bank with additional privileges, not a separate licence category. According to MAS, a QFB may operate up to 25 locations and may share ATMs with other QFBs, relocate sub-branches, offer debit services through an EFTPOS network, and offer Supplementary Retirement Scheme and CPF Investment Scheme accounts.",
            },
            {
                kind: "ul",
                items: [
                    "**QFB is a privilege on top of a full bank licence.** The underlying licence is still a full bank licence.",
                    "**The 25-location cap is a network rule,** not a deposit-insurance or product-quality rating.",
                    "**Retail access is broader than a standard foreign full bank,** which is why QFBs appear in consumer comparisons more often.",
                ],
            },
            {
                kind: "h2",
                text: "Wholesale banks",
            },
            {
                kind: "p",
                text: "Wholesale banks are licensed under the Banking Act and may engage in the same range of banking business as full banks — except that they do not carry out Singapore-dollar retail banking activities. They serve corporates and institutional clients, and operate within MAS's [Guidelines for Operations of Wholesale Banks](https://www.mas.gov.sg/regulation/guidelines/guidelines-for-operation-of-wholesale-banks). If you are a retail saver looking for a savings account, a wholesale bank is generally not the place to look.",
            },
            {
                kind: "h2",
                text: "Merchant banks",
            },
            {
                kind: "p",
                text: "Merchant banks are also licensed under the Banking Act, with their permitted business set out in section 55V. They are not ordinary retail commercial banks. Their focus is corporate finance and wholesale banking — underwriting, mergers and acquisitions, advisory and capital-markets services — rather than consumer savings accounts. MAS consulted on the merchant bank regime in 2019; the [consultation paper](https://www.mas.gov.sg/-/media/mas/news/media-releases/2019/consultation-paper-on-regulating-merchant-banks-under-the-banking-act.pdf) explains the policy background.",
            },
            {
                kind: "h2",
                text: "Finance companies",
            },
            {
                kind: "p",
                text: "Finance companies are licensed and governed by the Finance Companies Act, not the Banking Act. Their activities include deposit taking and lending to individuals and corporations, including SMEs. They can accept retail deposits, but they offer a narrower range of services than a full bank. MAS has also adjusted the finance-company rules to support SME lending; see its [2017 media release](https://www.mas.gov.sg/news/media-releases/2017/changes-to-finance-company-regulations-to-enhance-their-ability-to-finance-smes).",
            },
            {
                kind: "h2",
                text: "Representative offices",
            },
            {
                kind: "p",
                text: "A bank representative office is registered under section 13A of the Banking Act. It may carry out liaison work, market research or feasibility studies, but it is not allowed to transact banking, securities or any other business in Singapore. Registration does not imply that the parent will receive a banking licence later. The [MAS application notes](https://licensing.gobusiness.gov.sg/licence-directory/mas/application-for-bank-representative-office) spell out the permitted activities. For savers, a representative office is not a deposit-taking institution.",
            },
            {
                kind: "h2",
                text: "Financial holding companies",
            },
            {
                kind: "p",
                text: "A financial holding company (FHC) is a non-operating company that holds a bank or insurer as a subsidiary. A designated FHC with a bank subsidiary is supervised by MAS under the Financial Holding Companies Act 2013, but the holding company itself is not a bank and does not take retail deposits. The bank subsidiary holds the banking licence and appears separately in the MAS directory.",
            },
            {
                kind: "h2",
                text: "SGS Primary Dealer is a role, not a tier",
            },
            {
                kind: "p",
                text: "An SGS Primary Dealer is an institution appointed by MAS to make markets in Singapore Government Securities. It is a market-making role, not a separate retail banking licence. A primary dealer can also be a bank, which is why DBS, OCBC and UOB appear in both contexts. MAS lists the [primary dealers and retail access channels](https://www.mas.gov.sg/bonds-and-bills/investing-in-singapore-government-securities/find-a-primary-dealer) separately.",
            },
            {
                kind: "h2",
                text: "What “Not a bank” means",
            },
            {
                kind: "p",
                text: "Some products in this calculator are offered by MAS-licensed investment platforms rather than banks. They are not Singapore-dollar bank deposits. Customer money should be segregated from the platform's own assets under independent custody, but the product can still fall in value and is not covered by the Singapore Deposit Insurance Corporation (SDIC) deposit-insurance scheme. The [tier guide](/tiers) explains the non-bank group in more detail.",
            },
            {
                kind: "callout",
                title: "Licensing is not a guarantee",
                text: "MAS licensing means the provider is subject to regulatory requirements. It is not a capital guarantee, a credit rating or a promise that a product will pay a particular return. Check the specific product terms and the [SDIC coverage rules](https://www.sdic.org.sg/di_scope_of_coverage/) before depositing.",
                tone: "warning",
            },
            {
                kind: "h2",
                text: "What this means for your savings",
            },
            {
                kind: "ul",
                items: [
                    "**Retail deposit access:** local banks, QFBs, foreign full banks, finance companies and some non-bank products are available to retail savers. Wholesale banks, merchant banks, representative offices and FHCs are not ordinary retail savings providers.",
                    "**SDIC protection:** the Deposit Insurance Scheme covers SGD deposits up to S$100,000 per depositor per member. Full banks and finance companies are the relevant deposit-taking members; check the [SDIC member list](https://www.sdic.org.sg/di_scheme_members/) rather than assuming from the badge.",
                    "**Product range:** a local full bank can offer deposits, cards, loans and investments; a finance company is narrower; a wholesale or merchant bank is built for corporate clients.",
                    "**Rates are not ranked by tier:** a smaller finance company or digital bank can pay more than a large full bank. Compare the effective interest rate (EIR) for your balance, not the badge.",
                ],
            },
            {
                kind: "h2",
                text: "How to verify a provider",
            },
            {
                kind: "ol",
                items: [
                    "Search the [MAS Financial Institutions Directory](https://eservices.mas.gov.sg/fid) for the exact legal entity and its licence type or status.",
                    "Check the [MAS Investor Alert List](https://www.mas.gov.sg/investor-alert-list) for entities that are not authorised to deal in regulated products.",
                    "For deposit insurance, search the [SDIC DI Scheme member list](https://www.sdic.org.sg/di_scheme_members/) and read the [scope of coverage](https://www.sdic.org.sg/di_scope_of_coverage/).",
                    "Read the product terms: a bank deposit is not the same as an investment product, even when both are offered inside a banking app.",
                ],
            },
            {
                kind: "h2",
                text: "Common misconceptions",
            },
            {
                kind: "ul",
                items: [
                    "**“Full Bank is safer than Wholesale Bank.”** The tiers describe permitted business, not financial strength. A wholesale bank may be a large global institution; it simply does not offer SGD retail banking.",
                    "**“QFB is a different licence.”** It is a set of privileges for a foreign full bank, including a 25-location network.",
                    "**“Every MAS-licensed provider is SDIC-insured.”** Deposit insurance depends on the product and scheme membership, not just the licence.",
                    "**“SGS Primary Dealer is a banking tier.”** It is a market-making appointment and appears separately from the bank's licence.",
                ],
            },
            {
                kind: "h2",
                text: "Primary sources",
            },
            {
                kind: "ul",
                items: [
                    "[MAS — Types of Deposit-Taking Institutions](https://www.mas.gov.sg/regulation/banking/types-of-deposit-taking-institutions)",
                    "[MAS — Licensing and Authorisation for Banking Business](https://www.mas.gov.sg/regulation/banking/licensing-and-authorisation-for-banking-business)",
                    "[Banking Act 1970 (Singapore Statutes Online)](https://sso.agc.gov.sg/Act/BA1970)",
                    "[Finance Companies Act 1967 (Singapore Statutes Online)](https://sso.agc.gov.sg/Act/FCA1967)",
                    "[Financial Holding Companies Act 2013 (Singapore Statutes Online)](https://sso.agc.gov.sg/Act/FHCA2013)",
                    "[MAS — Financial Institutions Directory](https://eservices.mas.gov.sg/fid)",
                    "[MAS — Investor Alert List](https://www.mas.gov.sg/investor-alert-list)",
                    "[SDIC — Deposit Insurance coverage](https://www.sdic.org.sg/di_scope_of_coverage/)",
                ],
            },
            {
                kind: "cta",
                title: "See which tier each tracked account belongs to",
                text: "The tier guide groups every tracked bank and provider by its MAS licence, with links to the official directory entry.",
                label: "Open the tier guide",
                to: "/tiers",
            },
        ],
        faq: [
            {
                question: "Does a higher MAS tier mean a safer bank?",
                answer:
                    "No. A tier describes the type of licence or status and what the institution may do. It is not a safety, credit or product-quality ranking. Financial strength and deposit protection are separate questions; check the institution's disclosures and SDIC scheme membership.",
            },
            {
                question: "Is every MAS-licensed institution covered by SDIC?",
                answer:
                    "No. SDIC deposit insurance covers eligible Singapore-dollar deposits at DI Scheme members, up to S$100,000 per depositor per member. Wholesale banks, merchant banks, representative offices and financial holding companies are not ordinary retail deposit-taking institutions, and investment products are not deposits. Check the SDIC member list and scope of coverage.",
            },
            {
                question: "Can a wholesale or merchant bank open a savings account for me?",
                answer:
                    "Generally no. Wholesale banks do not carry out Singapore-dollar retail banking, and merchant banks are corporate-finance and wholesale institutions rather than consumer savings banks. For a retail savings account, look at local banks, Qualifying Full Banks, foreign full banks and finance companies.",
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

export const ARTICLES: Article[] = [
    ...BASE_ARTICLES,
    ...COMPARISON_ARTICLES,
];

export function getArticle(slug: string): Article | undefined {
    return ARTICLES.find((article) => article.slug === slug);
}
