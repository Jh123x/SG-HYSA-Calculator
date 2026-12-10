import { useMemo } from "react";
import {
  Typography,
  Paper,
  Box,
} from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";
import { ChartsReferenceLine } from "@mui/x-charts";
import { textColor, bgColor, mutedColor, borderColor, primaryColor } from "@/consts/theme";
import { bankRegistry } from "@/banks";
import type {Profile} from "@/types/profile";
import { parseISODate, todayISO } from "@/logic/dates";
import {
  collectBankPoints,
  collectAllDates,
  buildComparisonDataset,
} from "./comparison/buildDataset";
import { buildComparisonSeries } from "./comparison/buildSeries";
import { useMobile } from "@/hooks/useMobile";

interface ComparisonChartProps {
  selectedBanks: readonly string[];
  profile: Profile;
  /** Controlled chart mode from parent */
  chartMode: "yearly" | "eir";
}

/**
 * Time-series step chart comparing yearly interest ($) or EIR (%) across
 * selected banks over time. chartMode is controlled by the parent component.
 *
 * Validation runs first — when it fails an error Paper is returned immediately.
 * The chart content (with its expensive data computation) is only mounted when
 * validation passes.
 */
export const ComparisonChart = ({
  selectedBanks,
  profile,
  chartMode,
}: ComparisonChartProps) => {
  // ── Validation ──────────────────────────────────────────────────────
  const validation = useMemo(() => {
    if (selectedBanks.length === 0) return { valid: false, error: "noBanks" } as const;

    const unknown = selectedBanks.filter((b) => !bankRegistry.getAccount(b));
    if (unknown.length > 0) {
      const names = unknown.map((s) => bankRegistry.getAccount(s)?.name ?? s);
      return { valid: false, error: "unknownBanks", banks: names } as const;
    }

    const noHistory = selectedBanks.filter((b) => {
      const account = bankRegistry.getAccount(b);
      return account !== undefined && account.history.length === 0;
    });
    if (noHistory.length === selectedBanks.length) {
      return { valid: false, error: "noHistory" } as const;
    }

    return { valid: true } as const;
  }, [selectedBanks]);

  // ── Error state — return early before mounting chart content ────────
  if (!validation.valid) {
    const msg =
      validation.error === "noBanks"
        ? "Select banks above to compare their rate history."
        : validation.error === "unknownBanks"
          ? `Unable to load data for: ${validation.banks?.join(", ")}.`
          : "Selected banks have no rate history data yet.";
    return (
      <Paper
        sx={{
          p: 4,

          textAlign: "center",
          mb: 3,
        }}
      >
        <Typography variant="body1" color={textColor} sx={{ opacity: 0.7 }}>
          {msg}
        </Typography>
      </Paper>
    );
  }

  return (
    <ComparisonChartContent selectedBanks={selectedBanks} profile={profile} chartMode={chartMode} />
  );
};

// ── Chart content (only mounted when validation passes) ───────────────

/** Compact month/year label for the time axis; exact dates live in the tables. */
const AXIS_DATE_FORMATTER = new Intl.DateTimeFormat("en-SG", {
  month: "short",
  year: "numeric",
});

const formatAxisDate = (value: Date | number | string) => {
  const date = value instanceof Date ? value : new Date(value);
  return AXIS_DATE_FORMATTER.format(date);
};

/** Shared x-axis config reused by both chart modes. */
const X_AXIS = [
  {
    dataKey: "date" as const,
    label: "Date",
    scaleType: "time" as const,
    // Reserve room for the "Date" label plus horizontal tick labels.
    height: 64,
    tickLabelStyle: {
      fontSize: 11,
      fill: mutedColor,
    },
    valueFormatter: formatAxisDate,
  },
];

/** Shared axis label colour. */
const AXIS_SX = {
  ".MuiChartsAxis-line": { stroke: borderColor },
  ".MuiChartsAxis-tick": { fill: mutedColor },
  ".MuiChartsAxis-label": { fill: mutedColor, fontSize: 12, fontWeight: 400 },
  ".MuiChartsLegend-label": { fill: mutedColor },
  "& .MuiChartsSurface-root": { background: "transparent" },
};

