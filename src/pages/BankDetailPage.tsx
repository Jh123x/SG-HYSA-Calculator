import { useParams, useNavigate, useLocation, Link } from "react-router";
import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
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
import { textColor, bgColor, primaryColor, lineColors,  TOGGLE_SX, FACTOR_CHIP_SX } from "../consts/theme";
import { ThreePanelLayout } from "../Components/ThreePanelLayout";
import { bankInfo } from "../logic/constants";
import { slugToBankName, ERROR_SLUG } from "../logic/slugs";
import { resolveHistoryForChart, deriveCurrentFromHistory } from "../logic/history";
import { formatDate, parseISODate, todayISO } from "../logic/dates";
import { dateFormatter } from "../consts/formatter";
import type { Profile } from "../types/profile";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useMobile } from "../hooks/useMobile";
import { jaroWinkler } from "../logic/fuzzyMatch";

interface BankDetailPageProps {
  profile: Profile;
}

const AUTO_REDIRECT_SECONDS = 5;
type ChartMode = "yearly" | "eir";

/**
 * Bank detail page at /bank/:slug.
 * Desktop side-by-side: chart (left) | history + description (right).
 * Chart supports Yearly Interest ($) or EIR (%) toggle.
 */
export const BankDetailPage = ({ profile }: BankDetailPageProps) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile } = useMobile();
  const bankName = slug ? slugToBankName(slug) : ERROR_SLUG;
  const [chartMode, setChartMode] = useState<ChartMode>("eir");

  // Closest-match suggestion when bank slug is unknown
  const [suggestion, setSuggestion] = useState<{ bankName: string; slug: string } | null>(null);
  const [countdown, setCountdown] = useState(AUTO_REDIRECT_SECONDS);

  useDocumentTitle(
    bankName !== ERROR_SLUG && bankInfo[slug ?? ""]
      ? `${bankInfo[slug ?? ""]!.name} Interest Rate History & EIR Trends`
      : "Bank Detail — SG HYSA Calculator",
  );

  const bankDisplayName = bankName !== ERROR_SLUG && bankInfo[slug ?? ""]
    ? bankInfo[slug ?? ""]!.name
    : "Bank Detail";

  const seoDescription = bankName !== ERROR_SLUG && bankInfo[slug ?? ""]
    ? `Track ${bankInfo[slug ?? ""]!.name} interest rate history and calculate your effective interest rate (EIR). View rate changes over time for ${bankInfo[slug ?? ""]!.name}.`
    : "View detailed interest rate history for a Singapore high yield savings account.";

  const handleBack = () => {
    if (location.key === "default") navigate("/", { replace: true });
    else navigate(-1);
  };

  // Unknown bank — find closest match
  useEffect(() => {
    if (bankName === ERROR_SLUG || !bankInfo[slug ?? ""]) {
      if (!slug) { navigate("/", { replace: true }); return; }
      let bestSlug = "/", bestName = "Home", bestSimilarity = jaroWinkler(slug, "/");
      for (const [bankSlug, info] of Object.entries(bankInfo)) {
        const sim = jaroWinkler(slug, bankSlug);
        if (sim > bestSimilarity) { bestSimilarity = sim; bestSlug = bankSlug; bestName = info.name; }
      }
      setSuggestion({ bankName: bestName, slug: bestSlug });
      setCountdown(AUTO_REDIRECT_SECONDS);
    } else {
      setSuggestion(null);
    }
  }, [bankName, slug, navigate]);

  // Auto-redirect countdown
  useEffect(() => {
    if (!suggestion) return;
    if (countdown <= 0) { navigate(suggestion.slug === "/" ? "/" : `/bank/${suggestion.slug}`, { replace: true }); return; }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [suggestion, countdown, navigate]);

  if (suggestion) {
    const isHome = suggestion.slug === "/";
    return (
      <>
        <Helmet>
          <title>{bankName !== ERROR_SLUG && bankInfo[slug ?? ""] ? `${bankInfo[slug ?? ""]!.name} Interest Rate History & EIR Trends — SG HYSA Calculator` : "High Yield Savings Account — SG HYSA Calculator"}</title>
          <meta name="description" content={seoDescription} />
          <meta property="og:title" content={bankName !== ERROR_SLUG && bankInfo[slug ?? ""] ? `${bankInfo[slug ?? ""]!.name} Interest Rate History & EIR Trends — SG HYSA Calculator` : "High Yield Savings Account — SG HYSA Calculator"} />
          <meta property="og:description" content={seoDescription} />
          <meta property="og:url" content={`https://hysa.jh123x.com/bank/${slug ?? ""}`} />
          <meta property="og:type" content="website" />
          <meta property="og:image" content="https://hysa.jh123x.com/hysa_logo.webp" />
          <meta property="og:image:width" content="512" />
          <meta property="og:image:height" content="512" />
          <meta property="og:image:alt" content="SG HYSA Calculator logo" />
          <link rel="canonical" href={`https://hysa.jh123x.com/bank/${slug ?? ""}`} />
        </Helmet>
        <Box component="article" aria-label={isHome ? "Redirecting to home" : "Bank suggestion"} sx={{ mt: 3, textAlign: "center" }}>
          <Paper sx={{ p: 4, backgroundColor: bgColor }}>
            <Typography variant="h5" sx={{ color: textColor, mb: 2, fontWeight: 600 }}>Bank not found</Typography>
            {isHome ? (
              <Typography variant="body1" sx={{ color: textColor, mb: 3 }}>The bank you&apos;re looking for could not be found. You will be redirected to the homepage.</Typography>
            ) : (
              <Typography variant="body1" sx={{ color: textColor, mb: 3 }}>
                Did you mean <Link to={`/bank/${suggestion.slug}`} style={{ color: primaryColor, fontWeight: 600 }}>{suggestion.bankName}</Link>?
              </Typography>
            )}
            <Typography variant="body2" sx={{ color: textColor, opacity: 0.7 }}>Redirecting in {countdown} second{countdown !== 1 ? "s" : ""}...</Typography>
          </Paper>
        </Box>
      </>
    );
  }
  if (bankName === ERROR_SLUG || !bankInfo[slug ?? ""]) return null;

  const info = bankInfo[slug ?? ""];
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

  const nextFuture = info.history.find(
    (snapshot) => snapshot.effectiveDate > todayIso,
  );
  const currentLabel = hasFuture ? `${info.name} (Current)` : info.name;
  const futureLabel = nextFuture
    ? `${info.name} (${nextFuture.effectiveDate.slice(0, 7).replace("-", "/")})`
    : `${info.name} (Future)`;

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

  const futureStartIndex = nextFuture
    ? chartData.findIndex(
        (point) =>
          point.date.getTime() ===
          parseISODate(nextFuture.effectiveDate).getTime(),
      )
    : -1;
  const currentValueAtFuture =
    futureStartIndex > 0
      ? isYearly
        ? chartData[futureStartIndex - 1].yearlyInterest
        : chartData[futureStartIndex - 1].eir
      : null;

  // The current rate stays solid until the future effective date; the dotted
  // future line starts only at that date, not during the current period.
  const currentValues = chartData.map((point, index) => {
    if (index < futureStartIndex) {
      return isYearly ? point.yearlyInterest : point.eir;
    }
    if (index === futureStartIndex) return currentValueAtFuture;
    return null;
  });
  currentValues.push(null);

  const futureValues = chartData.map((point, index) => {
    if (index < futureStartIndex) return null;
    return isYearly ? point.yearlyInterest : point.eir;
  });
  futureValues.push(futureValues[futureValues.length - 1] ?? null);

  const todayIndex = chartData.findIndex(
    (point) => point.date.getTime() === today.getTime(),
  );

  const chartSeries = [
    {
      id: "current",
      data: currentValues,
      label: currentLabel,
      color: lineColors[0],
      showMark: (params: { index: number }) => params.index === todayIndex,
      curve: "stepAfter" as const,
      valueFormatter: seriesValueFormatter,
    },
    ...(hasFuture
      ? [
          {
            id: "future",
            data: futureValues,
            label: futureLabel,
            color: lineColors[2] ?? lineColors[0],
            showMark: (params: { index: number }) =>
              params.index >= futureStartIndex &&
              params.index < futureValues.length - 1,
            shape: "diamond" as const,
            curve: "stepAfter" as const,
            valueFormatter: seriesValueFormatter,
          },
        ]
      : []),
  ];

  const simpleSeries = [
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
    return (
      <Paper
        component="section"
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
            {...(hasFuture ? {} : { dataset: chartData })}
            xAxis={hasFuture ? pointXAxis : timeXAxis}
            series={hasFuture ? chartSeries : simpleSeries}
            yAxis={[{ label: yLabel, scaleType: "linear", min: 0, valueFormatter: yFormatter }]}
            margin={hasFuture ? { right: 80 } : undefined}
            height={isMobile ? 180 : undefined}
            skipAnimation={hasFuture}
            grid={{ vertical: true, horizontal: true }}
            sx={{
              ".MuiChartsAxis-label": { fill: textColor },
              ".MuiChartsAxis-tick": { fill: textColor },
              ".MuiChartsLegend-label": { fill: textColor },
              "& .MuiChartsSurface-root": { background: "transparent" },
              "& .MuiLineChart-line[data-series-id='future']": {
                strokeDasharray: "10 6",
                strokeWidth: 3,
              },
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
    <Paper component="section" aria-label="Rate change history and bank details" sx={{ p: 2, backgroundColor: bgColor }}>
      <Button startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ color: textColor, textTransform: "none", mb: 1.5, "&:hover": { color: primaryColor } }}>Back</Button>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1 }}>
        <Typography variant="h5" component="h1" sx={{ color: textColor, fontWeight: 700, mb: 0.5 }}>{info.name}</Typography>
        {info.url && (
          <Tooltip title="Visit official website">
            <IconButton href={info.url} target="_blank" rel="noopener noreferrer" sx={{ color: primaryColor }}><LanguageIcon /></IconButton>
          </Tooltip>
        )}
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
        {resolved.length > 0 && resolved[resolved.length - 1].date.getTime() !== 0 && (
          <Chip label={`Current EIR: ${resolved[resolved.length - 1].eir.toFixed(2)}%`} size="small" sx={{ backgroundColor: primaryColor, color: "#fff", fontWeight: 600 }} />
        )}
        <Chip label={`${info.history.length} rate snapshot${info.history.length !== 1 ? "s" : ""}`} size="small" variant="outlined" sx={{ color: textColor, borderColor: `${textColor}30` }} />
      </Box>

      <Typography variant="body2" sx={{ color: textColor, opacity: 0.75, mb: 1.5 }}>{info.remarks}</Typography>

      {info.factors && info.factors.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ color: textColor, fontWeight: 600, mb: 1 }}>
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

      <Typography variant="h6" sx={{ color: textColor, fontWeight: 600, mb: 1 }}>Rate Change History</Typography>
      <TableContainer>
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
                  <TableCell sx={{ color: textColor, textAlign: "right" }}>{isTbd ? "—" : `$${snapshot.yearlyInterest.toFixed(2)}`}</TableCell>
                  <TableCell sx={{ color: textColor, textAlign: "right" }}>{isTbd ? "—" : `${snapshot.eir.toFixed(2)}%`}</TableCell>
                  <TableCell sx={{ color: textColor, textAlign: "center", p: 0.5 }}>
                    {snapshot.sourceUrl && (
                      <Tooltip title="Visit source page">
                        <IconButton size="small" href={snapshot.sourceUrl} target="_blank" rel="noopener noreferrer" sx={{ color: primaryColor }}><OpenInNewIcon fontSize="small" /></IconButton>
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

  const scriptRef = useRef<HTMLScriptElement>(null);

  // Set JSON-LD text content safely (avoids dangerouslySetInnerHTML)
  useEffect(() => {
    if (scriptRef.current) {
      scriptRef.current.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FinancialProduct",
        name: info.name,
        description: `${info.name} savings account interest rate details. Compare the latest EIR, rate history, and calculate your potential yearly interest.`,
        url: `https://hysa.jh123x.com/bank/${slug}`,
        provider: { "@type": "Organization", name: info.name },
        category: "Savings Account",
        offers: {
          "@type": "Offer",
          itemOffered: {
            "@type": "FinancialProduct",
            name: `${info.name} Savings Account`,
          },
        },
      });
    }
  }, [info.name, slug]);

  return (
    <>
      <Helmet>
        <title>{bankName !== ERROR_SLUG && bankInfo[slug ?? ""] ? `${bankInfo[slug ?? ""]!.name} Interest Rate History & EIR Trends — SG HYSA Calculator` : "High Yield Savings Account — SG HYSA Calculator"}</title>
        <meta name="description" content={seoDescription} />
        <meta property="og:title" content={bankName !== ERROR_SLUG && bankInfo[slug ?? ""] ? `${bankInfo[slug ?? ""]!.name} Interest Rate History & EIR Trends — SG HYSA Calculator` : "High Yield Savings Account — SG HYSA Calculator"} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={`https://hysa.jh123x.com/bank/${slug ?? ""}`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://hysa.jh123x.com/hysa_logo.webp" />
        <meta property="og:image:width" content="512" />
        <meta property="og:image:height" content="512" />
        <meta property="og:image:alt" content="SG HYSA Calculator logo" />
        <link rel="canonical" href={`https://hysa.jh123x.com/bank/${slug ?? ""}`} />
      </Helmet>
      <Box component="article" aria-label={`${info.name} interest rate details`} sx={{ display: "flex", flexDirection: "column", height: isMobile ? undefined : "100%" }}>
        <ThreePanelLayout
          bottomLeft={renderChart()}
          bottomRight={renderHistorySection()}
        />
        <script ref={scriptRef} type="application/ld+json" />
      </Box>
    </>
  );
};

export default BankDetailPage;
