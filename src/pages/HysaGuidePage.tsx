import { useMemo } from "react";
import { Link as RouterLink } from "react-router";
import {
    Box,
    Button,
    Link as MuiLink,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { bankRegistry, deriveCurrentFromHistory } from "@/banks";
import { NewProfile } from "@/types/profile";
import { useSeo } from "@/seo/useSeo";
import { PageMeta, PageShell } from "@/Components/PageShell";
import {
    GUIDE_DESCRIPTION,
    GUIDE_PATH,
    GUIDE_TITLE,
    buildGuideStructuredData,
    type FaqSchemaEntry,
} from "@/seo/site";
import { schemaAccounts, latestRateDate } from "@/seo/accounts";
import {
    borderColor,
    mutedColor,
    primaryColor,
    surfaceColor,
    textColor,
} from "@/consts/theme";

/**
 * Illustrative profile for the comparison table. It deliberately meets the
 * common salary-credit and card-spend conditions, but holds no investment or
 * insurance products, so accounts that require those show the lower rate.
 */
const GUIDE_PROFILE = NewProfile({
    Savings: 50_000,
    Age: 30,
    Salary: 5_000,
    Spending: 1_000,
    GiroTransactions: 3,
});

const GUIDE_PUBLISHED = "2026-12-04";

const GUIDE_FAQ: FaqSchemaEntry[] = [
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

interface GuideRow {
    slug: string;
    name: string;
    bankName: string;
    path: string;
    eir: number;
    yearly: number;
    conditions: string;
    isNonBank: boolean;
}

function useGuideRows(): GuideRow[] {
    return useMemo(
        () =>
            bankRegistry.accounts
                .map((account) => {
                    const institution = bankRegistry.getInstitutionForAccount(
                        account.slug,
                    );
                    const { interestFn } = deriveCurrentFromHistory(
                        account.history,
                    );
                    const result = interestFn(GUIDE_PROFILE);
                    return {
                        slug: account.slug,
                        name: account.name,
                        bankName: institution?.name ?? "—",
                        path: bankRegistry.getAccountPath(account.slug) ?? "/",
                        eir: result.toYearlyPercent(),
                        yearly: result.toYearly(),
                        conditions: account.factors.join(", "),
                        isNonBank: !institution?.mas,
                    };
                })
                .sort((a, b) => b.eir - a.eir),
        [],
    );
}

const h2Sx = {
    color: textColor,
    fontWeight: 700,
    fontSize: { xs: "1.25rem", sm: "1.5rem" },
    mt: 5,
    mb: 1.5,
    scrollMarginTop: "24px",
} as const;

const h3Sx = {
    color: textColor,
    fontWeight: 600,
    fontSize: { xs: "1.02rem", sm: "1.1rem" },
    mt: 3,
    mb: 1,
} as const;

const bodySx = {
    color: textColor,
    opacity: 0.82,
    lineHeight: 1.75,
    mb: 1.5,
} as const;

const linkSx = {
    color: primaryColor,
    textDecoration: "none",
    fontWeight: 500,
    "&:hover": { textDecoration: "underline" },
} as const;

const TOC = [
    { id: "what-is-a-hysa", label: "What is a HYSA in Singapore?" },
    { id: "compare-rates", label: "Compare rates for S$50,000" },
    { id: "best-by-profile", label: "Which account fits you?" },
    { id: "conditions", label: "Conditions that change your rate" },
    { id: "open-an-account", label: "How to open an account" },
    { id: "mistakes", label: "Common mistakes" },
    { id: "faqs", label: "FAQs" },
] as const;

/**
 * Keyword-targeted guide at `/high-yield-savings-account-singapore`.
 *
 * The calculator is the tool; this page is the editorial answer to the
 * informational query. It links to every tracked account, uses live registry
 * data for the comparison table and keeps the FAQ answers visible so the
 * FAQPage schema matches what a reader (or crawler) sees.
 */
export const HysaGuidePage = () => {
    const rows = useGuideRows();
    const ratesUpdated = latestRateDate();
    // The guide is new today, so `dateModified` must not precede
    // `datePublished` when the latest rate change is a few days older.
    const dateModified =
        ratesUpdated > GUIDE_PUBLISHED ? ratesUpdated : GUIDE_PUBLISHED;

    const structuredData = useMemo(
        () =>
            buildGuideStructuredData({
                title: GUIDE_TITLE,
                description: GUIDE_DESCRIPTION,
                path: GUIDE_PATH,
                datePublished: GUIDE_PUBLISHED,
                dateModified,
                faqEntries: GUIDE_FAQ,
                accounts: schemaAccounts(),
            }),
        [dateModified],
    );

    useSeo({
        title: GUIDE_TITLE,
        description: GUIDE_DESCRIPTION,
        path: GUIDE_PATH,
        ogType: "article",
        structuredData,
    });

    return (
        <PageShell
            eyebrow="Guide"
            title="High Yield Savings Account Singapore"
            description={GUIDE_DESCRIPTION}
            meta={
                <>
                    <PageMeta>
                        By{" "}
                        <MuiLink
                            href="https://jh123x.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={linkSx}
                        >
                            Jh123x
                        </MuiLink>
                    </PageMeta>
                    <PageMeta>
                        Updated{" "}
                        {new Date(`${dateModified}T00:00:00`).toLocaleDateString(
                            "en-SG",
                            { day: "numeric", month: "long", year: "numeric" },
                        )}
                    </PageMeta>
                    <PageMeta>
                        {bankRegistry.accounts.length} accounts across{" "}
                        {bankRegistry.institutions.length} providers
                    </PageMeta>
                </>
            }
            actions={
                <>
                    <Button
                        component={RouterLink}
                        to="/"
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        sx={{
                            backgroundColor: primaryColor,
                            color: "#fff",
                            textTransform: "none",
                            fontWeight: 600,
                            "&:hover": {
                                backgroundColor: primaryColor,
                                opacity: 0.9,
                            },
                        }}
                    >
                        Open calculator
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/articles"
                        variant="outlined"
                        sx={{
                            color: textColor,
                            borderColor: `${textColor}30`,
                            textTransform: "none",
                            fontWeight: 600,
                            "&:hover": {
                                borderColor: primaryColor,
                                backgroundColor: `${primaryColor}10`,
                            },
                        }}
                    >
                        Articles
                    </Button>
                </>
            }
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "High Yield Savings Account Singapore" },
            ]}
        >
            <Box component="article" sx={{ maxWidth: 900 }}>
                <Typography variant="body1" sx={bodySx}>
                    A high-yield savings account (HYSA) in Singapore is a
                    savings account that pays bonus interest when you meet the
                    bank&apos;s conditions — crediting your salary, spending on
                    a linked card, paying bills by GIRO or growing your
                    balance each month. The headline rate is usually the
                    maximum; the rate you actually earn is the effective
                    interest rate (EIR).
                </Typography>
                <Typography variant="body1" sx={bodySx}>
                    This guide compares every high-yield savings account
                    tracked by the{" "}
                    <MuiLink component={RouterLink} to="/" sx={linkSx}>
                        SG HYSA Calculator
                    </MuiLink>
                    . The table below is calculated live from the same rate
                    data as the calculator, so it reflects the current rates
                    for an illustrative S$50,000 balance. Change the inputs in
                    the calculator to see the EIR for your own salary, spending
                    and balance.
                </Typography>

                <Paper
                    sx={{
                        p: { xs: 2, sm: 2.5 },
                        mt: 3,
                        backgroundColor: surfaceColor,
                        border: `1px solid ${borderColor}`,
                    }}
                >
                    <Typography
                        component="h2"
                        variant="h5"
                        sx={{
                            color: textColor,
                            fontWeight: 700,
                            fontSize: "1.05rem",
                            mb: 1,
                        }}
                    >
                        Key takeaways
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.5, color: textColor, opacity: 0.82 }}>
                        <li style={{ marginBottom: 8 }}>
                            Compare EIR, not the advertised maximum. The
                            headline rate normally assumes you meet every
                            condition and stay under the balance cap.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            The best account depends on your profile. A
                            salary-crediting account can pay more than a
                            no-condition account, but only if you would meet
                            the conditions anyway.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            Splitting a larger balance across accounts can beat
                            one account, because bonus rates are capped and
                            SDIC insurance covers S$100,000 per bank.
                        </li>
                        <li>
                            Singapore savings account interest is tax-free for
                            individuals, and savings accounts have no lock-in.
                        </li>
                    </Box>
                </Paper>

                <Box
                    component="nav"
                    aria-label="On this page"
                    sx={{ mt: 3, mb: 1 }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            color: mutedColor,
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                        }}
                    >
                        On this page
                    </Typography>
                    <Box
                        component="ul"
                        sx={{
                            listStyle: "none",
                            p: 0,
                            m: 0,
                            mt: 0.75,
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                        }}
                    >
                        {TOC.map((item) => (
                            <Box component="li" key={item.id}>
                                <MuiLink
                                    href={`#${item.id}`}
                                    sx={{
                                        ...linkSx,
                                        fontSize: "0.82rem",
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: 5,
                                        px: 1.25,
                                        py: 0.5,
                                        display: "inline-block",
                                    }}
                                >
                                    {item.label}
                                </MuiLink>
                            </Box>
                        ))}
                    </Box>
                </Box>

                <Box component="section" id="what-is-a-hysa">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        What counts as a high-yield savings account in
                        Singapore?
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        A normal savings account pays a small base rate, often
                        0.05% p.a., on the whole balance. A high-yield savings
                        account adds bonus interest on top when you meet
                        conditions such as salary crediting, eligible card
                        spending, GIRO bill payments, insurance or investments.
                        Some digital banks and newer providers skip the
                        conditions and pay a single flat rate instead.
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Either way, the money stays in a demand deposit
                        account: you can withdraw it at any time, there is no
                        fixed tenure and no early-withdrawal penalty. That is
                        the practical difference from a fixed deposit, which
                        usually pays a guaranteed rate for a locked term. For a
                        side-by-side explanation, see{" "}
                        <MuiLink component={RouterLink} to="/faq" sx={linkSx}>
                            the Singapore HYSA FAQ
                        </MuiLink>
                        .
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Two other features matter when comparing accounts.
                        First, bonus interest is usually capped: the rate may
                        apply only to the first S$50,000, S$100,000 or
                        S$150,000. Second, safety differs by provider. Savings
                        accounts at MAS-regulated banks are covered by SDIC up
                        to S$100,000 per depositor per bank, while non-bank
                        providers are not. The{" "}
                        <MuiLink component={RouterLink} to="/tiers" sx={linkSx}>
                            MAS licence tier guide
                        </MuiLink>{" "}
                        explains which providers are banks.
                    </Typography>
                </Box>

                <Box component="section" id="compare-rates">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        Compare HYSA rates for a S$50,000 balance
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        The table shows the current yearly interest and EIR for
                        an illustrative profile: S$50,000 in savings, age 30,
                        S$5,000 salary credited, S$1,000 monthly card spend and
                        three GIRO transactions. It assumes you meet the salary
                        and spending conditions, but holds no investment or
                        insurance products. Accounts that require those
                        products will therefore show a lower EIR than their
                        advertised maximum.
                    </Typography>

                    <TableContainer
                        component={Paper}
                        sx={{
                            mt: 2,
                            backgroundColor: surfaceColor,
                            border: `1px solid ${borderColor}`,
                            overflowX: "auto",
                        }}
                    >
                        <Table
                            size="small"
                            aria-label="Singapore high-yield savings account rates for a S$50,000 balance"
                        >
                            <TableHead>
                                <TableRow>
                                    <TableCell>Account</TableCell>
                                    <TableCell
                                        sx={{
                                            display: {
                                                xs: "none",
                                                md: "table-cell",
                                            },
                                        }}
                                    >
                                        Conditions
                                    </TableCell>
                                    <TableCell align="right">EIR</TableCell>
                                    <TableCell align="right">
                                        Interest / year
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row) => (
                                    <TableRow key={row.slug}>
                                        <TableCell sx={{ color: textColor }}>
                                            <MuiLink
                                                component={RouterLink}
                                                to={row.path}
                                                sx={linkSx}
                                            >
                                                {row.name}
                                            </MuiLink>
                                            <Typography
                                                component="span"
                                                sx={{
                                                    display: "block",
                                                    color: mutedColor,
                                                    fontSize: "0.72rem",
                                                }}
                                            >
                                                {row.bankName}
                                                {row.isNonBank
                                                    ? " · not a bank"
                                                    : ""}
                                            </Typography>
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: mutedColor,
                                                fontSize: "0.78rem",
                                                display: {
                                                    xs: "none",
                                                    md: "table-cell",
                                                },
                                            }}
                                        >
                                            {row.conditions || "No conditions"}
                                        </TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                color: primaryColor,
                                                fontWeight: 700,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {row.eir.toFixed(2)}%
                                        </TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                color: textColor,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            S${row.yearly.toFixed(0)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Typography
                        variant="caption"
                        sx={{ color: mutedColor, display: "block", mt: 1 }}
                    >
                        Illustrative only. Rates, tiers and conditions change;
                        verify the current terms with the bank.{" "}
                        <MuiLink component={RouterLink} to="/" sx={linkSx}>
                            Calculate your own EIR →
                        </MuiLink>
                    </Typography>
                </Box>

                <Box component="section" id="best-by-profile">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        Which type of HYSA fits your profile?
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Singapore&apos;s savings accounts broadly fall into
                        four groups. The right one depends less on the headline
                        rate than on the conditions you can comfortably meet
                        every month.
                    </Typography>

                    <Typography component="h3" variant="h5" sx={h3Sx}>
                        If you already credit your salary
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Salary-crediting accounts usually have the highest
                        ceiling: UOB One, OCBC 360, DBS Multiplier, BOC
                        SmartSaver, Standard Chartered Bonus$aver, HSBC
                        Everyday Global, Maybank SaveUp and Citi Interest
                        Booster all reward income crediting. The catch is that
                        these accounts often need a second condition — card
                        spend, GIRO bills, insurance or investments — before the
                        top tier unlocks. Moving your salary is only worth it
                        if the extra interest beats the effort and any lost
                        benefits at your current bank.
                    </Typography>

                    <Typography component="h3" variant="h5" sx={h3Sx}>
                        If you do not want to move your salary
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Flat-rate accounts are simpler. Maribank, GXS,
                        CIMB FastSaver and Maybank iSAVvy generally pay a
                        single rate without salary crediting, and some have no
                        minimum balance or fall-below fee. The rate is usually
                        lower than a fully optimised salary-crediting account,
                        but it is earned without monthly admin. That can be the
                        better trade for freelancers, students, new graduates
                        or anyone who would otherwise miss a condition.
                    </Typography>

                    <Typography component="h3" variant="h5" sx={h3Sx}>
                        If you have a large balance
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Bonus rates are capped, so a large balance can earn a
                        blended rate far below the advertised maximum. Check
                        the cap before you consolidate. Splitting S$200,000
                        across two banks can earn more than leaving it in one
                        account above its bonus cap, and it keeps each bank
                        within SDIC&apos;s S$100,000 limit. Use the{" "}
                        <MuiLink component={RouterLink} to="/optimize" sx={linkSx}>
                            Optimize page
                        </MuiLink>{" "}
                        to test split scenarios.
                    </Typography>

                    <Typography component="h3" variant="h5" sx={h3Sx}>
                        If you prefer a digital bank
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Trust Bank, GXS and Maribank are app-first and often
                        have lower barriers to entry. Trust&apos;s accounts can
                        pay more when you meet its card-spend and salary
                        conditions, while GXS and Maribank are closer to
                        no-conditions products. Digital banks are still
                        MAS-regulated, so the same SDIC limit applies.
                    </Typography>
                </Box>

                <Box component="section" id="conditions">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        Conditions that change your effective rate
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Most disappointing HYSA returns come from a condition
                        that was missed, not from a bad account. These are the
                        levers that move the EIR:
                    </Typography>
                    <Box component="ul" sx={{ color: textColor, opacity: 0.82, lineHeight: 1.8, pl: 2.5 }}>
                        <li>
                            <strong>Salary credit.</strong> Usually needs a
                            recurring GIRO or PayNow salary credit of at least
                            S$1,600–S$2,000 into that specific account.
                        </li>
                        <li>
                            <strong>Card spend.</strong> A minimum eligible
                            spend, commonly S$500 a month, on the bank&apos;s
                            own credit or debit card.
                        </li>
                        <li>
                            <strong>GIRO bill payments.</strong> A set number of
                            GIRO transactions, or a minimum total, each month.
                        </li>
                        <li>
                            <strong>Balance growth.</strong> Some accounts
                            reward a monthly increase rather than a fixed
                            balance.
                        </li>
                        <li>
                            <strong>Investment or insurance.</strong> These
                            categories pay the most but usually require buying
                            a product, which can cost more than the extra
                            interest.
                        </li>
                        <li>
                            <strong>Balance caps and tiering.</strong> The
                            headline rate may apply only to part of your
                            balance, and the rest can earn the base rate.
                        </li>
                    </Box>
                    <Typography variant="body1" sx={{ ...bodySx, mt: 1.5 }}>
                        The{" "}
                        <MuiLink component={RouterLink} to="/history" sx={linkSx}>
                            rate history
                        </MuiLink>{" "}
                        shows how often each bank has changed these rules, and
                        each account page links to the official source for
                        every change.
                    </Typography>
                </Box>

                <Box component="section" id="open-an-account">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        How to open a high-yield savings account in Singapore
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        Most banks let you apply in their app in about ten
                        minutes. You will typically need your NRIC or FIN, proof
                        of address, a mobile number and the minimum initial
                        deposit. Foreigners usually add a valid pass and may
                        need to visit a branch. Before you apply, check the
                        fall-below fee, the minimum average daily balance and
                        whether the welcome rate is a temporary promotion.
                    </Typography>
                    <Typography variant="body1" sx={bodySx}>
                        If you are switching, keep the old account open until
                        the salary credit and GIRO arrangements are active on
                        the new one. The{" "}
                        <MuiLink component={RouterLink} to="/faq" sx={linkSx}>
                            FAQ
                        </MuiLink>{" "}
                        covers switching, multiple accounts and the documents
                        banks ask for.
                    </Typography>
                </Box>

                <Box component="section" id="mistakes">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        Common mistakes when choosing a HYSA
                    </Typography>
                    <Box component="ul" sx={{ color: textColor, opacity: 0.82, lineHeight: 1.8, pl: 2.5 }}>
                        <li>
                            Comparing headline rates that assume conditions you
                            will not meet.
                        </li>
                        <li>
                            Ignoring the balance cap, then earning the base rate
                            on most of your money.
                        </li>
                        <li>
                            Opening several accounts and missing a condition on
                            each one.
                        </li>
                        <li>
                            Chasing a short-term welcome rate without checking
                            what the rate falls to afterwards.
                        </li>
                        <li>
                            Holding more than S$100,000 at one bank without
                            considering the SDIC limit.
                        </li>
                    </Box>
                </Box>

                <Box component="section" id="faqs">
                    <Typography component="h2" variant="h4" sx={h2Sx}>
                        High-yield savings account Singapore FAQs
                    </Typography>
                    {GUIDE_FAQ.map((entry) => (
                        <Box key={entry.question} sx={{ mb: 2.5 }}>
                            <Typography
                                component="h3"
                                variant="h6"
                                sx={{
                                    color: textColor,
                                    fontWeight: 600,
                                    mb: 0.5,
                                }}
                            >
                                {entry.question}
                            </Typography>
                            <Typography variant="body1" sx={bodySx}>
                                {entry.answer}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                <Paper
                    sx={{
                        p: { xs: 2, sm: 3 },
                        mt: 4,
                        textAlign: "center",
                        backgroundColor: surfaceColor,
                        border: `1px solid ${borderColor}`,
                    }}
                >
                    <Typography
                        component="h2"
                        variant="h5"
                        sx={{ color: textColor, fontWeight: 700, mb: 1 }}
                    >
                        See your own effective interest rate
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{ color: mutedColor, mb: 2 }}
                    >
                        Enter your balance, age, salary and spending to rank
                        every account by the interest you would actually earn.
                    </Typography>
                    <Button
                        component={RouterLink}
                        to="/"
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        sx={{
                            backgroundColor: primaryColor,
                            color: "#fff",
                            textTransform: "none",
                            fontWeight: 600,
                            "&:hover": {
                                backgroundColor: primaryColor,
                                opacity: 0.9,
                            },
                        }}
                    >
                        Open the calculator
                    </Button>
                </Paper>

                <Box sx={{ mt: 4, mb: 2 }}>
                    <Typography
                        component="h2"
                        variant="h6"
                        sx={{ color: textColor, fontWeight: 600, mb: 1 }}
                    >
                        How this comparison stays current
                    </Typography>
                    <Typography variant="body2" sx={{ ...bodySx, fontSize: "0.85rem" }}>
                        Rates are compiled from each bank&apos;s official
                        product page and public notices. Every account page
                        lists dated rate snapshots with a source link. The
                        comparison table is recalculated from the same data as
                        the calculator, not copied from a static spreadsheet.
                        This is a comparison tool, not financial advice — check
                        the current terms with the bank before you open or
                        switch an account.
                    </Typography>
                    <Typography variant="body2" sx={{ color: mutedColor, fontSize: "0.8rem" }}>
                        Sources:{" "}
                        <MuiLink
                            href="https://www.sdic.org.sg/di_scope_of_coverage/"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={linkSx}
                        >
                            SDIC deposit insurance
                        </MuiLink>
                        {" · "}
                        <MuiLink
                            href="https://www.mas.gov.sg/regulation/explainers/deposit-insurance"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={linkSx}
                        >
                            MAS deposit insurance explainer
                        </MuiLink>
                        {" · "}
                        <MuiLink
                            href="https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/what-is-taxable-what-is-not/interest"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={linkSx}
                        >
                            IRAS: interest and tax
                        </MuiLink>
                    </Typography>
                </Box>
            </Box>
        </PageShell>
    );
};

export default HysaGuidePage;
