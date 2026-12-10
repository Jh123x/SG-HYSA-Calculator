import {
  lazy,
  Suspense,
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
} from "react";
import { Link as RouterLink, useSearchParams } from "react-router";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { BankLogo } from "@/Components/BankLogo";
import { CompareAccountTable } from "@/Components/CompareAccountTable";
import { bankRegistry } from "@/banks";
import {
  accentAmber,
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
  TOGGLE_SX,
} from "@/consts/theme";
import {
  buildComparison,
  currentRatesForProfile,
  resolveComparePair,
  SCORE_PARTS,
  scoreLabel,
  type CompareAccount,
  type CompareResult,
  type ProfileRates,
} from "@/logic/compare";
import type { Profile } from "@/types/profile";
import { compareSeo } from "@/seo/routes";
import { useSeo } from "@/seo/useSeo";

type ChartMode = "yearly" | "eir";

const MONEY_FORMAT = new Intl.NumberFormat("en-SG", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const MONEY_FORMAT_2 = new Intl.NumberFormat("en-SG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatMoney = (value: number): string =>
  `S$${MONEY_FORMAT.format(value)}`;

const formatMoney2 = (value: number): string =>
  `S$${MONEY_FORMAT_2.format(value)}`;

/**
 * MUI X Charts is a large dependency. Keep it out of the initial compare
 * chunk, matching the History tab.
 */
const ComparisonChart = lazy(() =>
  import("@/Components/ComparisonChart").then((mod) => ({
    default: mod.ComparisonChart,
  })),
);

const ChartFallback = () => (
  <Box
    aria-hidden="true"
    sx={{
      height: "100%",
      width: "100%",
      borderRadius: 2,
      backgroundColor: surfaceColor,
      border: `1px solid ${textColor}10`,
    }}
  />
);

const institutionName = (slug: string): string =>
  bankRegistry.getInstitutionForAccount(slug)?.name ?? "";

interface AccountPickerProps {
  label: string;
  value: string;
  disabledSlug: string;
  profile: Profile;
  rates: ProfileRates;
  walkthroughId: string;
  onChange: (slug: string) => void;
}

const AccountPicker = ({
  label,
  value,
  disabledSlug,
  profile,
  rates,
  walkthroughId,
  onChange,
}: AccountPickerProps) => (
  <FormControl size="small" fullWidth>
    <Typography
      component="label"
      sx={{
        color: mutedColor,
        fontSize: "0.68rem",
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        mb: 0.5,
        display: "block",
      }}
    >
      {label}
    </Typography>
    <Select
      value={value}
      onChange={(event) => onChange(String(event.target.value))}
      inputProps={{ "aria-label": label }}
      data-walkthrough={walkthroughId}
      renderValue={(selected) => {
        const slug = String(selected);
        const account = bankRegistry.getAccount(slug);
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
              py: 0.1,
            }}
          >
            <BankLogo bankSlug={slug} size={22} />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  color: textColor,
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {account?.name ?? slug}
              </Typography>
              <Typography
                sx={{
                  color: mutedColor,
                  fontSize: "0.65rem",
                  lineHeight: 1.2,
                }}
              >
                {institutionName(slug)}
              </Typography>
            </Box>
          </Box>
        );
      }}
      sx={{
        color: textColor,
        backgroundColor: surfaceColor,
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: `${textColor}30`,
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: primaryColor,
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: primaryColor,
        },
        "& .MuiSvgIcon-root": { color: textColor },
      }}
    >
      {bankRegistry.accounts.map((account) => {
        const disabled = account.slug === disabledSlug;
        const eir = rates.eirs.get(account.slug) ?? 0;
        return (
          <MenuItem
            key={account.slug}
            value={account.slug}
            disabled={disabled}
            sx={{
              color: textColor,
              "&.Mui-selected": { backgroundColor: `${primaryColor}30` },
              "&:hover": { backgroundColor: `${primaryColor}20` },
              "&.Mui-disabled": { opacity: 0.35 },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                width: "100%",
                py: 0.2,
              }}
            >
              <BankLogo bankSlug={account.slug} size={24} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    color: textColor,
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {account.name}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    color: mutedColor,
                    fontSize: "0.65rem",
                  }}
                >
                  {institutionName(account.slug)}
                </Typography>
              </Box>
              {profile.Savings > 0 && (
                <Typography
                  component="span"
                  sx={{
                    color: mutedColor,
                    fontSize: "0.72rem",
                    fontVariantNumeric: "tabular-nums",
                    flexShrink: 0,
                  }}
                >
                  {eir.toFixed(2)}%
                </Typography>
              )}
            </Box>
          </MenuItem>
        );
      })}
    </Select>
  </FormControl>
);

