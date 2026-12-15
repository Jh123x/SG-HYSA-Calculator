import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  accentGreen,
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import {
  changeTrend,
  formatChange,
  formatDelta,
  formatYearly,
  sourceLabel,
  sourceNames,
} from "@/logic/optimizeFormat";
import { formatMoney } from "@/logic/format";
import type { Profile } from "@/types/profile";
import type { OptimizeGraph } from "@/types/optimize";
import { BankWebsiteLink } from "./BankWebsiteLink";
import { BankTierBadge } from "./BankTierBadge";
import { BankLogo } from "./BankLogo";
import { EligibleTransactionChoice } from "./EligibleTransactionChoice";
import { bankRegistry } from "@/banks";

interface OptimizeCandidatesTableProps {
  graph: OptimizeGraph;
  onDrillDown: (profile: Profile) => void;
  onChoiceChange: (candidateId: string, field: keyof Profile) => void;
  baseline?: { eir: number; yearly: number } | null;
}

const headerCellSx = {
  color: mutedColor,
  fontSize: "0.65rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  whiteSpace: "nowrap",
  borderBottom: `1px solid ${borderColor}`,
  py: 1,
} as const;

const bodyCellSx = {
  borderBottom: `1px solid ${borderColor}`,
  py: 1,
  verticalAlign: "top",
} as const;

/**
 * Desktop table view of the candidate layer.
 *
 * Only candidates where the action's source account is also the best bank at
 * the resulting profile survive the optimizer filter, so the bank column is
 * unambiguous. When several accounts converge on the same profile, the extra
 * accounts are shown as "Also via ...".
 */
