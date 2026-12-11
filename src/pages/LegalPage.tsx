import type { ReactNode } from "react";
import { Box, Chip, Link as MuiLink, Typography } from "@mui/material";
import { PageContentLayout } from "@/Components/PageContentLayout";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { scrollToElement } from "@/Components/scrollToElement";
import {
    borderColor,
    mutedColor,
    primaryColor,
    textColor,
} from "@/consts/theme";
import { legalSeo } from "@/seo/routes";
import { LEGAL_LAST_UPDATED } from "@/seo/site";
import { useSeo } from "@/seo/useSeo";

const ISSUES_URL = "https://github.com/Jh123x/SG-HYSA-Calculator/issues";

const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

/** Format the review date as "Last updated: December 2026". */
export function legalLastUpdatedLabel(iso: string = LEGAL_LAST_UPDATED): string {
    const [year, month] = iso.split("-");
    const name = MONTH_NAMES[Number(month) - 1];
    return `Last updated: ${name ?? month} ${year}`;
}

const LEGAL_SECTIONS = [
    { id: "what-this-site-is", title: "What this site is" },
    { id: "your-profile-data", title: "Your profile data" },
    { id: "analytics", title: "Analytics" },
    { id: "links-to-bank-sites", title: "Links to bank sites" },
    { id: "accuracy", title: "Accuracy" },
    { id: "contact", title: "Contact" },
] as const;

type LegalSectionId = (typeof LEGAL_SECTIONS)[number]["id"];

const LegalSection = ({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) => (
    <Box
        component="section"
        id={id}
        aria-labelledby={`${id}-heading`}
        sx={{
            py: 2.5,
            borderTop: `1px solid ${borderColor}`,
            scrollMarginTop: "88px",
            "&:first-of-type": { borderTop: 0, pt: 0 },
        }}
    >
        <Typography
            id={`${id}-heading`}
            component="h2"
            variant="h5"
            sx={{
                color: textColor,
                fontWeight: 700,
                fontSize: { xs: "1.1rem", sm: "1.25rem" },
                mb: 1,
            }}
        >
            {title}
        </Typography>
        <PageContentLayout gap={1.25}>{children}</PageContentLayout>
    </Box>
);

const LegalParagraph = ({ children }: { children: ReactNode }) => (
    <Typography
        sx={{
            color: textColor,
            opacity: 0.8,
            fontSize: "0.88rem",
            lineHeight: 1.7,
        }}
    >
        {children}
    </Typography>
);

const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) scrollToElement(element);
};

const LEGAL_CONTENT: Record<LegalSectionId, ReactNode> = {
    "what-this-site-is": (
        <>
            <LegalParagraph>
                The SG HYSA Calculator is an independent comparison calculator.
                It takes the figures you enter and estimates the interest a
                savings account would pay under that profile. It does not
                recommend an account, move money, or act on your behalf. Nothing
                on this site is financial advice.
            </LegalParagraph>
            <LegalParagraph>
                This site is not affiliated with, endorsed by, sponsored by, or
                operated by any bank, bank subsidiary, or the Monetary Authority
                of Singapore (MAS). Bank and product names are used only to
                identify the accounts being compared.
            </LegalParagraph>
        </>
    ),
    "your-profile-data": (
        <>
            <LegalParagraph>
                The figures you enter — savings, age, salary, spending and the
                other conditions — stay in your browser. They are saved to
                localStorage under the key <code>current_profile</code>, so the
                calculator can restore them on your next visit. The same values
                are mirrored into the page URL as query parameters, which is how
                shareable profile links work.
            </LegalParagraph>
            <LegalParagraph>
                There is no account, no sign-in, and no server-side storage of
                profiles. The calculator does not send your profile to a server
                we control. A shared link carries the profile in its URL, so
                anyone with that link can see those values. Clear the inputs or
                your browser storage to remove them from the device.
            </LegalParagraph>
        </>
    ),
    analytics: (
        <>
            <LegalParagraph>
                The site loads Google Tag Manager container{" "}
                <Box component="code" sx={{ color: textColor }}>
                    GTM-NWMPBXKM
                </Box>
                , which runs Google Analytics 4. GA4 records page views for the
                pages you open, including route changes handled inside this
                single-page app. We use that to see which pages are used, not to
                identify individuals.
            </LegalParagraph>
            <LegalParagraph>
                Profile values are not sent to analytics as event parameters, and
                they are removed from the address bar before Google Tag Manager
                loads, so they do not appear in GA4 page views. A shared link
                still carries the profile until it is opened; the calculator
                reads those values and then cleans the URL.
            </LegalParagraph>
        </>
    ),
    "links-to-bank-sites": (
        <>
            <LegalParagraph>
                This site links to bank websites and to the pages where rates and
                terms are published. Those sites are outside our control and have
                their own terms, privacy practices and security.
            </LegalParagraph>
            <LegalParagraph>
                A bank can change its rates, bonus conditions, fees or
                eligibility rules at any time. A rate or term shown here may
                already be out of date by the time you read it.
            </LegalParagraph>
        </>
    ),
    accuracy: (
        <>
            <LegalParagraph>
                Rates are compiled from publicly available sources. Every rate
                snapshot lists the source it came from, so you can open the
                bank's page and check it yourself.
            </LegalParagraph>
            <LegalParagraph>
                We take care when entering rates, but we do not warrant that
                every figure is complete, current or error-free, or that a
                calculation matches your bank's own. Before you open, switch or
                change an account, verify the current rate and terms with the
                bank.
            </LegalParagraph>
        </>
    ),
    contact: (
        <LegalParagraph>
            Found an error, a stale rate or a broken link? Report it on the{" "}
            <MuiLink
                href={ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: primaryColor }}
            >
                GitHub issues page
            </MuiLink>
            . The same place works for questions about how the calculator works.
        </LegalParagraph>
    ),
};

