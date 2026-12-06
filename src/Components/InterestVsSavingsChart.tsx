import { useMemo, useState } from "react";
import { LineChart } from "@mui/x-charts/LineChart";
import {
  ChartsTooltipContainer,
  useAxesTooltip,
} from "@mui/x-charts/ChartsTooltip";
import {
  Box,
  Button,
  Paper,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  borderColor,
  lineColors,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { todayISO } from "@/logic/dates";
import type {Profile }from "@/types/profile";
import type { InterestFn } from "@/types/interest";

export interface ChartLine {
  dataKey: string;
  label: string;
  interestFn: InterestFn;
  color?: string;
  /** ISO effective date of this rate snapshot. */
  effectiveDate: string;
}

/** Minimal type for MUI x-charts legend slot props (subset of ChartsLegendProps). */
interface LegendSlotProps {
  direction: "horizontal" | "vertical";
  position: { vertical: "top" | "bottom" | "middle"; horizontal: "start" | "end" | "center" };
  toggleVisibilityOnClick?: boolean;
}

/** Compact text buttons that show or hide every series at once. */
const SERIES_CONTROL_SX = {
  minWidth: 0,
  minHeight: 30,
  px: 1,
  py: 0.5,
  fontSize: "0.72rem",
  fontWeight: 500,
  lineHeight: 1.4,
  color: mutedColor,
  "&:hover": {
    color: textColor,
    backgroundColor: alpha(primaryColor, 0.12),
  },
};

interface Props {
  lines: ChartLine[];
  profile: Profile;
  /** Pixel height; ignored when `fill` is set. */
  height?: number;
  /** Fill the parent container instead of using a pixel height. */
  fill?: boolean;
  /** Enable click-to-toggle behaviour on legend items (default true). */
  enableLegendToggle?: boolean;
  /** Optional children (e.g. ChartsReferenceLine) */
  children?: React.ReactNode;
  /** Optional sx to apply to the wrapper Box (used for flex fill) */
  containerSx?: SxProps<Theme>;
}

/**
 * Reusable savings-vs-yearly-interest chart.
 *
 * - X-axis: Savings ($0 — $200k)
 * - Y-axis: Yearly Interest ($), starts at 0
 * - One line per entry in `lines`, all visible by default
 * - When `enableLegendToggle` is true, clicking a legend label toggles
 *   that line on/off using MUI X Charts' built-in `toggleVisibilityOnClick`,
 *   and compact Select all / Deselect all buttons toggle every line at once.
 */
export const InterestVsSavingsChart = ({
  lines,
  profile,
  height = 300,
  fill = false,
  enableLegendToggle = true,
  children,
  containerSx,
}: Props) => {
  const { isCompact } = useMobile();
  // MUI X needs `undefined` to let the chart fill its flex parent; the prop
  // default above would otherwise pin every chart to 300px.
  const chartHeight = fill ? undefined : height;

  // Recomputing 21 × every series on each chart render (tooltip, legend
  // toggle, resize) is pure work; only profile or line changes can alter it.
  const data = useMemo(() => {
    // Build data points from $0 to $200,000 in $10,000 steps
    const points: Record<string, number>[] = Array.from(
      { length: 21 },
      (_, i) => {
        const savings = i * 10_000;
        const tmpProfile = { ...profile, Savings: savings };
        const point: Record<string, number> = { savings };
        lines.forEach((line) => {
          point[line.dataKey] = line.interestFn(tmpProfile).toYearly();
        });
        return point;
      },
    );

    // Insert the user's actual savings as a data point
    const userPoint: Record<string, number> = { savings: profile.Savings };
    lines.forEach((line) => {
      userPoint[line.dataKey] = line.interestFn(profile).toYearly();
    });
    const insertIndex = points.findIndex((p) => p.savings > profile.Savings);
    if (insertIndex >= 0) {
      points.splice(insertIndex, 0, userPoint);
    } else {
      points.push(userPoint);
    }
    return points;
  }, [lines, profile]);

  const today = todayISO();
  const series = lines.map((line, idx) => {
    const isFuture = line.effectiveDate > today;
    return {
      id: isFuture ? `${line.dataKey}__future` : line.dataKey,
      dataKey: line.dataKey,
      label: line.label,
      // Future lines get diamond markers so they stay distinguishable even
      // when the current and future values are close together.
      showMark: isFuture,
      shape: isFuture ? ("diamond" as const) : undefined,
      color: line.color ?? lineColors[idx % lineColors.length],
      valueFormatter: (v: number | null) =>
        v !== null ? `$${v.toFixed(2)}` : "",
    };
  });

  // Round the y-axis up to the next thousand. MUI's default "nice" domain can
  // jump a whole extra $1k step (0 → $2k → $4k) on short charts, which squashes
  // the plotted lines into the bottom of the plot.
  const yMax = useMemo(() => {
    let maxValue = 0;
    for (const point of data) {
      for (const line of lines) {
        const value = point[line.dataKey];
        if (typeof value === "number" && value > maxValue) maxValue = value;
      }
    }
    return Math.max(1000, Math.ceil(maxValue / 1000) * 1000);
  }, [data, lines]);

  // Keep visibility controlled so the tooltip can follow legend toggles.
  // Every series starts visible; the Select all / Deselect all controls and
  // the legend let the reader thin out a dense chart without hiding anything
  // by default.
  const [hiddenSeriesIds, setHiddenSeriesIds] = useState<string[]>([]);

  const allSeriesIds = series.map((entry) => entry.id);
  const showAllSeries = () => setHiddenSeriesIds([]);
  const hideAllSeries = () => setHiddenSeriesIds(allSeriesIds);

  // A tall column beside the plot steals width from the chart, and with one
  // line per account it overflows the panel. Put the legend underneath
  // instead: phones scroll it in a single row, desktop wraps it across the
  // full width of the plot.
  const legendSlotProps: LegendSlotProps = {
    direction: "horizontal",
    position: { vertical: "bottom", horizontal: "center" },
    ...(enableLegendToggle ? { toggleVisibilityOnClick: true } : {}),
  };

  // The built-in axis tooltip lists every series, including the ones hidden
  // behind the legend. On a phone that becomes a full-screen wall of numbers,
  // so show only the series that are actually plotted.
  const visibleSeriesKey = series
    .filter((entry) => !hiddenSeriesIds.includes(entry.id))
    .map((entry) => entry.id)
    .join("|");
  const TooltipSlot = useMemo(() => {
    const visibleIds = new Set(
      visibleSeriesKey.split("|").filter(Boolean),
    );
    return function FilteredTooltipSlot() {
      return <FilteredAxisTooltip visibleSeriesIds={visibleIds} />;
    };
  }, [visibleSeriesKey]);

  return (
    <>
      {enableLegendToggle && series.length > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 0.5,
            flexShrink: 0,
            px: isCompact ? 1.5 : 0,
            pt: isCompact ? 0.5 : 0,
          }}
        >
          <Button
            data-walkthrough="graph-select-all"
            size="small"
            onClick={showAllSeries}
            disabled={hiddenSeriesIds.length === 0}
            sx={SERIES_CONTROL_SX}
          >
            Select all
          </Button>
          <Button
            data-walkthrough="graph-deselect-all"
            size="small"
            onClick={hideAllSeries}
            disabled={hiddenSeriesIds.length === allSeriesIds.length}
            sx={SERIES_CONTROL_SX}
          >
            Deselect all
          </Button>
        </Box>
      )}
      <Box sx={containerSx}>
        <LineChart
          dataset={data}
          margin={{ right: isCompact ? 30 : 24 }}
          axisHighlight={{ x: "line", y: "none" }}
          hiddenItems={hiddenSeriesIds.map((seriesId) => ({
            type: "line" as const,
            seriesId,
          }))}
          onHiddenItemsChange={(items) =>
            setHiddenSeriesIds(items.map((item) => item.seriesId))
          }
          slots={{ tooltip: TooltipSlot }}
          slotProps={{
            legend: legendSlotProps,
            tooltip: { trigger: "axis" },
          }}
          xAxis={[
            {
              dataKey: "savings",
              label: "Savings ($)",
              scaleType: "linear",
              valueFormatter: (v) => `$${v / 1000}k`,
              tickLabelStyle: { fill: mutedColor, fontSize: 12, fontWeight: 400 },
            },
          ]}
          series={series}
          yAxis={[
            {
              label: "Yearly Interest ($)",
              scaleType: "linear",
              min: 0,
              max: yMax,
              // Four labels read well on the shorter desktop plot; phones
              // keep MUI's denser default for the tall 460px chart.
              ...(isCompact ? {} : { tickNumber: 4 }),
              valueFormatter: (v) => `$${v / 1000}k`,
              tickLabelStyle: { fill: mutedColor, fontSize: 12, fontWeight: 400 },
            },
          ]}
          height={chartHeight}
          skipAnimation
          grid={{ vertical: true, horizontal: true }}
          sx={{
            ".MuiChartsAxis-line": { stroke: borderColor },
            ".MuiChartsAxis-tick": { fill: mutedColor },
            ".MuiChartsAxis-label": { fill: mutedColor, fontSize: 12, fontWeight: 400 },
            ".MuiChartsLegend-label": { fill: mutedColor },
            "& .MuiLineChart-line": { transition: "none" },
            "& .MuiLineChart-line[data-series-id$='__future']": {
              strokeDasharray: "10 6",
              strokeWidth: 3,
              strokeLinecap: "round",
            },
            "& .MuiChartsSurface-root": { background: "transparent" },
            ...(isCompact
              ? {
                  // One scrollable row of legend items, so the plot keeps the
                  // full width of the phone. The legend itself can still toggle
                  // series visibility.
                  ".MuiChartsLegend-root": {
                    flexWrap: "nowrap",
                    justifyContent: "flex-start",
                    boxSizing: "border-box",
                    width: "100%",
                    minWidth: 0,
                    maxWidth: "100%",
                    overflowX: "auto",
                    overflowY: "hidden",
                    mx: 0,
                    px: 1.5,
                    py: 0.5,
                    scrollbarWidth: "thin",
                    WebkitOverflowScrolling: "touch",
                    touchAction: "pan-x",
                  },
                  ".MuiChartsLegend-item": { flexShrink: 0 },
                  ".MuiChartsLegend-series": {
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                  },
                  ".MuiChartsAxis-tickLabel": { fontSize: 11 },
                }
              : {
                  // Desktop wraps the legend under the plot. Keep it compact so
                  // the wrapped rows leave as much height as possible for the
                  // chart itself.
                  ".MuiChartsLegend-root": {
                    flexWrap: "wrap",
                    justifyContent: "center",
                    boxSizing: "border-box",
                    width: "100%",
                    maxWidth: "100%",
                    mx: 0,
                    px: 1,
                    py: 0.5,
                    marginBlock: 0.5,
                    columnGap: 1.5,
                    rowGap: 0.5,
                    fontSize: "0.72rem",
                  },
                  ".MuiChartsLegend-item": { minWidth: 0 },
                  ".MuiChartsLegend-series": { whiteSpace: "nowrap" },
                }),
            // Keep a usable plot even on short desktop viewports; the panel
            // scrolls rather than squeezing the chart down to a sliver.
            ...(fill
              ? { height: "100%", width: "100%", minHeight: 320 }
              : {}),
          }}
        >
          {children}
        </LineChart>
      </Box>
    </>
  );
};

