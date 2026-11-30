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
} from "../consts/theme";
import {
  formatChange,
  formatDelta,
  formatMoney,
  formatYearly,
  sourceLabel,
  sourceNames,
} from "./OptimizeGraph";
import type { Profile } from "../types/profile";
import type { OptimizeGraph } from "../types/optimize";

export interface OptimizeCandidatesTableProps {
  graph: OptimizeGraph;
  onDrillDown: (profile: Profile) => void;
  onUseProfile: (profile: Profile) => void;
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
 * This is the primary representation: one scannable row per candidate with the
 * resulting best bank, rate, conditions, delta, cost and source. The mobile
 * page renders the same candidate data as cards, so the logic is shared.
 */
export const OptimizeCandidatesTable = ({
  graph,
  onDrillDown,
  onUseProfile,
}: OptimizeCandidatesTableProps) => {
  return (
    <TableContainer
      component={Paper}
      elevation={0}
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
            <TableCell sx={headerCellSx}>Best bank</TableCell>
            <TableCell align="right" sx={headerCellSx}>
              EIR
            </TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Yearly
            </TableCell>
            <TableCell sx={headerCellSx}>Conditions</TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Δ EIR
            </TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Δ Yearly
            </TableCell>
            <TableCell sx={headerCellSx}>Cost / net</TableCell>
            <TableCell sx={headerCellSx}>Source</TableCell>
            <TableCell align="right" sx={headerCellSx}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {graph.candidates.map((candidate, index) => {
            const negative = candidate.cost.net < 0;
            const costIsDuplicate = candidate.changedFields.some(
              (change) => formatChange(change) === candidate.cost.label,
            );

            return (
              <TableRow
                key={candidate.id}
                hover
                data-testid="optimize-candidate-row"
                onClick={() => onDrillDown(candidate.profile)}
                sx={{ cursor: "pointer" }}
              >
                <TableCell sx={bodyCellSx}>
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
                  <Typography sx={{ color: mutedColor, fontSize: "0.62rem" }}>
                    #{index + 1} · best at this profile
                  </Typography>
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
                </TableCell>

                <TableCell sx={bodyCellSx}>
                  {candidate.changedFields.map((change, changeIndex) => (
                    <Typography
                      key={`${String(change.field)}-${changeIndex}`}
                      sx={{
                        color: textColor,
                        fontSize: "0.72rem",
                        lineHeight: 1.3,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatChange(change)}
                    </Typography>
                  ))}
                </TableCell>

                <TableCell align="right" sx={bodyCellSx}>
                  <Typography
                    sx={{
                      color: accentGreen,
                      fontSize: "0.75rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatDelta(candidate.deltaEir, "%")}
                  </Typography>
                </TableCell>

                <TableCell align="right" sx={bodyCellSx}>
                  <Typography
                    sx={{
                      color: accentGreen,
                      fontSize: "0.75rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatYearly(candidate.deltaYearly)}
                  </Typography>
                </TableCell>

                <TableCell sx={{ ...bodyCellSx, maxWidth: 240 }}>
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
                </TableCell>

                <TableCell sx={{ ...bodyCellSx, maxWidth: 180 }}>
                  <Typography
                    title={sourceNames(candidate.sources).join(", ")}
                    sx={{
                      color: mutedColor,
                      fontSize: "0.68rem",
                      lineHeight: 1.3,
                    }}
                  >
                    {sourceLabel(candidate.sources)}
                  </Typography>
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
                      size="small"
                      variant="outlined"
                      onClick={(event) => {
                        event.stopPropagation();
                        onUseProfile(candidate.profile);
                      }}
                      sx={{
                        color: primaryColor,
                        borderColor: `${primaryColor}66`,
                        fontSize: "0.62rem",
                        py: 0.15,
                        whiteSpace: "nowrap",
                        "&:hover": { borderColor: primaryColor },
                      }}
                    >
                      Use this profile
                    </Button>
                    <Button
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDrillDown(candidate.profile);
                      }}
                      sx={{
                        color: mutedColor,
                        fontSize: "0.62rem",
                        py: 0,
                      }}
                    >
                      Explore
                    </Button>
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
