import { useParams, useNavigate, useLocation, Link as RouterLink } from "react-router";
import { memo, useDeferredValue, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LanguageIcon from "@mui/icons-material/Language";
import { LineChart } from "@mui/x-charts/LineChart";
import { ChartsReferenceLine } from "@mui/x-charts";
import { textColor, bgColor, primaryColor, lineColors,  TOGGLE_SX, FACTOR_CHIP_SX } from "@/consts/theme";
import { ThreePanelLayout } from "@/Components/ThreePanelLayout";
import { bankRegistry } from "@/banks";
import { deriveCurrentFromHistory } from "@/banks/core/current_rate";
import type { Account } from "@/banks/core/account";
import type { FinancialInstitution } from "@/banks/core/financial_institution";
import { formatRemarks } from "@/logic/bankFormatter";
import { track } from "@/logic/analytics";
import { resolveHistoryForChart } from "@/logic/history";
import { formatDate, parseISODate, todayISO } from "@/logic/dates";
import { dateFormatter } from "@/consts/formatter";
import type { Profile } from "@/types/profile";
import { useMobile } from "@/hooks/useMobile";
import {
  findClosestAccount,
  findClosestInstitution,
} from "@/logic/fuzzyMatch";
import { WatchWalkthroughButton } from "@/Components/WatchWalkthroughButton";
import { BankTierBadge } from "@/Components/BankTierBadge";
import { BankLogo } from "@/Components/BankLogo";
import { BankRouteFallback } from "@/Components/BankRouteFallback";
import { useSeo } from "@/seo/useSeo";
import { accountSeo } from "@/seo/routes";

interface BankDetailPageProps {
  profile: Profile;
}

type ChartMode = "yearly" | "eir";

/**
 * Account detail route at `/bank/:bankId/:accountSegment`.
 *
 * Resolves the institution and account, then renders the rate history. The
 * legacy one-segment account URLs are handled by `BankRoutePage`.
 */
export const BankDetailPage = ({ profile }: BankDetailPageProps) => {
  // Rate history recomputation is the expensive part of this page; let the
  // input render immediately and recompute in the background.
  const deferredProfile = useDeferredValue(profile);
  const { bankId = "", accountSegment = "" } = useParams<{
    bankId: string;
    accountSegment: string;
  }>();

  const institution = bankRegistry.getInstitutionByRouteSegment(bankId);
  const account = institution
    ? bankRegistry.getAccountByPath(institution.routeSegment, accountSegment)
    : undefined;

  if (institution && account) {
    return (
      <AccountDetail
        account={account}
        institution={institution}
        profile={deferredProfile}
      />
    );
  }

  const bankMatch = findClosestInstitution(bankId);
  const accountMatch = bankMatch
    ? findClosestAccount(bankMatch.institution, accountSegment)
    : null;
  const suggestion = accountMatch
    ? {
        label: accountMatch.account.name,
        path:
          bankRegistry.getAccountPath(accountMatch.account.slug) ??
          bankRegistry.getInstitutionPath(accountMatch.institution),
      }
    : bankMatch
      ? {
          label: bankMatch.institution.name,
          path: bankRegistry.getInstitutionPath(bankMatch.institution),
        }
      : null;

  const message = institution
    ? `We couldn't find "${accountSegment}" at ${institution.name}.`
    : bankId
      ? `We couldn't find the bank "${bankId}".`
      : "We couldn't find that page.";

  return (
    <BankRouteFallback
      title="Account not found"
      message={message}
      suggestion={suggestion}
    />
  );
};

interface AccountDetailProps {
  account: Account;
  institution: FinancialInstitution;
  profile: Profile;
}

const AccountDetail = memo(function AccountDetail({
  account,
  institution,
  profile,
}: AccountDetailProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile } = useMobile();
  const [chartMode, setChartMode] = useState<ChartMode>("eir");

  const canonicalPath =
    bankRegistry.getAccountPath(account.slug) ??
    `/bank/${institution.routeSegment}/${account.routeSegment}`;
  const seo = useMemo(
    () => accountSeo(account, canonicalPath),
    [account, canonicalPath],
  );
  useSeo(seo);

  const handleBack = () => {
    if (location.key === "default") navigate("/", { replace: true });
    else navigate(-1);
  };

  const info = account;
  const mas = institution.mas;
  const needsAge = profile.Age <= 0 && info.isAgeDependent;
  const resolved = resolveHistoryForChart(info.history, profile);

  // Build chart datasets
  const chartData = resolved
    .filter((r) => r.date.getTime() !== 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((r) => ({
      date: r.date,
      yearlyInterest: r.yearlyInterest,
      eir: r.eir,
    }));

  const todayIso = todayISO();
  const today = parseISODate(todayIso);
  const hasFuture = info.history.some(
    (snapshot) => snapshot.effectiveDate > todayIso,
  );

  // Add today's point (unless a snapshot is already effective today).
  const { interestFn: latestFn } = deriveCurrentFromHistory(info.history);
  const todayVal = latestFn(profile);
  if (!chartData.some((point) => point.date.getTime() === today.getTime())) {
    chartData.push({
      date: today,
      yearlyInterest: todayVal.toYearly(),
      eir: todayVal.toYearlyPercent(),
    });
  }
  // Keep the time axis ordered when future rates exist.
  chartData.sort((a, b) => a.date.getTime() - b.date.getTime());

  const isYearly = chartMode === "yearly";
  const yLabel = isYearly ? "Yearly Interest ($)" : "EIR (%)";
  const yFormatter = isYearly
    ? (v: number) => `$${v.toFixed(0)}`
    : (v: number) => `${v.toFixed(2)}%`;
  const seriesValueFormatter = (v: number | null) =>
    v !== null ? (isYearly ? `$${v.toFixed(2)}` : `${v.toFixed(2)}%`) : "";

  // Use evenly spaced rate-change categories instead of a continuous time
  // axis: a one-day gap between today and a future rate would otherwise
  // collapse into a single pixel on a multi-year chart.
  const formatCategory = (date: Date) => {
    const iso = formatDate(date);
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}`;
  };
  const categories = chartData.map((point) => formatCategory(point.date));
  const latestDate = chartData[chartData.length - 1].date;
  const paddingDate = new Date(latestDate);
  paddingDate.setDate(paddingDate.getDate() + 1);
  categories.push(formatCategory(paddingDate));

  const categoryValues = chartData.map((point) =>
    isYearly ? point.yearlyInterest : point.eir,
  );
  categoryValues.push(categoryValues[categoryValues.length - 1] ?? null);
  const futureStartIndex = hasFuture
    ? chartData.findIndex((point) => point.date > today)
    : -1;

  const categorySeries = [
    {
      id: "rate",
      data: categoryValues,
      label: info.name,
      color: lineColors[0],
      showMark: (params: { index: number }) =>
        params.index >= futureStartIndex &&
        params.index < categoryValues.length - 1,
      shape: "diamond" as const,
      labelMarkType: "line" as const,
      curve: "stepAfter" as const,
      valueFormatter: seriesValueFormatter,
    },
  ];

  const timeSeries = [
    {
      dataKey: isYearly ? "yearlyInterest" : "eir",
      label: info.name,
      color: lineColors[0],
      showMark: false,
      curve: "stepAfter" as const,
      valueFormatter: seriesValueFormatter,
    },
  ];

  const pointXAxis = [
    {
      scaleType: "point" as const,
      data: categories,
      label: "Date",
      height: 60,
      tickLabelStyle: {
        angle: 0,
        textAnchor: "middle" as const,
        fontSize: 10,
      },
    },
  ];

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const todayStr = `${months[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;

  const renderChart = () => {
    if (needsAge) {
      return (
        <Paper
          component="section"
          aria-label="Age required to view rates"
          sx={{
            p: 3,
            backgroundColor: bgColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 180,
            height: isMobile ? undefined : "100%",
          }}
        >
          <Typography sx={{ color: textColor, opacity: 0.7, textAlign: "center", maxWidth: 360 }}>
            Set your age above to view {info.name}&apos;s age-dependent rates.
          </Typography>
        </Paper>
      );
    }
    if (chartData.length === 0) return null;
    const latestDate = chartData[chartData.length - 1].date;
    const xMax = new Date(latestDate);
    xMax.setDate(xMax.getDate() + 1);
    const timeXAxis = [
      {
        dataKey: "date",
        label: "Date",
        scaleType: "time" as const,
        max: xMax,
        tickLabelStyle: {
          angle: 45,
          textAnchor: "start" as const,
          fontSize: 11,
        },
        valueFormatter: dateFormatter,
      },
    ];
    const chartProps = hasFuture
      ? {
          xAxis: pointXAxis,
          series: categorySeries,
          margin: { right: 80 },
          skipAnimation: true,
        }
      : {
          dataset: chartData,
          xAxis: timeXAxis,
          series: timeSeries,
        };
    return (
      <Paper
        component="section"
        data-walkthrough="bank-detail-chart"
        aria-label="Interest rate trend chart"
        sx={{
          p: 2,

          backgroundColor: bgColor,
          height: isMobile ? "55vh" : "40vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1, flexWrap: "wrap", gap: 1 }}>
          <ToggleButtonGroup value={chartMode} exclusive onChange={(_e, v) => v && setChartMode(v)} size="small">
            <ToggleButton value="yearly" sx={TOGGLE_SX}>Yearly $</ToggleButton>
            <ToggleButton value="eir" sx={TOGGLE_SX}>EIR (%)</ToggleButton>
          </ToggleButtonGroup>
          <Chip label={`Today: ${todayStr}`} size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}30` }} />
        </Box>
        <Box sx={{ flex: 1, minHeight: 0 }}>
          <LineChart
            {...chartProps}
            yAxis={[{ label: yLabel, scaleType: "linear", min: 0, valueFormatter: yFormatter }]}
            height={isMobile ? 180 : undefined}
            skipAnimation
            grid={{ vertical: true, horizontal: true }}
            sx={{
              ".MuiChartsAxis-label": { fill: textColor },
              ".MuiChartsAxis-tick": { fill: textColor },
              ".MuiChartsLegend-label": { fill: textColor },
              "& .MuiLineChart-line": { transition: "none" },
              "& .MuiChartsSurface-root": { background: "transparent" },
              ...(isMobile ? {} : { height: "100%", width: "100%" }),
            }}
          >
            {hasFuture && (
              <ChartsReferenceLine
                x={formatCategory(today)}
                label="Today"
                lineStyle={{
                  stroke: primaryColor,
                  strokeWidth: 1,
                  strokeDasharray: "6 3",
                }}
              />
            )}
          </LineChart>
        </Box>
        <Typography variant="caption" sx={{ color: textColor, display: "block", textAlign: "left", mt: 1, opacity: 0.6 }}>
          {hasFuture
            ? "* Rate changes are evenly spaced by change date; horizontal spacing is not time-proportional."
            : "* Interest rate changes over time."}{" "}
          EIR is calculated based on your current savings amount (${profile.Savings.toLocaleString()}).
          <br />
          ** The &ldquo;updated at&rdquo; date reflects when this calculator was updated, which may differ from the date the bank published the change.
        </Typography>
      </Paper>
    );
  };

  const renderHistorySection = () => (
    <Paper component="section" data-walkthrough="bank-detail-details" aria-label="Rate change history and bank details" sx={{ p: 2, backgroundColor: bgColor }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
          flexWrap: "wrap",
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Button startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ color: textColor, textTransform: "none", "&:hover": { color: primaryColor } }}>Back</Button>
          <Button
            component={RouterLink}
            to={bankRegistry.getInstitutionPath(institution)}
            sx={{ color: primaryColor, textTransform: "none", fontSize: "0.8rem" }}
          >
            All {institution.name} accounts
          </Button>
        </Box>
        <WatchWalkthroughButton flowId="history" compact={isMobile} />
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", minWidth: 0 }}>
          <BankLogo bankSlug={info.slug} size={34} />
          <Typography variant="h5" component="h1" sx={{ color: textColor, fontWeight: 700, mb: 0.5 }}>{info.name}</Typography>
          <BankTierBadge mas={mas} />
        </Box>
        {info.url && (
          <Tooltip title="Visit official website">
            <IconButton
              href={info.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                track("account_opened", { slug: info.slug });
                track("outbound_bank_click", { slug: info.slug });
              }}
              sx={{ color: primaryColor }}
            >
              <LanguageIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
        {needsAge ? (
          <Chip label="Set your age to view this EIR" size="small" sx={{ backgroundColor: primaryColor, color: "#fff", fontWeight: 600 }} />
        ) : (
          resolved.length > 0 && resolved[resolved.length - 1].date.getTime() !== 0 && (
            <Chip label={`Current EIR: ${resolved[resolved.length - 1].eir.toFixed(2)}%`} size="small" sx={{ backgroundColor: primaryColor, color: "#fff", fontWeight: 600 }} />
          )
        )}
        <Chip label={`${info.history.length} rate snapshot${info.history.length !== 1 ? "s" : ""}`} size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}30` }} />
      </Box>

      <Typography variant="body2" sx={{ color: textColor, opacity: 0.8, mb: 1.5 }}>
        {info.intro}
      </Typography>

      <Typography variant="body2" sx={{ color: textColor, opacity: 0.75, mb: 1.5 }}>{formatRemarks(info.description)}</Typography>

      {info.factors && info.factors.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography component="h2" variant="h6" sx={{ color: textColor, fontWeight: 600, mb: 1 }}>
            Factors Affecting Rate
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {info.factors.map((f) => (
              <Chip
                key={f}
                label={f}
                size="small"
                variant="outlined"
                sx={{ ...FACTOR_CHIP_SX }}
              />
            ))}
          </Box>
        </Box>
      )}

      <Typography component="h2" variant="h6" sx={{ color: textColor, fontWeight: 600, mb: 1 }}>Rate Change History</Typography>
      <TableContainer data-walkthrough="bank-detail-log">
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>What Changed</TableCell>
              <TableCell sx={{ textAlign: "right" }}>Yearly Interest ($)</TableCell>
              <TableCell sx={{ textAlign: "right" }}>EIR (%)</TableCell>
              <TableCell sx={{ width: 80, textAlign: "center" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {resolved.sort((a, b) => b.date.getTime() - a.date.getTime()).map((snapshot, idx) => {
              const isTbd = snapshot.date.getTime() === 0;
              return (
                <TableRow key={idx}>
                  <TableCell sx={{ color: textColor }}>{isTbd ? "TBD" : formatDate(snapshot.date)}</TableCell>
                  <TableCell sx={{ color: textColor, whiteSpace: "pre-line" }}>{snapshot.changeSummary}</TableCell>
                  <TableCell sx={{ color: textColor, textAlign: "right" }}>{isTbd || needsAge ? "—" : `$${snapshot.yearlyInterest.toFixed(2)}`}</TableCell>
                  <TableCell sx={{ color: textColor, textAlign: "right" }}>{isTbd || needsAge ? "—" : `${snapshot.eir.toFixed(2)}%`}</TableCell>
                  <TableCell sx={{ color: textColor, textAlign: "center", p: 0.5 }}>
                    {snapshot.sourceUrl && (
                      <Tooltip title="Visit source page">
                        <IconButton
                          size="small"
                          href={snapshot.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            track("outbound_bank_click", { slug: info.slug })
                          }
                          sx={{ color: primaryColor }}
                        >
                          <OpenInNewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );

  return (
    <>
      <Box component="article" aria-label={`${info.name} interest rate details`} sx={{ display: "flex", flexDirection: "column", height: isMobile ? undefined : "100%" }}>
        <ThreePanelLayout
          bottomLeft={renderChart()}
          bottomRight={renderHistorySection()}
        />
      </Box>
    </>
  );
});

export default BankDetailPage;