/**
 * Compact axis tooltip for the series that are currently visible.
 *
 * Reuses MUI X's popover positioning so pointer and touch interactions behave
 * exactly like the built-in tooltip, but keeps the list to what the user can
 * actually see on the chart.
 */
function FilteredAxisTooltip({
  visibleSeriesIds,
}: {
  visibleSeriesIds: Set<string>;
}) {
  const tooltipData = useAxesTooltip();
  if (!tooltipData) return null;

  return (
    <ChartsTooltipContainer trigger="axis">
      {tooltipData.map(({ axisId, axisFormattedValue, seriesItems }) => {
        const items = seriesItems.filter((item) =>
          visibleSeriesIds.has(item.seriesId),
        );
        if (items.length === 0) return null;

        return (
          <Paper
            key={axisId}
            elevation={0}
            data-testid="interest-chart-tooltip"
            sx={{
              p: 1,
              minWidth: 170,
              maxWidth: 260,
              backgroundColor: `${surfaceColor}f2`,
              border: `1px solid ${textColor}1f`,
              boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
            }}
          >
            <Typography
              sx={{
                color: mutedColor,
                fontSize: "0.68rem",
                fontWeight: 700,
                mb: 0.5,
              }}
            >
              {axisFormattedValue} savings
            </Typography>
            {items.map((item) => (
              <Box
                key={item.seriesId}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  py: 0.15,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.6,
                    minWidth: 0,
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "2px",
                      flexShrink: 0,
                      backgroundColor: item.color,
                    }}
                  />
                  <Typography
                    noWrap
                    sx={{ color: textColor, fontSize: "0.68rem" }}
                  >
                    {item.formattedLabel}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    color: textColor,
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.formattedValue}
                </Typography>
              </Box>
            ))}
          </Paper>
        );
      })}
    </ChartsTooltipContainer>
  );
}
