import type { ReactNode } from "react";
import { Box, Link as MuiLink, Typography } from "@mui/material";
import { PageContentLayout } from "@/Components/PageContentLayout";
import { PageMeta, PageShell } from "@/Components/PageShell";
import { borderColor, mutedColor, primaryColor, textColor } from "@/consts/theme";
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

const LegalSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <Box
    component="section"
    sx={{
      py: 2.5,
      borderTop: `1px solid ${borderColor}`,
      "&:first-of-type": { borderTop: 0, pt: 0 },
    }}
  >
    <Typography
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

/**
 * Canonical legal and data notice at `/legal`.
 *
 * Deliberately plain language: what the site is, where profile data lives,
 * what analytics records, and how to report a wrong rate. Linked from the
 * footer so it is reachable from every page.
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
    >
      <Box component="article" sx={{ maxWidth: 760 }}>
        <LegalSection title="What this site is">
          <LegalParagraph>
            The SG HYSA Calculator is an independent comparison calculator. It
            takes the figures you enter and estimates the interest a savings
            account would pay under that profile. It does not recommend an
            account, move money, or act on your behalf. Nothing on this site is
            financial advice.
          </LegalParagraph>
          <LegalParagraph>
            This site is not affiliated with, endorsed by, sponsored by, or
            operated by any bank, bank subsidiary, or the Monetary Authority of
            Singapore (MAS). Bank and product names are used only to identify
            the accounts being compared.
          </LegalParagraph>
        </LegalSection>

        <LegalSection title="Your profile data">
          <LegalParagraph>
            The figures you enter — savings, age, salary, spending and the other
            conditions — stay in your browser. They are saved to localStorage
            under the key <code>current_profile</code>, so the calculator can
            restore them on your next visit. The same values are mirrored into
            the page URL as query parameters, which is how shareable profile
            links work.
          </LegalParagraph>
          <LegalParagraph>
            There is no account, no sign-in, and no server-side storage of
            profiles. The calculator does not send your profile to a server we
            control. A shared link carries the profile in its URL, so anyone
            with that link can see those values. Clear the inputs or your
            browser storage to remove them from the device.
          </LegalParagraph>
        </LegalSection>

        <LegalSection title="Analytics">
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
            loads, so they do not appear in GA4 page views. A shared link still
            carries the profile until it is opened; the calculator reads those
            values and then cleans the URL.
          </LegalParagraph>
        </LegalSection>

        <LegalSection title="Links to bank sites">
          <LegalParagraph>
            This site links to bank websites and to the pages where rates and
            terms are published. Those sites are outside our control and have
            their own terms, privacy practices and security.
          </LegalParagraph>
          <LegalParagraph>
            A bank can change its rates, bonus conditions, fees or eligibility
            rules at any time. A rate or term shown here may already be out of
            date by the time you read it.
          </LegalParagraph>
        </LegalSection>

        <LegalSection title="Accuracy">
          <LegalParagraph>
            Rates are compiled from publicly available sources. Every rate
            snapshot lists the source it came from, so you can open the bank's
            page and check it yourself.
          </LegalParagraph>
          <LegalParagraph>
            We take care when entering rates, but we do not warrant that every
            figure is complete, current or error-free, or that a calculation
            matches your bank's own. Before you open, switch or change an
            account, verify the current rate and terms with the bank.
          </LegalParagraph>
        </LegalSection>

        <LegalSection title="Contact">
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
        </LegalSection>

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
          {legalLastUpdatedLabel()}. This page describes the calculator, not
          the terms of any bank account.
        </Typography>
      </Box>
    </PageShell>
  );
};

export default LegalPage;
