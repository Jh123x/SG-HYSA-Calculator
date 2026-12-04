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
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import { Link as RouterLink } from "react-router";
import { NonBankChip, TierChip } from "@/Components/BankTierBadge";
import { masTierColor } from "@/banks/core/mas_tier_color";
import {
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import {
  LICENCE_TIERS,
  NOT_A_BANK_POINTS,
  NOT_A_BANK_SOURCE_LABEL,
  NOT_A_BANK_SOURCE_URL,
  NOT_A_BANK_SUMMARY,
  TIER_DESCRIPTIONS,
  TIER_ROWS,
  banksByPrimaryTier,
  banksWithAdditionalTier,
  nonBankAccounts,
  type TierBank,
} from "@/data/masTiers";
import { bankRegistry } from "@/banks";
import { useSeo } from "@/seo/useSeo";
import {
  TIERS_DESCRIPTION,
  TIERS_TITLE,
  buildPageStructuredData,
} from "@/seo/site";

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

interface BankItemProps {
  href?: string;
  to?: string;
  icon: string;
  label: string;
  title: string;
}

/** Bank icon with its name underneath, linked to the bank's MAS registration. */
const BankItem = ({ href, to, icon, label, title }: BankItemProps) => {
  const content = (
    <>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 1.5,
          bgcolor: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 0.5,
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        {icon ? (
          <Box
            component="img"
            src={icon}
            alt={`${label} logo`}
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            sx={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <AccountBalanceOutlinedIcon
            sx={{ color: primaryColor, fontSize: 24 }}
          />
        )}
      </Box>
      <Typography
        component="span"
        sx={{
          color: "inherit",
          fontSize: "0.68rem",
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: "center",
          mt: 0.5,
        }}
      >
        {label}
      </Typography>
    </>
  );

  const itemSx = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: 88,
    textDecoration: "none",
    color: textColor,
    "&:hover": { color: primaryColor },
  } as const;

  return href ? (
    <MuiLink
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={title}
      underline="none"
      sx={itemSx}
    >
      {content}
    </MuiLink>
  ) : (
    <MuiLink
      component={RouterLink}
      to={to ?? "#"}
      title={title}
      underline="none"
      sx={itemSx}
    >
      {content}
    </MuiLink>
  );
};

const BankLinks = ({ banks }: { banks: TierBank[] }) => {
  if (banks.length === 0) {
    return (
      <Typography sx={{ color: mutedColor, fontSize: "0.78rem" }}>
        No tracked bank in this tier.
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1.5,
        alignItems: "flex-start",
      }}
    >
      {banks.map((bank) => (
        <BankItem
          key={bank.institution}
          to={bank.path}
          icon={bank.icon}
          label={bank.label}
          title={`${bank.institution} — ${bank.accounts
            .map((account) => account.name)
            .join(", ")}`}
        />
      ))}
    </Box>
  );
};

const NonBankLinks = () => (
  <Box
    sx={{
      display: "flex",
      flexWrap: "wrap",
      gap: 1.5,
      alignItems: "flex-start",
    }}
  >
    {nonBankAccounts.map((account) => (
      <BankItem
        key={account.slug}
        to={bankRegistry.getAccountPath(account.slug) ?? "/"}
        icon={account.icon}
        label={account.name}
        title={account.name}
      />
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
        licence tier, so it appears in its own table below. “Not a bank” is
        shown as its own tier for products from providers that are not
        MAS-regulated banks.
      </Typography>

      <Paper
        data-walkthrough="tiers-table"
        sx={{
          border: `1px solid ${borderColor}`,
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <TableContainer>
          <Table size="small" aria-label="Bank tiers and Not a bank">
            <TableHead>
              <TableRow>
                <TableCell sx={{ ...headCellSx, width: { xs: "38%", sm: 220 } }}>
                  Tier
                </TableCell>
                <TableCell sx={headCellSx}>
                  Tracked banks / providers
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {TIER_ROWS.map((tier) => {
                const isNotABank = tier === "Not a bank";
                return (
                  <TableRow key={tier}>
                    <TableCell
                      sx={{
                        ...tierCellSx,
                        backgroundColor: isNotABank
                          ? dangerColor
                          : masTierColor(tier),
                        color: isNotABank ? "#fff" : "#0a0a0c",
                      }}
                    >
                      {tier}
                    </TableCell>
                    <TableCell sx={bankCellSx}>
                      {isNotABank ? (
                        <NonBankLinks />
                      ) : (
                        <BankLinks banks={banksByPrimaryTier[tier]} />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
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

        <Paper
          component="section"
          sx={{
            mt: 1.5,
            p: 2,
            bgcolor: surfaceColor,
            border: `1px solid ${dangerColor}66`,
          }}
        >
          <Box
            data-walkthrough="tiers-not-a-bank"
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
              component="h3"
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
              mb: 1.5,
            }}
          >
            {NOT_A_BANK_SUMMARY}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 1.5,
            }}
          >
            {NOT_A_BANK_POINTS.map((point) => (
              <Box key={point.title}>
                <Typography
                  sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    mb: 0.25,
                  }}
                >
                  {point.title}
                </Typography>
                <Typography
                  sx={{
                    color: textColor,
                    opacity: 0.8,
                    fontSize: "0.78rem",
                    lineHeight: 1.6,
                  }}
                >
                  {point.body}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.72rem",
              mt: 1.5,
              lineHeight: 1.6,
            }}
          >
            Source:{" "}
            <MuiLink
              href={NOT_A_BANK_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: primaryColor }}
            >
              {NOT_A_BANK_SOURCE_LABEL}
            </MuiLink>{" "}
            (14 Mar 2025). General information only, not financial advice.
          </Typography>
        </Paper>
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
                      backgroundColor: masTierColor("SGS Primary Dealer"),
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