/**
 * Canonical legal and data notice at `/legal`.
 *
 * Deliberately plain language: what the site is, where profile data lives,
 * what analytics records, and how to report a wrong rate. Linked from the
 * footer so it is reachable from every page.
 *
 * Uses the same two-column document layout as the article pages: the notice
 * fills the reading column and an on-page rail uses the otherwise empty space.
 */
export const LegalPage = () => {
    useSeo(legalSeo());

    return (
        <PageShell
            eyebrow="Legal & data"
            title="Legal and data notice"
            description="What this site is, where your profile data lives, what analytics records, and how to report a problem."
            meta={<PageMeta>{legalLastUpdatedLabel()}</PageMeta>}
            breadcrumbs={[
                { label: "Calculator", to: "/" },
                { label: "Legal" },
            ]}
            wideContent
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        md: "minmax(0, 1fr) 250px",
                    },
                    gap: { xs: 2, md: 4 },
                    alignItems: "start",
                }}
            >
                <Box data-walkthrough="legal-content" sx={{ minWidth: 0 }}>
                    <Box
                        component="nav"
                        aria-label="On this page"
                        sx={{
                            display: { xs: "flex", md: "none" },
                            gap: 0.75,
                            overflowX: "auto",
                            pb: 1,
                            mb: 2,
                            mx: -0.5,
                            px: 0.5,
                            scrollbarWidth: "none",
                            "&::-webkit-scrollbar": { display: "none" },
                        }}
                    >
                        {LEGAL_SECTIONS.map((section) => (
                            <Chip
                                key={section.id}
                                label={section.title}
                                size="small"
                                variant="outlined"
                                onClick={() => scrollToSection(section.id)}
                                sx={{
                                    flexShrink: 0,
                                    height: 26,
                                    color: textColor,
                                    borderColor: `${textColor}25`,
                                    fontSize: "0.72rem",
                                    "&:hover": {
                                        borderColor: primaryColor,
                                        backgroundColor: `${primaryColor}12`,
                                    },
                                }}
                            />
                        ))}
                    </Box>

                    <Box component="article" sx={{ minWidth: 0 }}>
                        {LEGAL_SECTIONS.map((section) => (
                            <LegalSection
                                key={section.id}
                                id={section.id}
                                title={section.title}
                            >
                                {LEGAL_CONTENT[section.id]}
                            </LegalSection>
                        ))}

                        <Typography
                            sx={{
                                color: mutedColor,
                                fontSize: "0.72rem",
                                lineHeight: 1.6,
                                mt: 1,
                                pt: 2.5,
                                borderTop: `1px solid ${borderColor}`,
                            }}
                        >
                            {legalLastUpdatedLabel()}. This page describes the
                            calculator, not the terms of any bank account.
                        </Typography>
                    </Box>
                </Box>

                <Box
                    component="nav"
                    aria-label="On this page"
                    sx={{
                        display: { xs: "none", md: "block" },
                        position: "sticky",
                        top: 24,
                        alignSelf: "start",
                        borderLeft: `1px solid ${borderColor}`,
                        pl: 2,
                    }}
                >
                    <Typography
                        sx={{
                            color: mutedColor,
                            fontSize: "0.66rem",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            mb: 1,
                        }}
                    >
                        On this page
                    </Typography>
                    {LEGAL_SECTIONS.map((section) => (
                        <Typography
                            key={section.id}
                            component="button"
                            onClick={() => scrollToSection(section.id)}
                            sx={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                border: 0,
                                background: "none",
                                cursor: "pointer",
                                color: textColor,
                                opacity: 0.66,
                                fontSize: "0.78rem",
                                lineHeight: 1.45,
                                py: 0.5,
                                px: 0,
                                "&:hover": {
                                    color: primaryColor,
                                    opacity: 1,
                                },
                            }}
                        >
                            {section.title}
                        </Typography>
                    ))}
                </Box>
            </Box>
        </PageShell>
    );
};

export default LegalPage;
