import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import {
  Box,
  Chip,
  Link as MuiLink,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { BankLogo } from "./BankLogo";
import { BankTierBadge } from "./BankTierBadge";
import {
  borderColor,
  FACTOR_CHIP_SX,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import type { CompareAccount } from "@/logic/compare";
import { formatCompareDate } from "@/logic/compare";

const MONEY_FORMAT = new Intl.NumberFormat("en-SG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatMoney = (value: number): string => `S$${MONEY_FORMAT.format(value)}`;

const labelCellSx = {
  color: mutedColor,
  fontSize: "0.68rem",
  fontWeight: 600,
  letterSpacing: "0.02em",
  borderBottom: `1px solid ${borderColor}`,
  py: 1,
  pr: 1,
  verticalAlign: "top",
  width: "38%",
} as const;

const valueCellSx = {
  color: textColor,
  fontSize: "0.8rem",
  borderBottom: `1px solid ${borderColor}`,
  py: 1,
  verticalAlign: "top",
} as const;

interface InfoRowProps {
  label: string;
  children: ReactNode;
  highlight?: boolean;
}

const InfoRow = ({ label, children, highlight = false }: InfoRowProps) => (
  <TableRow hover>
    <TableCell component="th" scope="row" sx={labelCellSx}>
      {label}
    </TableCell>
    <TableCell
      sx={{
        ...valueCellSx,
        ...(highlight
          ? { color: primaryColor, fontWeight: 700 }
          : undefined),
      }}
    >
      {children}
    </TableCell>
  </TableRow>
);

interface CompareAccountTableProps {
  account: CompareAccount;
  other: CompareAccount;
  isRecommended: boolean;
}

/**
 * One side of the side-by-side bank-information comparison.
 *
 * Both tables render the same rows in the same order so the two columns line
 * up on desktop and stay readable when stacked on a phone.
 */
export const CompareAccountTable = ({
  account,
  other,
  isRecommended,
}: CompareAccountTableProps) => {
  const hasHigherRate = account.eir > other.eir + 1e-9;
  const hasHigherYearly = account.yearly > other.yearly + 1e-9;
  const hasFewerConditions = account.conditionCount < other.conditionCount;

  return (
    <Paper
      component="section"
      aria-label={`${account.name} bank information`}
      sx={{
        backgroundColor: surfaceColor,
        borderColor: isRecommended ? `${primaryColor}66` : borderColor,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Box
        sx={{
          p: 1.75,
          pb: 1.25,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
          <BankLogo bankSlug={account.slug} size={34} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              component="h3"
              sx={{
                color: textColor,
                fontWeight: 700,
                fontSize: "1rem",
                lineHeight: 1.2,
              }}
            >
              {account.name}
            </Typography>
            <Typography
              sx={{ color: mutedColor, fontSize: "0.72rem", mt: 0.2 }}
            >
              {account.institutionName}
            </Typography>
          </Box>
          {isRecommended && (
            <Chip
              label="Recommended"
              size="small"
              sx={{
                height: 22,
                color: "#fff",
                backgroundColor: primaryColor,
                fontSize: "0.62rem",
                fontWeight: 700,
                flexShrink: 0,
                "& .MuiChip-label": { px: 0.9 },
              }}
            />
          )}
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 0.75,
            mt: 1,
          }}
        >
          <Chip
            label={`${account.score.total.toFixed(1)} / 100`}
            size="small"
            variant="outlined"
            sx={{
              height: 20,
              color: isRecommended ? primaryColor : mutedColor,
              borderColor: isRecommended ? `${primaryColor}66` : borderColor,
              fontSize: "0.62rem",
              fontWeight: 700,
              "& .MuiChip-label": { px: 0.8 },
            }}
          />
        </Box>
      </Box>

      <Table
        size="small"
        aria-label={`${account.name} account information`}
        sx={{ flex: 1 }}
      >
        <TableBody>
          <InfoRow label="Bank">{account.institutionName}</InfoRow>
          <InfoRow label="MAS licence">
            <BankTierBadge mas={account.mas} />
          </InfoRow>
          <InfoRow label="Effective rate" highlight={hasHigherRate}>
            {account.eir.toFixed(2)}% EIR
          </InfoRow>
          <InfoRow label="Yearly interest" highlight={hasHigherYearly}>
            {formatMoney(account.yearly)}
          </InfoRow>
          <InfoRow label="Monthly interest">
            {formatMoney(account.monthly)}
          </InfoRow>
          <InfoRow
            label="Conditions"
            highlight={hasFewerConditions && account.conditionCount === 0}
          >
            {account.conditions.length === 0 ? (
              <Typography component="span" sx={{ color: mutedColor, fontSize: "0.8rem" }}>
                None
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {account.conditions.map((condition) => (
                  <Chip
                    key={condition}
                    label={condition}
                    size="small"
                    variant="outlined"
                    sx={FACTOR_CHIP_SX}
                  />
                ))}
              </Box>
            )}
          </InfoRow>
          <InfoRow label="Age-dependent">
            {account.ageDependent ? "Yes" : "No"}
          </InfoRow>
          <InfoRow label="Rate effective">
            {formatCompareDate(account.lastUpdated)}
          </InfoRow>
          <InfoRow label="Rate changes tracked">
            {account.changesTracked} snapshot
            {account.changesTracked === 1 ? "" : "s"}
          </InfoRow>
          <InfoRow label="Official rates">
            <MuiLink
              href={account.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: primaryColor,
                fontSize: "0.78rem",
                fontWeight: 600,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 0.4,
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Bank rate page
              <OpenInNewIcon sx={{ fontSize: 13 }} />
            </MuiLink>
          </InfoRow>
        </TableBody>
      </Table>

      <Box sx={{ p: 1.25, pt: 1 }}>
        <MuiLink
          component={RouterLink}
          to={account.accountPath}
          sx={{
            color: mutedColor,
            fontSize: "0.72rem",
            fontWeight: 600,
            textDecoration: "none",
            "&:hover": { color: primaryColor },
          }}
        >
          View {account.name} details →
        </MuiLink>
      </Box>
    </Paper>
  );
};