export const OptimizeCandidatesTable = ({
  graph,
  onDrillDown,
  onChoiceChange,
  baseline,
}: OptimizeCandidatesTableProps) => {
  const currentEirDelta = baseline
    ? graph.current.eir - baseline.eir
    : null;
  const currentYearlyDelta = baseline
    ? graph.current.yearly - baseline.yearly
    : null;
  const currentEirColor =
    currentEirDelta !== null && currentEirDelta < 0
      ? dangerColor
      : accentGreen;
  const currentYearlyColor =
    currentYearlyDelta !== null
      ? currentYearlyDelta < 0
        ? dangerColor
        : accentGreen
      : textColor;
  const isInitial = baseline == null;

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      data-walkthrough="optimize-table"
      data-testid="optimize-table"
      sx={{
        bgcolor: surfaceColor,
        border: `1px solid ${borderColor}`,
        borderRadius: 2,
        overflowX: "auto",
      }}
    >
      <Table size="small" aria-label="Optimization candidates">
        <TableHead>
          <TableRow>
            <TableCell sx={headerCellSx}>Bank</TableCell>
            <TableCell align="right" sx={headerCellSx}>
              EIR
            </TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Yearly
            </TableCell>
            <TableCell sx={headerCellSx}>Conditions</TableCell>
            <TableCell sx={headerCellSx}>Cost / net</TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow
            data-walkthrough="optimize-current"
            data-testid="optimize-current-row"
            sx={{ bgcolor: `${primaryColor}14` }}
          >
            <TableCell sx={bodyCellSx}>
              <Typography
                sx={{
                  color: mutedColor,
                  fontSize: "0.6rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Your current best
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  flexWrap: "wrap",
                }}
              >
                <BankLogo bankSlug={graph.current.bankSlug} size={20} />
                <Typography
                  sx={{
                    color: textColor,
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    lineHeight: 1.25,
                  }}
                >
                  {graph.current.bankName}
                </Typography>
                <BankTierBadge
                  mas={bankRegistry.getInstitutionForAccount(graph.current.bankSlug)?.mas}
                />
              </Box>
              <Typography sx={{ color: mutedColor, fontSize: "0.62rem" }}>
                Current profile
              </Typography>
              {baseline && (
                <Typography sx={{ color: mutedColor, fontSize: "0.58rem" }}>
                  Deltas vs start
                </Typography>
              )}
            </TableCell>
            <TableCell align="right" sx={bodyCellSx}>
              <Typography
                sx={{
                  color: isInitial ? mutedColor : accentGreen,
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {graph.current.eir.toFixed(2)}%
              </Typography>
              {currentEirDelta !== null && (
                <Typography
                  sx={{
                    color: currentEirColor,
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatDelta(currentEirDelta, "%")}
                </Typography>
              )}
            </TableCell>
            <TableCell align="right" sx={bodyCellSx}>
              <Typography
                sx={{
                  color: isInitial ? mutedColor : textColor,
                  fontSize: "0.75rem",
                  whiteSpace: "nowrap",
                }}
              >
                ${formatMoney(graph.current.yearly)}/yr
              </Typography>
              {currentYearlyDelta !== null && (
                <Typography
                  sx={{
                    color: currentYearlyColor,
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatYearly(currentYearlyDelta)}
                </Typography>
              )}
            </TableCell>
            <TableCell sx={bodyCellSx}>
              <Typography sx={{ color: mutedColor, fontSize: "0.72rem" }}>
                —
              </Typography>
            </TableCell>
            <TableCell sx={bodyCellSx}>
              <Typography sx={{ color: mutedColor, fontSize: "0.72rem" }}>
                —
              </Typography>
            </TableCell>
            <TableCell align="right" sx={bodyCellSx}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 0.25,
                }}
              >
                <Typography sx={{ color: mutedColor, fontSize: "0.68rem" }}>
                  You are here
                </Typography>
                <BankWebsiteLink bankSlug={graph.current.bankSlug} compact />
              </Box>
            </TableCell>
          </TableRow>

          {graph.candidates.map((candidate, candidateIndex) => {
            const negative = candidate.cost.net < 0;
            const costIsDuplicate = candidate.changedFields.some(
              (change) => formatChange(change) === candidate.cost.label,
            );
            const otherSources = candidate.sources.filter(
              (slug) => slug !== candidate.bankSlug,
            );

            return (
              <TableRow
                key={candidate.id}
                data-walkthrough={candidateIndex === 0 ? "optimize-candidate-best" : undefined}
                data-testid="optimize-candidate-row"
              >
                <TableCell sx={bodyCellSx}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      flexWrap: "wrap",
                    }}
                  >
                    <BankLogo bankSlug={candidate.bankSlug} size={20} />
                    <Typography
                      sx={{
                        color: textColor,
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        lineHeight: 1.25,
                      }}
                    >
                      {candidate.bankName}
                    </Typography>
                    <BankTierBadge
                      mas={bankRegistry.getInstitutionForAccount(candidate.bankSlug)?.mas}
                    />
                  </Box>
                  {otherSources.length > 0 && (
                    <Typography
                      title={sourceNames(otherSources).join(" / ")}
                      sx={{
                        color: mutedColor,
                        fontSize: "0.6rem",
                        lineHeight: 1.3,
                      }}
                    >
                      Also via {sourceLabel(otherSources)}
                    </Typography>
                  )}
                </TableCell>

                <TableCell align="right" sx={bodyCellSx}>
                  <Typography
                    sx={{
                      color: accentGreen,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {candidate.eir.toFixed(2)}%
                  </Typography>
                  <Typography
                    sx={{
                      color:
                        candidate.deltaEir >= 0
                          ? accentGreen
                          : dangerColor,
                      fontSize: "0.65rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatDelta(candidate.deltaEir, "%")}
                  </Typography>
                </TableCell>

                <TableCell align="right" sx={bodyCellSx}>
                  <Typography
                    sx={{
                      color: textColor,
                      fontSize: "0.75rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ${formatMoney(candidate.yearly)}/yr
                  </Typography>
                  <Typography
                    sx={{
                      color:
                        candidate.deltaYearly >= 0
                          ? accentGreen
                          : dangerColor,
                      fontSize: "0.65rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatYearly(candidate.deltaYearly)}
                  </Typography>
                </TableCell>

                <TableCell sx={bodyCellSx}>
                  {candidate.choice && (
                    <EligibleTransactionChoice
                      choice={candidate.choice}
                      selectedField={
                        candidate.changedFields[0]?.field ??
                        candidate.choice.options[0]!.field
                      }
                      onChange={(field) =>
                        onChoiceChange(candidate.id, field)
                      }
                      compact
                    />
                  )}
                  {candidate.changedFields.map((change, changeIndex) => {
                    const trend = changeTrend(change);
                    return (
                      <Typography
                        key={`${String(change.field)}-${changeIndex}`}
                        data-trend={trend === "flat" ? undefined : trend}
                        sx={{
                          color:
                            trend === "up"
                              ? accentGreen
                              : trend === "down"
                                ? dangerColor
                                : textColor,
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatChange(change)}
                      </Typography>
                    );
                  })}
                </TableCell>

                <TableCell sx={{ ...bodyCellSx, maxWidth: 260 }}>
                  {!costIsDuplicate && (
                    <Typography
                      sx={{
                        color: negative ? dangerColor : mutedColor,
                        fontSize: "0.7rem",
                        lineHeight: 1.3,
                      }}
                    >
                      {candidate.cost.label}
                    </Typography>
                  )}
                  <Typography
                    sx={{
                      color: negative ? dangerColor : accentGreen,
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      lineHeight: 1.3,
                    }}
                  >
                    Net {formatYearly(candidate.cost.net)}
                    {negative ? " — costs more than it earns" : ""}
                  </Typography>
                  {candidate.cost.caveat && (
                    <Typography
                      sx={{
                        color: mutedColor,
                        fontSize: "0.62rem",
                        lineHeight: 1.3,
                        fontStyle: "italic",
                      }}
                    >
                      {candidate.cost.caveat}
                    </Typography>
                  )}
                </TableCell>

                <TableCell align="right" sx={bodyCellSx}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 0.5,
                    }}
                  >
                    <Button
                      data-walkthrough={candidateIndex === 0 ? "optimize-explore-best" : undefined}
                      size="small"
                      variant="contained"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDrillDown(candidate.profile);
                      }}
                      sx={{
                        bgcolor: primaryColor,
                        color: "#fff",
                        fontSize: "0.62rem",
                        fontWeight: 600,
                        py: 0.2,
                        whiteSpace: "nowrap",
                        "&:hover": { bgcolor: primaryColor, opacity: 0.9 },
                      }}
                    >
                      Explore
                    </Button>
                    <BankWebsiteLink bankSlug={candidate.bankSlug} compact />
                  </Box>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