const ComparisonChartContent = ({
  selectedBanks,
  profile,
  chartMode,
}: ComparisonChartProps) => {
  const { isMobile, isCompact } = useMobile();

  const today = todayISO();

  const { dataset, yearlySeries, eirSeries, hasFuture, xMax } = useMemo(() => {
    const bankPoints = collectBankPoints(selectedBanks, profile);
    const allDates = collectAllDates(bankPoints);

    if (allDates.length === 0)
      return {
        dataset: [],
        yearlySeries: [],
        eirSeries: [],
        hasFuture: false,
        xMax: new Date(),
      };

    const hasFuture = selectedBanks.some((slug) =>
      (bankRegistry.getAccount(slug)?.history ?? []).some(
        (snapshot) => snapshot.effectiveDate > today,
      ),
    );

    // Keep the time axis ordered when future rates exist.
    if (!allDates.includes(today)) {
      allDates.push(today);
      allDates.sort();
    }

    // Always leave one day of padding after the latest point so the final
    // label and future step are not clipped at the right edge.
    const latestDate = parseISODate(allDates[allDates.length - 1]);
    const xMax = new Date(latestDate);
    xMax.setDate(xMax.getDate() + 1);

    const datasetArr = buildComparisonDataset(
      selectedBanks,
      bankPoints,
      allDates,
    );

    const yearlySeriesArr = buildComparisonSeries(
      selectedBanks,
      "yearlyInterest",
    );
    const eirSeriesArr = buildComparisonSeries(selectedBanks, "eir");

    return {
      dataset: datasetArr,
      yearlySeries: yearlySeriesArr,
      eirSeries: eirSeriesArr,
      hasFuture,
      xMax,
    };
  }, [selectedBanks, profile, today]);

  if (dataset.length === 0) {
    return (
      <Paper
        sx={{
          p: 4,
          backgroundColor: bgColor,
          textAlign: "center",
          mb: 3,
        }}
      >
        <Typography variant="body1" color={textColor} sx={{ opacity: 0.7 }}>
          No rate data available for the selected banks.
        </Typography>
      </Paper>
    );
  }

  const isYearly = chartMode === "yearly";
  const activeSeries = isYearly ? yearlySeries : eirSeries;
  const yLabel = isYearly ? "Yearly Interest ($)" : "EIR (%)";
  const yFormatter = isYearly
    ? (v: number) => `$${v / 1000}k`
    : (v: number) => `${v.toFixed(1)}%`;

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Paper
        sx={{
          p: 2,

          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box sx={{ flex: 1, minHeight: 0 }}>
          <div style={{ height: "100%" }}>
            <LineChart
              dataset={dataset}
              xAxis={[{ ...X_AXIS[0], max: xMax }]}
              series={activeSeries}
              yAxis={[
                {
                  label: isCompact ? undefined : yLabel,
                  scaleType: "linear",
                  min: 0,
                  valueFormatter: yFormatter,
                  tickLabelStyle: { fill: mutedColor, fontSize: 12, fontWeight: 400 },
                },
              ]}
              height={isMobile ? 260 : undefined}
              skipAnimation
              grid={{ vertical: true, horizontal: true }}
              slotProps={{
                legend: {
                  direction: "horizontal",
                  position: { vertical: "bottom", horizontal: "center" },
                },
              }}
              sx={{
                ...AXIS_SX,
                "& .MuiLineChart-line": { transition: "none" },
                ...(isMobile ? {} : { height: "100%", width: "100%" }),
              }}
            >
              {hasFuture && (
                <ChartsReferenceLine
                  x={parseISODate(today)}
                  label="Today"
                  lineStyle={{
                    stroke: primaryColor,
                    strokeWidth: 1,
                    strokeDasharray: "6 3",
                  }}
                />
              )}
            </LineChart>
          </div>
        </Box>
        <Typography
          variant="caption"
          sx={{
            color: textColor,
            display: "block",
            textAlign: "left",
            mt: 1,
            opacity: 0.6,
          }}
        >
          * The &ldquo;updated at&rdquo; date reflects when this calculator was
          updated, which may differ from the date the bank published the change.
        </Typography>
      </Paper>
    </Box>
  );
};
