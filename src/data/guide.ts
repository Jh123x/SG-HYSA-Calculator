/**
 * Content for the keyword-targeted guide at
 * `/high-yield-savings-account-singapore`.
 *
 * Kept as plain data (no React) so the guide page, the structured-data
 * builders and the build-time prerenderer all read the same copy.
 */

export interface GuideFaqEntry {
    question: string;
    answer: string;
}

/**
 * Q&A rendered in full on the guide page. Because every answer is visible,
 * the `FAQPage` schema built from these entries matches the page content.
 */
export const GUIDE_FAQ: GuideFaqEntry[] = [
    {
        question: "What is the best high-yield savings account in Singapore?",
        answer:
            "There is no single best account, because the highest effective interest rate depends on your salary, card spending, balance and whether you will complete the bonus conditions every month. Salary-crediting accounts such as UOB One, OCBC 360 and DBS Multiplier tend to pay the most when you already meet their conditions. If you do not want to move your salary, flat-rate accounts such as Maribank, GXS and CIMB FastSaver are simpler. Compare the EIR for your own profile in the calculator rather than choosing on the advertised rate.",
    },
    {
        question: "How much interest can I earn on S$50,000 in Singapore?",
        answer:
            "At an effective interest rate of 2.00% p.a., S$50,000 earns about S$1,000 a year. At 3.00% it earns about S$1,500. The table on this page shows the EIR each tracked account pays on an illustrative S$50,000 balance, and the yearly interest that implies. Bonus conditions, balance caps and tiering mean the advertised rate is usually higher than what most savers actually earn.",
    },
    {
        question: "Is a high-yield savings account safe in Singapore?",
        answer:
            "Savings accounts at MAS-regulated banks are covered by the Singapore Deposit Insurance Corporation (SDIC) up to S$100,000 per depositor per bank, for SGD deposits. This includes savings accounts and fixed deposits, but not foreign-currency deposits or investment products. Non-bank providers such as Chocolate Finance are not banks, so their products are not SDIC-insured. Spreading larger balances across several banks also keeps each bank within the insured limit.",
    },
    {
        question: "Do I need to lock in my money?",
        answer:
            "No. A high-yield savings account is a demand deposit account, so you can withdraw your money at any time without a lock-in period or early-withdrawal penalty. That is the main difference from a fixed deposit, which pays a fixed rate for a set tenure but restricts access to your money. The trade-off is that savings account rates can fall, while a fixed deposit locks in the rate for its term.",
    },
    {
        question: "Can foreigners open a high-yield savings account in Singapore?",
        answer:
            "Yes. Most Singapore banks let foreigners open a savings account with a valid pass — such as an Employment Pass, S Pass, Student Pass or dependent pass — plus proof of address and the bank's minimum initial deposit. Some banks also accept work-visa holders through their app or branch. Requirements vary, so check the bank's onboarding page. Non-residents may face higher minimum balances or different bonus conditions.",
    },
    {
        question: "How often do Singapore savings account rates change?",
        answer:
            "Banks review savings rates several times a year, usually in response to changes in the Singapore Overnight Rate Average (SORA) and the global interest-rate cycle. A single account can change its bonus categories, balance caps or base rate without much notice. This site records each dated change with a source link on the account page and in the rate history, so you can see how a rate has moved rather than only what it is today.",
    },
];
