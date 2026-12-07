import { memo, useMemo } from "react";
import { ChartsReferenceLine } from "@mui/x-charts";
import { Paper, Typography } from "@mui/material";
import { bankRegistry } from "@/banks";
import { deriveRateNodes } from "@/logic/rateNodes";
import { todayISO } from "@/logic/dates";
import { lineColors, mutedColor, textColor } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type {Profile} from "@/types/profile";
import {
  InterestVsSavingsChart,
  type ChartLine,
} from "./InterestVsSavingsChart";

const ASTERISKS_SX = {
  color: textColor,
  display: "block",
  textAlign: "left",
  marginTop: "10px",
  opacity: 0.8,
};

const BUILT_IN_NOTES = [
  "Interest for savings from S$0 to S$200,000.",
  "Bank rates may change without notice. Do your own research.",
];

interface InterestGraphProps {
  profile: Profile;
  /** Pixel height, fill the parent, or fit the (dynamic) viewport height. */
  height?: number | "fill" | "screen";
}

/**
 * Savings-vs-yearly-interest chart in a Paper card.
 *
 * Renders a line chart for all accounts with historical data and appends
 * consolidated footnotes at the bottom.
 */
export const InterestGraph = ({ profile, height = 500 }: InterestGraphProps) => {
  // Rebuilding ~20 series x 21 points and repainting the SVG on every
  // keystroke is invisible work: the chart only needs to settle once the
  // reader pauses. The rate cards above stay live.
  const chartProfile = useDebouncedValue(profile, 350);
  return <InterestGraphView profile={chartProfile} height={height} />;
};

const InterestGraphView = memo(function InterestGraphView({
  profile,
  height = 500,
}: InterestGraphProps) {
  const { isCompact, isShortLandscape } = useMobile();
  const today = todayISO();
  // "screen" means the card should occupy exactly one viewport (dynamic
  // `dvh`, so mobile browser chrome is excluded). The chart then flexes to
  // whatever is left after the legend and notes, which keeps the whole graph
  // visible on a phone held sideways.
  const fill = height === "fill" || height === "screen";
  const screen = height === "screen";

  // The registry is a module-level singleton, so the line list only changes
  // when the calendar day (and therefore the current/future split) changes.
  const lines: ChartLine[] = useMemo(
    () =>
      bankRegistry.accounts
        .filter((account) => account.history.length > 0)
        .flatMap((account, idx) => {
          const color = lineColors[idx % lineColors.length];
          return deriveRateNodes(
            account.slug,
            account.name,
            account.history,
            today,
          ).map((node) => ({
            dataKey: node.key,
            label: node.label,
            interestFn: node.interestFn,
            color,
            effectiveDate: node.effectiveDate,
          }));
        }),
    [today],
  );

  const hasFuture = lines.some((line) => line.effectiveDate > today);
  const notes = hasFuture
    ? [
        ...BUILT_IN_NOTES,
        "Dashed lines with diamond markers show announced future rates that are not effective yet.",
      ]
    : BUILT_IN_NOTES;

  return (
    <Paper
      data-walkthrough="interest-graph"
      sx={{
        p: isCompact ? 0 : 2,
        borderRadius: isCompact ? 0 : undefined,
        borderLeft: isCompact ? 0 : undefined,
        borderRight: isCompact ? 0 : undefined,
        boxSizing: "border-box",
        ...(screen
          ? {
              // Leave room for an installed app's bottom tab bar (0px in a
              // normal browser tab, where the variable is not set).
              height: "calc(100dvh - var(--app-bottom-inset, 0px))",
              maxHeight: "calc(100dvh - var(--app-bottom-inset, 0px))",
              minHeight: 0,
            }
          : { minHeight: height === "fill" ? "100%" : undefined }),
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          width: "100%",
        }}
      >
        {isCompact && !isShortLandscape && (
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.72rem",
              px: 2,
              pt: 1.5,
              pb: 0.5,
            }}
          >
            Touch and drag across the chart to inspect any balance.
          </Typography>
        )}
        <div
          data-walkthrough="interest-graph-chart"
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
            width: "100%",
          }}
        >
          <InterestVsSavingsChart
            lines={lines}
            profile={profile}
            fill={fill}
            height={fill ? undefined : height}
            minPlotHeight={screen ? 120 : undefined}
            containerSx={
              fill
                ? {
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: "column",
                  }
                : undefined
            }
          >
            {profile.Savings > 0 && (
              <ChartsReferenceLine
                x={profile.Savings}
                label="Your savings"
                lineStyle={{
                  stroke: lineColors[0],
                  strokeWidth: 1,
                  strokeDasharray: "6 3",
                }}
              />
            )}
          </InterestVsSavingsChart>
        </div>
      </div>

      <Typography
        variant="caption"
        sx={{ ...ASTERISKS_SX, px: isCompact ? 2 : 0, pb: isCompact ? 1.5 : 0 }}
      >
        {notes.map((note, i) => (
          <span key={i}>
            {"*".repeat(i + 1)} {note}
            {i < notes.length - 1 && <br />}
          </span>
        ))}
      </Typography>
    </Paper>
  );
});

