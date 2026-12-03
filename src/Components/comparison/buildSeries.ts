import { bankRegistry } from "../../banks";
import { lineColors } from "../../consts/theme";

type YAxisMetric = "yearlyInterest" | "eir";

interface ChartSeriesItem {
  dataKey: string;
  label: string;
  showMark: boolean;
  color: string;
  curve: "stepAfter";
  valueFormatter: (v: number | null) => string;
}

/**
 * Build the MUI LineChart series array for the comparison chart.
 *
 * One line per bank. Colors cycle through the lineColors palette.
 * Labels use bank display names.
 */
export function buildComparisonSeries(
  selectedBanks: readonly string[],
  metric: YAxisMetric,
): ChartSeriesItem[] {
  return selectedBanks.map((slug, idx) => {
    const dataKey = `${slug}_${metric}`;

    return {
      dataKey,
      label: bankRegistry.getAccount(slug)?.name ?? slug,
      showMark: false,
      color: lineColors[idx % lineColors.length],
      curve: "stepAfter" as const,
      valueFormatter:
        metric === "yearlyInterest"
          ? (v: number | null) => (v !== null ? `$${v.toFixed(2)}` : "")
          : (v: number | null) => (v !== null ? `${v.toFixed(2)}%` : ""),
    };
  });
}