interface ScoreCardProps {
  account: CompareAccount;
  isWinner: boolean;
}

const scoreChipColor = (total: number): string => {
  if (total >= 80) return primaryColor;
  if (total >= 50) return accentAmber;
  return dangerColor;
};

const ScoreCard = ({ account, isWinner }: ScoreCardProps) => {
  const chipColor = scoreChipColor(account.score.total);

  return (
    <Paper
      component="section"
      aria-label={`${account.name} comparison score`}
      sx={{
        p: 2,
        borderColor: isWinner ? `${primaryColor}66` : borderColor,
        display: "flex",
        flexDirection: "column",
        gap: 1.25,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h3"
            sx={{ color: textColor, fontWeight: 700, fontSize: "0.95rem" }}
          >
            {account.name}
          </Typography>
          <Typography sx={{ color: mutedColor, fontSize: "0.68rem" }}>
            {account.institutionName}
          </Typography>
        </Box>
        <Chip
          label={isWinner ? "Top score" : scoreLabel(account.score.total)}
          size="small"
          sx={{
            height: 22,
            fontWeight: 700,
            fontSize: "0.62rem",
            flexShrink: 0,
            color: isWinner ? "#fff" : chipColor,
            backgroundColor: isWinner ? primaryColor : `${chipColor}16`,
            border: `1px solid ${isWinner ? primaryColor : `${chipColor}55`}`,
            "& .MuiChip-label": { px: 0.9 },
          }}
        />
      </Box>

      <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75 }}>
        <Typography
          sx={{
            color: isWinner ? primaryColor : textColor,
            fontSize: "2.5rem",
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {account.score.total.toFixed(1)}
        </Typography>
        <Typography sx={{ color: mutedColor, fontSize: "0.8rem" }}>
          / 100
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {SCORE_PARTS.map((part) => {
          const points = account.score[part.key];
          const percent = part.max > 0 ? (points / part.max) * 100 : 0;
          return (
            <Box key={part.key}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 1,
                  mb: 0.35,
                }}
              >
                <Typography sx={{ color: textColor, fontSize: "0.72rem" }}>
                  {part.label}
                </Typography>
                <Typography
                  sx={{
                    color: mutedColor,
                    fontSize: "0.68rem",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {points.toFixed(1)} / {part.max}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={percent}
                aria-label={`${part.label}: ${points.toFixed(1)} of ${part.max}`}
                sx={{
                  height: 5,
                  borderRadius: 3,
                  backgroundColor: `${textColor}10`,
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: isWinner
                      ? primaryColor
                      : `${primaryColor}90`,
                    borderRadius: 3,
                  },
                }}
              />
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function recommendationReasons(result: CompareResult): string[] {
  const { winner, runnerUp } = result;
  const reasons: string[] = [];
  const eirDiff = winner.eir - runnerUp.eir;
  const advantages: string[] = [];

  if (eirDiff < -0.005) {
    if (winner.score.simplicity > runnerUp.score.simplicity + 0.05) {
      advantages.push("simplicity");
    }
    if (winner.score.stability > runnerUp.score.stability + 0.05) {
      advantages.push("rate stability");
    }
    if (winner.score.protection > runnerUp.score.protection + 0.05) {
      advantages.push("bank protection");
    }
    if (winner.conditionFit > runnerUp.conditionFit + 0.01) {
      advantages.push("how well your profile fits its conditions");
    }
    if (advantages.length > 0) {
      reasons.push(
        `It gives up ${Math.abs(eirDiff).toFixed(2)} percentage points of EIR, but scores higher on ${joinList(advantages)}.`,
      );
    }
  } else if (eirDiff > 0.005) {
    reasons.push(
      `It pays ${eirDiff.toFixed(2)} percentage points more EIR (${winner.eir.toFixed(2)}% vs ${runnerUp.eir.toFixed(2)}%).`,
    );
  }

  if (winner.conditionCount < runnerUp.conditionCount) {
    reasons.push(
      `It tracks ${winner.conditionCount} condition${winner.conditionCount === 1 ? "" : "s"} instead of ${runnerUp.conditionCount}.`,
    );
  } else if (
    winner.conditionFit > runnerUp.conditionFit + 0.01 &&
    !advantages.includes("how well your profile fits its conditions")
  ) {
    reasons.push(
      "It captures more of its available bonus with your current profile.",
    );
  }

  if (
    winner.isMasRegulated &&
    !runnerUp.isMasRegulated &&
    !advantages.includes("bank protection")
  ) {
    reasons.push("It is offered by a MAS-regulated bank.");
  }

  if (
    winner.score.stability > runnerUp.score.stability + 0.05 &&
    !advantages.includes("rate stability")
  ) {
    reasons.push(
      `It has had fewer recent rate changes (${winner.recentChanges} vs ${runnerUp.recentChanges} in the last 12 months).`,
    );
  }

  if (reasons.length === 0) {
    if (Math.abs(winner.score.total - runnerUp.score.total) < 0.05) {
      reasons.push(
        "The two accounts score almost identically, so the tie-break goes to the higher EIR, condition fit and fewer conditions.",
      );
    } else {
      reasons.push(
        `It edges ahead on the combined score (${winner.score.total.toFixed(1)} vs ${runnerUp.score.total.toFixed(1)}).`,
      );
    }
  }

  return reasons.slice(0, 3);
}

const Recommendation = ({
  result,
  savings,
}: {
  result: CompareResult;
  savings: number;
}) => {
  const { winner, runnerUp, margin } = result;
  const yearlyDiff = winner.yearly - runnerUp.yearly;
  const reasons = recommendationReasons(result);

  return (
    <Paper
      component="section"
      aria-label="Comparison recommendation"
      sx={{
        mt: 2,
        p: { xs: 2, sm: 2.5 },
        borderColor: `${primaryColor}55`,
        background: `linear-gradient(135deg, ${primaryColor}1c 0%, ${surfaceColor} 62%)`,
      }}
    >
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: `${primaryColor}22`,
            border: `1px solid ${primaryColor}55`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <EmojiEventsOutlinedIcon sx={{ color: primaryColor, fontSize: 22 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h3"
            sx={{
              color: textColor,
              fontWeight: 700,
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              lineHeight: 1.25,
            }}
          >
            Recommended: {winner.name}
          </Typography>
          <Typography
            sx={{
              color: textColor,
              opacity: 0.82,
              fontSize: "0.82rem",
              lineHeight: 1.6,
              mt: 0.5,
            }}
          >
            {winner.name} scores {winner.score.total.toFixed(1)} against{" "}
            {runnerUp.name}&apos;s {runnerUp.score.total.toFixed(1)}. For your{" "}
            {formatMoney(savings)} balance it pays {winner.eir.toFixed(2)}% EIR,
            or {formatMoney2(winner.yearly)} a year.
            {yearlyDiff > 0.005
              ? ` That is ${formatMoney2(yearlyDiff)} more interest a year than ${runnerUp.name}.`
              : ""}
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.78rem",
              lineHeight: 1.55,
              mt: 0.75,
            }}
          >
            {reasons.join(" ")}
          </Typography>
          {margin < 1 && (
            <Typography
              sx={{
                color: accentAmber,
                fontSize: "0.75rem",
                lineHeight: 1.5,
                mt: 0.5,
              }}
            >
              This is a close call — the two scores are within{" "}
              {margin.toFixed(1)} points.
            </Typography>
          )}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
              mt: 1.25,
            }}
          >
            <Button
              component={RouterLink}
              to={winner.accountPath}
              size="small"
              variant="contained"
              sx={{
                backgroundColor: primaryColor,
                color: "#fff",
                fontSize: "0.75rem",
                "&:hover": { backgroundColor: primaryColor, opacity: 0.9 },
              }}
            >
              View {winner.name}
            </Button>
            <Typography sx={{ color: mutedColor, fontSize: "0.68rem" }}>
              Based only on the data tracked by this calculator — not financial
              advice.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

const Methodology = () => (
  <Accordion
    disableGutters
    sx={{
      mt: 2,
      backgroundColor: surfaceColor,
      border: `1px solid ${borderColor}`,
      "&:before": { display: "none" },
      borderRadius: 2,
    }}
  >
    <AccordionSummary
      expandIcon={<ExpandMoreIcon sx={{ color: mutedColor }} />}
      aria-controls="compare-score-methodology"
      id="compare-score-methodology-header"
    >
      <Typography
        sx={{ color: textColor, fontSize: "0.82rem", fontWeight: 600 }}
      >
        How is the score calculated?
      </Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Box
        component="ul"
        sx={{
          m: 0,
          pl: 2.25,
          color: mutedColor,
          fontSize: "0.76rem",
          lineHeight: 1.65,
          "& li": { mb: 0.5 },
        }}
      >
        <li>
          <strong>Interest earned (60):</strong> 60 × (this account&apos;s EIR ÷
          the best EIR available for your profile).
        </li>
        <li>
          <strong>Conditions met (15):</strong> how much of the account&apos;s
          conditional bonus your profile already earns. An account with no
          conditions and a positive rate gets full marks here.
        </li>
        <li>
          <strong>Simplicity (10):</strong> fewer tracked conditions score
          higher; six or more scores zero.
        </li>
        <li>
          <strong>Rate stability (10):</strong> fewer rate changes in the last
          12 months score higher; six or more scores zero.
        </li>
        <li>
          <strong>MAS-regulated (5):</strong> five points for a MAS-regulated
          bank, zero for a non-bank provider.
        </li>
      </Box>
      <Typography
        sx={{ color: mutedColor, fontSize: "0.72rem", lineHeight: 1.55, mt: 1 }}
      >
        The final recommendation is the higher total. Ties go to the higher EIR,
        then the account that meets more of its own conditions, then the one
        with fewer conditions. This score only compares the accounts on this
        page using the data the calculator tracks.
      </Typography>
    </AccordionDetails>
  </Accordion>
);

interface ComparePageProps {
  profile: Profile;
}

export const ComparePage = ({ profile }: ComparePageProps) => {
  const deferredProfile = useDeferredValue(profile);
  const rates = useMemo(
    () => currentRatesForProfile(deferredProfile),
    [deferredProfile],
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [pair, setPair] = useState<[string, string]>(() =>
    resolveComparePair(searchParams, rates),
  );
  const [chartMode, setChartMode] = useState<ChartMode>("yearly");
  const seo = useMemo(() => compareSeo(), []);
  useSeo(seo);

  const updatePair = useCallback(
    (next: [string, string]) => {
      setPair(next);
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          params.set("a", next[0]);
          params.set("b", next[1]);
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handleChange = useCallback(
    (index: 0 | 1, slug: string) => {
      const next: [string, string] =
        index === 0 ? [slug, pair[1]] : [pair[0], slug];
      if (next[0] === next[1]) return;
      updatePair(next);
    },
    [pair, updatePair],
  );

  const handleSwap = useCallback(() => {
    updatePair([pair[1], pair[0]]);
  }, [pair, updatePair]);

  const comparison = useMemo(
    () =>
      deferredProfile.Savings > 0
        ? buildComparison(pair, deferredProfile, rates)
        : null,
    [pair, deferredProfile, rates],
  );

  return (
    <Box
      component="section"
      aria-label="Compare two savings accounts"
      sx={{
        pt: 1,
        pb: 2,
        flex: 1,
        minHeight: 0,
        overflowY: { xs: "visible", md: "auto" },
        pr: { md: 1 },
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Typography
          component="h1"
          variant="h4"
          sx={{
            color: textColor,
            fontWeight: 700,
            fontSize: { xs: "1.25rem", sm: "1.5rem" },
          }}
        >
          Compare Two Savings Accounts
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: textColor,
            opacity: 0.72,
            mt: 0.5,
            maxWidth: 900,
            lineHeight: 1.6,
          }}
        >
          Pick two accounts to see both rate histories on one chart, compare
          their bank information side by side, and get a transparent score and
          recommendation for your profile.
        </Typography>
      </Box>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr auto 1fr" },
            gap: { xs: 1.25, sm: 1.5 },
            alignItems: "end",
          }}
        >
          <AccountPicker
            label="Account A"
            value={pair[0]}
            disabledSlug={pair[1]}
            profile={deferredProfile}
            rates={rates}
            walkthroughId="compare-account-a"
            onChange={(slug) => handleChange(0, slug)}
          />
          <Tooltip title="Swap accounts" placement="top">
            <IconButton
              aria-label="Swap accounts"
              onClick={handleSwap}
              sx={{
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: 2,
                justifySelf: { xs: "center", md: "auto" },
                mb: { xs: 0, md: 0.25 },
                "&:hover": {
                  color: primaryColor,
                  borderColor: primaryColor,
                  backgroundColor: `${primaryColor}12`,
                },
              }}
            >
              <SwapHorizIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <AccountPicker
            label="Account B"
            value={pair[1]}
            disabledSlug={pair[0]}
            profile={deferredProfile}
            rates={rates}
            walkthroughId="compare-account-b"
            onChange={(slug) => handleChange(1, slug)}
          />
        </Box>
        <Typography
          sx={{ color: mutedColor, fontSize: "0.7rem", mt: 1.25 }}
        >
          Using your current profile: {formatMoney(deferredProfile.Savings)}{" "}
          savings
          {deferredProfile.Age > 0 ? `, age ${deferredProfile.Age}` : ""}. Change
          the inputs above to update the comparison.
        </Typography>
      </Paper>

      {comparison === null ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography
            component="h2"
            sx={{ color: textColor, fontWeight: 700, fontSize: "1rem" }}
          >
            Add your savings to compare
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              mt: 0.5,
              lineHeight: 1.6,
            }}
          >
            Enter your savings in the profile above. The chart, yearly interest,
            conditions and score all depend on your balance.
          </Typography>
        </Paper>
      ) : (
        <>
          <Box component="section" aria-label="Rate history comparison">
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 1,
                flexWrap: "wrap",
                mb: 1,
              }}
            >
              <Box>
                <Typography
                  component="h2"
                  sx={{
                    color: textColor,
                    fontWeight: 700,
                    fontSize: "1.05rem",
                  }}
                >
                  Rate history
                </Typography>
                <Typography
                  sx={{ color: mutedColor, fontSize: "0.75rem", mt: 0.2 }}
                >
                  Both accounts over time for your current profile.
                </Typography>
              </Box>
              <ToggleButtonGroup
                value={chartMode}
                exclusive
                size="small"
                onChange={(_event, value) => value && setChartMode(value)}
              >
                <ToggleButton
                  value="yearly"
                  data-walkthrough="compare-mode-yearly"
                  sx={TOGGLE_SX}
                >
                  Yearly $
                </ToggleButton>
                <ToggleButton
                  value="eir"
                  data-walkthrough="compare-mode-eir"
                  sx={TOGGLE_SX}
                >
                  EIR (%)
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <Box
              data-walkthrough="compare-chart"
              sx={{ height: 440 }}
            >
              <Suspense fallback={<ChartFallback />}>
                <ComparisonChart
                  selectedBanks={pair}
                  profile={deferredProfile}
                  chartMode={chartMode}
                />
              </Suspense>
            </Box>
          </Box>

          <Box component="section" aria-label="Bank information comparison" sx={{ mt: 2.5 }}>
            <Typography
              component="h2"
              sx={{ color: textColor, fontWeight: 700, fontSize: "1.05rem" }}
            >
              Bank information
            </Typography>
            <Typography
              sx={{ color: mutedColor, fontSize: "0.75rem", mt: 0.2, mb: 1.25 }}
            >
              The same rows on both sides, with the better rate highlighted.
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
                alignItems: "stretch",
              }}
            >
              <CompareAccountTable
                account={comparison.accounts[0]}
                other={comparison.accounts[1]}
                isRecommended={comparison.winner.slug === comparison.accounts[0].slug}
              />
              <CompareAccountTable
                account={comparison.accounts[1]}
                other={comparison.accounts[0]}
                isRecommended={comparison.winner.slug === comparison.accounts[1].slug}
              />
            </Box>
          </Box>

          <Box component="section" aria-label="Scores and recommendation" sx={{ mt: 2.5 }}>
            <Typography
              component="h2"
              sx={{ color: textColor, fontWeight: 700, fontSize: "1.05rem" }}
            >
              Score &amp; recommendation
            </Typography>
            <Typography
              sx={{ color: mutedColor, fontSize: "0.75rem", mt: 0.2, mb: 1.25 }}
            >
              Each account is scored out of 100 on the same five dimensions.
              Interest points are relative to the best current EIR for your
              profile ({comparison.benchmarkEir.toFixed(2)}%).
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
                alignItems: "stretch",
              }}
            >
              <ScoreCard
                account={comparison.accounts[0]}
                isWinner={comparison.winner.slug === comparison.accounts[0].slug}
              />
              <ScoreCard
                account={comparison.accounts[1]}
                isWinner={comparison.winner.slug === comparison.accounts[1].slug}
              />
            </Box>
            <Recommendation
              result={comparison}
              savings={deferredProfile.Savings}
            />
            <Methodology />
          </Box>
        </>
      )}
    </Box>
  );
};

export default ComparePage;
