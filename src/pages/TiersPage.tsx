import {
  Box,
  Chip,
  Link as MuiLink,
  Paper,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router";
import { NonBankChip, TierChip } from "../Components/BankTierBadge";
import {
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import {
  NON_BANK_DESCRIPTION,
  TIER_DESCRIPTIONS,
  accountsByPrimaryTier,
  accountsWithAdditionalTier,
  nonBankAccounts,
  type TierAccount,
} from "../data/masTiers";
import { MAS_BANKING_TIERS } from "../types/mas";
import { useSeo } from "../seo/useSeo";
import {
  TIERS_DESCRIPTION,
  TIERS_TITLE,
  buildPageStructuredData,
} from "../seo/site";

const sectionId = (tier: string) =>
  `tier-${tier.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const accountChipSx = {
  color: textColor,
  borderColor: `${textColor}20`,
  fontSize: "0.7rem",
  "&:hover": {
    borderColor: primaryColor,
    backgroundColor: `${primaryColor}14`,
  },
};

const AccountChip = ({ account }: { account: TierAccount }) => (
  <Chip
    component={RouterLink}
    to={`/bank/${account.slug}`}
    clickable
    size="small"
    variant="outlined"
    label={account.name}
    sx={accountChipSx}
  />
);

const Accounts = ({ accounts }: { accounts: TierAccount[] }) => (
  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
    {accounts.map((account) => (
      <AccountChip key={account.slug} account={account} />
    ))}
  </Box>
);

const AccountLabel = () => (
  <Typography
    sx={{
      color: mutedColor,
      fontSize: "0.65rem",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      mt: 1.5,
      mb: 0.75,
    }}
  >
    Tracked accounts
  </Typography>
);

/**
 * Explains every MAS licence tier used by the card badges and groups the
 * tracked accounts under their primary tier. Reached by clicking a badge.
 */
export const TiersPage = () => {
  useSeo({
    title: TIERS_TITLE,
    description: TIERS_DESCRIPTION,
    path: "/tiers",
    structuredData: buildPageStructuredData({
      title: "Bank Licence Tiers",
      description: TIERS_DESCRIPTION,
      path: "/tiers",
    }),
  });

  return (
    <Box
      component="article"
      sx={{ maxWidth: 1100, mx: "auto", pt: { xs: 1, sm: 2 }, pb: 4 }}
    >
      <Typography
        component="p"
        sx={{
          color: primaryColor,
          fontSize: "0.7rem",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          mb: 0.5,
        }}
      >
        MAS Financial Institutions Directory
      </Typography>
      <Typography
        component="h1"
        variant="h4"
        sx={{
          color: textColor,
          fontWeight: 700,
          fontSize: { xs: "1.5rem", sm: "2rem" },
          mb: 1,
        }}
      >
        Bank Licence Tiers
      </Typography>
      <Typography
        sx={{
          color: textColor,
          opacity: 0.8,
          maxWidth: 820,
          lineHeight: 1.7,
          mb: 1,
        }}
      >
        Every account card shows the institution&apos;s primary licence tier
        from the MAS Financial Institutions Directory — or a red{" "}
        <strong>Not a bank</strong> badge when the provider is not a
        MAS-regulated bank. Select a badge to return to this guide.
      </Typography>
      <Typography
        sx={{
          color: mutedColor,
          fontSize: "0.8rem",
          maxWidth: 820,
          lineHeight: 1.6,
          mb: 2.5,
        }}
      >
        A tier describes the type of MAS licence or status — it is not a
        ranking of product quality or safety. A bank can hold more than one
        licence or status; the badge shows its primary banking licence, and
        additional statuses are noted below.
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
        }}
      >
        {MAS_BANKING_TIERS.map((tier) => {
          const primary = accountsByPrimaryTier[tier];
          const additional = accountsWithAdditionalTier[tier];

          return (
            <Paper
              key={tier}
              component="section"
              aria-labelledby={sectionId(tier)}
              sx={{
                p: 2,
                bgcolor: surfaceColor,
                border: `1px solid ${borderColor}`,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                  mb: 1,
                }}
              >
                <TierChip tier={tier} />
                <Typography
                  id={sectionId(tier)}
                  component="h2"
                  variant="h6"
                  sx={{ color: textColor, fontWeight: 700, fontSize: "1rem" }}
                >
                  {tier}
                </Typography>
              </Box>
              <Typography
                sx={{
                  color: textColor,
                  opacity: 0.8,
                  fontSize: "0.82rem",
                  lineHeight: 1.65,
                }}
              >
                {TIER_DESCRIPTIONS[tier]}
              </Typography>

              <AccountLabel />
              {primary.length > 0 ? (
                <Accounts accounts={primary} />
              ) : (
                <Typography sx={{ color: mutedColor, fontSize: "0.78rem" }}>
                  No tracked account uses this as its primary licence tier.
                </Typography>
              )}

              {additional.length > 0 && (
                <Typography
                  sx={{
                    color: mutedColor,
                    fontSize: "0.72rem",
                    mt: 1,
                    lineHeight: 1.6,
                  }}
                >
                  Also held by:{" "}
                  {additional.map((account, index) => (
                    <span key={account.slug}>
                      <MuiLink
                        component={RouterLink}
                        to={`/bank/${account.slug}`}
                        sx={{
                          color: primaryColor,
                          textDecoration: "none",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {account.name}
                      </MuiLink>
                      {index < additional.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </Typography>
              )}
            </Paper>
          );
        })}

        {nonBankAccounts.length > 0 && (
          <Paper
            component="section"
            aria-labelledby="tier-not-a-bank"
            sx={{
              p: 2,
              bgcolor: surfaceColor,
              border: `1px solid ${dangerColor}66`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
                mb: 1,
              }}
            >
              <NonBankChip />
              <Typography
                id="tier-not-a-bank"
                component="h2"
                variant="h6"
                sx={{ color: textColor, fontWeight: 700, fontSize: "1rem" }}
              >
                Not a bank
              </Typography>
            </Box>
            <Typography
              sx={{
                color: textColor,
                opacity: 0.8,
                fontSize: "0.82rem",
                lineHeight: 1.65,
              }}
            >
              {NON_BANK_DESCRIPTION}
            </Typography>

            <AccountLabel />
            <Accounts accounts={nonBankAccounts} />
          </Paper>
        )}
      </Box>

      <Typography
        sx={{
          color: mutedColor,
          fontSize: "0.7rem",
          mt: 2.5,
          lineHeight: 1.6,
        }}
      >
        Source:{" "}
        <MuiLink
          href="https://eservices.mas.gov.sg/fid"
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: primaryColor }}
        >
          MAS Financial Institutions Directory
        </MuiLink>{" "}
        (retrieved 3 Dec 2026). Descriptions are simplified; refer to MAS and
        the relevant legislation for the official definitions.
      </Typography>
    </Box>
  );
};

export default TiersPage;
