import { ChartsReferenceLine } from "@mui/x-charts";
import { Paper, Typography } from "@mui/material";
import { bankInfo } from "../logic/constants";
import { deriveRateNodes } from "../logic/history";
import { todayISO } from "../logic/dates";
import { lineColors, textColor } from "../consts/theme";
import type {Profile} from "../types/profile";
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
  "This graph shows interest rates for savings from S$0 to S$200,000, covering the typical savings account balance range.",
  "Interest rates on the respective bank websites are subject to change without notice.",
  "Please do your own research before making any decisions.",
  "Ask for referrals to get additional bonuses.",
];

interface InterestGraphProps {
  profile: Profile;
  height?: number | "fill";
}

/**
 * Savings-vs-yearly-interest chart in a Paper card.
 *
 * Renders a line chart for all accounts with historical data and appends
 * consolidated footnotes at the bottom.
 */
export const InterestGraph = ({
  profile,
  height = 500,
}: InterestGraphProps) => {
  const lines: ChartLine[] = Object.entries(bankInfo)
    .filter(([, value]) => value.history.length > 0)
    .flatMap(([slug, value], idx) => {
      const color = lineColors[idx % lineColors.length];
      return deriveRateNodes(slug, value.name, value.history).map((node) => ({
        dataKey: node.key,
        label: node.label,
        interestFn: node.interestFn,
        color,
        effectiveDate: node.effectiveDate,
      }));
    });

  const today = todayISO();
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
        p: 2,

        minHeight: height === "fill" ? "100%" : undefined,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <InterestVsSavingsChart
          lines={lines}
          profile={profile}
          height={height === "fill" ? undefined : height}
          containerSx={
            height === "fill"
              ? { flex: 1, minHeight: 0 }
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

      <Typography variant="caption" sx={ASTERISKS_SX}>
        {notes.map((note, i) => (
          <span key={i}>
            {"*".repeat(i + 1)} {note}
            {i < notes.length - 1 && <br />}
          </span>
        ))}
      </Typography>
    </Paper>
  );
};

