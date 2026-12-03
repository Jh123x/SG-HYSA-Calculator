import {
  Box,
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
import { Link as RouterLink } from "react-router";
import { NonBankChip, TierChip } from "../Components/BankTierBadge";
import { MAS_TIER_COLORS } from "../consts/masTiers";
import {
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import {
  LICENCE_TIERS,
  NON_BANK_DESCRIPTION,
  TIER_DESCRIPTIONS,
  banksByPrimaryTier,
  banksWithAdditionalTier,
  nonBankAccounts,
  type TierBank,
} from "../data/masTiers";
import { useSeo } from "../seo/useSeo";
import {
  TIERS_DESCRIPTION,
  TIERS_TITLE,
  buildPageStructuredData,
} from "../seo/site";

const headCellSx = {
  color: mutedColor,
  fontSize: "0.65rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: `1px solid ${borderColor}`,
  py: 1,
} as const;

const tierCellSx = {
  width: { xs: "38%", sm: 220 },
  verticalAlign: "top",
  color: "#0a0a0c",
  fontWeight: 700,
  fontSize: { xs: "0.7rem", sm: "0.8rem" },
  lineHeight: 1.35,
  borderBottom: `1px solid ${borderColor}`,
  py: 1.25,
} as const;

const bankCellSx = {
  verticalAlign: "top",
  borderBottom: `1px solid ${borderColor}`,
  py: 1.25,
} as const;

const bankLinkSx = {
  color: textColor,
  fontSize: "0.85rem",
  fontWeight: 600,
  textDecoration: "none",
  "&:hover": { color: primaryColor, textDecoration: "underline" },
} as const;

/** Bank-level links for a tier row; each points at its MAS FID registration. */
const BankLinks = ({ banks }: { banks: TierBank[] }) => {
  if (banks.length === 0) {
    return (
      <Typography sx={{ color: mutedColor, fontSize: "0.78rem" }}>
        No tracked bank in this tier.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
      {banks.map((bank) => (
        <MuiLink
          key={bank.institution}
          href={bank.masUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`${bank.institution} — ${bank.accounts
            .map((account) => account.name)
            .join(", ")}`}
          sx={bankLinkSx}
        >
          {bank.label}
        </MuiLink>
      ))}
    </Box>
  );
};

const NonBankLinks = () => (
  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
    {nonBankAccounts.map((account) => (
      <MuiLink
        key={account.slug}
        component={RouterLink}
        to={`/bank/${account.slug}`}
        sx={bankLinkSx}
      >
        {account.name}
      </MuiLink>
    ))}
  </Box>
);

/**
 * Explains every MAS licence tier used by the card badges and groups the
 * tracked banks by their primary tier. SGS Primary Dealer is not a banking
 * licence tier, so it gets its own table and explanation.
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
        The table below groups every tracked bank by its primary MAS licence
        tier. An explanation of each tier follows the table.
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
        licence or status; the badge on an account card shows its primary
        banking licence. SGS Primary Dealer is a separate designation, not a
        licence tier, so it appears in its own table below. Products that are
        not offered by a MAS-regulated bank are shown separately at the end.
      </Typography>

      <Paper
        sx={{
          border: `1px solid ${borderColor}`,
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <TableContainer>
          <Table size="small" aria-label="MAS bank licence tiers">
            <TableHead>
              <TableRow>
                <TableCell sx={{ ...headCellSx, width: { xs: "38%", sm: 220 } }}>
                  Tier
                </TableCell>
                <TableCell sx={headCellSx}>Tracked banks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {LICENCE_TIERS.map((tier) => (
                <TableRow key={tier}>
                  <TableCell
                    sx={{
                      ...tierCellSx,
                      backgroundColor: MAS_TIER_COLORS[tier],
                    }}
                  >
                    {tier}
                  </TableCell>
                  <TableCell sx={bankCellSx}>
                    <BankLinks banks={banksByPrimaryTier[tier]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box
        component="section"
        aria-labelledby="tier-explanations"
        sx={{ mt: 3 }}
      >
        <Typography
          id="tier-explanations"
          component="h2"
          variant="h5"
          sx={{
            color: textColor,
            fontWeight: 700,
            fontSize: { xs: "1.1rem", sm: "1.25rem" },
            mb: 1,
          }}
        >
          What the tiers mean
        </Typography>
        <Typography
          sx={{
            color: mutedColor,
            fontSize: "0.8rem",
            mb: 2,
            maxWidth: 820,
          }}
        >
          These are simplified guides, not legal definitions. Refer to MAS and
          the relevant legislation for the official definitions.
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          {LICENCE_TIERS.map((tier) => (
            <Paper
              key={tier}
              component="section"
              sx={{
                p: 1.75,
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
                  mb: 0.75,
                }}
              >
                <TierChip tier={tier} />
                <Typography
                  component="h3"
                  sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: "0.95rem",
                  }}
                >
                  {tier}
                </Typography>
              </Box>
              <Typography
                sx={{
                  color: textColor,
                  opacity: 0.8,
                  fontSize: "0.8rem",
                  lineHeight: 1.65,
                }}
              >
                {TIER_DESCRIPTIONS[tier]}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Box>

      <Box
        component="section"
        aria-labelledby="sgs-primary-dealer"
        sx={{ mt: 3 }}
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
          <TierChip tier="SGS Primary Dealer" />
          <Typography
            id="sgs-primary-dealer"
            component="h2"
            variant="h5"
            sx={{
              color: textColor,
              fontWeight: 700,
              fontSize: { xs: "1.1rem", sm: "1.25rem" },
            }}
          >
            SGS Primary Dealer
          </Typography>
        </Box>
        <Typography
          sx={{
            color: mutedColor,
            fontSize: "0.8rem",
            mb: 1.5,
            maxWidth: 820,
          }}
        >
          SGS Primary Dealer is a separate MAS designation, not a banking
          licence tier. These banks also appear under their primary licence
          tier in the table above.
        </Typography>
        <Paper
          sx={{
            border: `1px solid ${borderColor}`,
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <TableContainer>
            <Table size="small" aria-label="SGS Primary Dealer banks">
              <TableBody>
                <TableRow>
                  <TableCell
                    sx={{
                      ...tierCellSx,
                      backgroundColor: MAS_TIER_COLORS["SGS Primary Dealer"],
                    }}
                  >
                    SGS Primary Dealer
                  </TableCell>
                  <TableCell sx={bankCellSx}>
                    <BankLinks
                      banks={banksWithAdditionalTier["SGS Primary Dealer"]}
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
        <Typography
          sx={{
            color: textColor,
            opacity: 0.8,
            fontSize: "0.8rem",
            lineHeight: 1.65,
            mt: 1.5,
            maxWidth: 820,
          }}
        >
          {TIER_DESCRIPTIONS["SGS Primary Dealer"]}
        </Typography>
      </Box>

      <Box component="section" aria-labelledby="not-a-bank" sx={{ mt: 3 }}>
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
            id="not-a-bank"
            component="h2"
            variant="h5"
            sx={{
              color: textColor,
              fontWeight: 700,
              fontSize: { xs: "1.1rem", sm: "1.25rem" },
            }}
          >
            Not a bank
          </Typography>
        </Box>
        <Typography
          sx={{
            color: mutedColor,
            fontSize: "0.8rem",
            mb: 1.5,
            maxWidth: 820,
          }}
        >
          Some tracked products are not offered by a MAS-regulated bank. They
          are listed separately instead of being placed in a licence tier.
        </Typography>
        <Paper
          sx={{
            border: `1px solid ${dangerColor}66`,
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <TableContainer>
            <Table size="small" aria-label="Non-bank providers">
              <TableBody>
                <TableRow>
                  <TableCell
                    sx={{
                      ...tierCellSx,
                      backgroundColor: dangerColor,
                      color: "#fff",
                    }}
                  >
                    Not a bank
                  </TableCell>
                  <TableCell sx={bankCellSx}>
                    <NonBankLinks />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
        <Typography
          sx={{
            color: textColor,
            opacity: 0.8,
            fontSize: "0.8rem",
            lineHeight: 1.65,
            mt: 1.5,
            maxWidth: 820,
          }}
        >
          {NON_BANK_DESCRIPTION}
        </Typography>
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
        (retrieved 3 Dec 2026). Bank names link to their MAS directory
        registration; hover a name to see its full legal name and tracked
        accounts.
      </Typography>
    </Box>
  );
};

export default TiersPage;
