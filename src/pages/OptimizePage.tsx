import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { Box, Button, Paper, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import TuneIcon from "@mui/icons-material/Tune";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Helmet } from "react-helmet-async";
import { OptimizeCandidatesTable } from "../Components/OptimizeCandidatesTable";
import { CurrentConditions } from "../Components/CurrentConditions";
import { ActionPriorityDialog } from "../Components/ActionPriorityDialog";
import { BankWebsiteLink } from "../Components/BankWebsiteLink";
import { EligibleTransactionChoice } from "../Components/EligibleTransactionChoice";
import { ShareButton } from "../Components/ShareButton";
import { SharedProfileDialog } from "../Components/SharedProfileDialog";
import {
  bestBank,
  buildOptimizeGraph,
  normalizeProfile,
} from "../logic/optimize";
import {
  loadActionPriorities,
  saveActionPriorities,
} from "../logic/optimizePriorities";
import { useMobile } from "../hooks/useMobile";
import { useProfileUrlSync } from "../hooks/useProfileUrlSync";
import {
  accentAmber,
  accentGreen,
  bgColor,
  borderColor,
  dangerColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import type { Profile } from "../types/profile";
import type {
  ActionPriorities,
  CandidateNode,
  OptimizeNode,
} from "../types/optimize";
import type { LayoutContext } from "../Layout";
import {
  changeTrend,
  formatChange,
  formatDelta,
  formatMoney,
  formatYearly,
  sourceLabel,
  sourceNames,
} from "../logic/optimizeFormat";

const TITLE =
  "Optimize Your High-Yield Savings Account Rate | SG HYSA Calculator";

// ── Shared cards ────────────────────────────────────────────────────

const CurrentCard = ({
  node,
  caption,
  baseline,
}: {
  node: OptimizeNode;
  caption: string;
  baseline?: { eir: number; yearly: number } | null;
}) => {
  const eirDelta = baseline ? node.eir - baseline.eir : 0;
  const yearlyDelta = baseline ? node.yearly - baseline.yearly : 0;
  const eirColor = baseline
    ? eirDelta >= 0
      ? accentGreen
      : dangerColor
    : accentGreen;
  const yearlyColor = baseline
    ? yearlyDelta >= 0
      ? accentGreen
      : dangerColor
    : mutedColor;

  return (
    <Paper
      elevation={0}
      data-testid="optimize-current-card"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: surfaceColor,
        border: `1px solid ${primaryColor}`,
        color: textColor,
      }}
    >
      <Typography
        sx={{
          fontSize: "0.65rem",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: mutedColor,
          fontWeight: 600,
        }}
      >
        {caption}
      </Typography>
      <Typography sx={{ fontSize: "0.95rem", fontWeight: 700 }}>
        {node.bankName}
      </Typography>
      <Typography
        sx={{
          fontSize: "0.9rem",
          color: baseline ? accentGreen : mutedColor,
          fontWeight: 700,
        }}
      >
        {node.eir.toFixed(2)}% p.a. ·{" "}
        <Box
          component="span"
          sx={{ color: baseline ? textColor : mutedColor }}
        >
          ${formatMoney(node.yearly)}/yr
        </Box>
      </Typography>
      {baseline && (
        <Typography sx={{ fontSize: "0.68rem", color: mutedColor, mt: 0.25 }}>
          vs start:{" "}
          <Box component="span" sx={{ color: eirColor, fontWeight: 600 }}>
            {formatDelta(eirDelta, "%")} EIR
          </Box>
          {" · "}
          <Box component="span" sx={{ color: yearlyColor, fontWeight: 600 }}>
            {formatYearly(yearlyDelta)}
          </Box>
        </Typography>
      )}
      <Box sx={{ mt: 0.5 }}>
        <BankWebsiteLink bankSlug={node.bankSlug} />
      </Box>
    </Paper>
  );
};

const CandidateCard = ({
  candidate,
  onDrillDown,
  onChoiceChange,
}: {
  candidate: CandidateNode;
  onDrillDown: (profile: Profile) => void;
  onChoiceChange: (candidateId: string, field: keyof Profile) => void;
}) => {
  const negative = candidate.cost.net < 0;
  const otherSources = candidate.sources.filter(
    (slug) => slug !== candidate.bankSlug,
  );

  return (
    <Paper
      elevation={0}
      data-testid="optimize-candidate"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: surfaceColor,
        border: `1px solid ${borderColor}`,
        color: textColor,
      }}
    >
      <Typography sx={{ fontSize: "0.95rem", fontWeight: 700 }}>
        {candidate.bankName}
      </Typography>
      <Typography sx={{ fontSize: "0.9rem", color: accentGreen, fontWeight: 700 }}>
        {candidate.eir.toFixed(2)}% p.a. ·{" "}
        <Box component="span" sx={{ color: textColor }}>
          ${formatMoney(candidate.yearly)}/yr
        </Box>
      </Typography>
      <Typography sx={{ fontSize: "0.75rem", color: mutedColor }}>
        <Box
          component="span"
          sx={{
            color: candidate.deltaEir >= 0 ? accentGreen : dangerColor,
            fontWeight: 600,
          }}
        >
          {formatDelta(candidate.deltaEir, "%")} EIR
        </Box>
        {" · "}
        <Box
          component="span"
          sx={{
            color: candidate.deltaYearly >= 0 ? accentGreen : dangerColor,
            fontWeight: 600,
          }}
        >
          {formatYearly(candidate.deltaYearly)}
        </Box>
      </Typography>

      {candidate.choice && (
        <EligibleTransactionChoice
          choice={candidate.choice}
          selectedField={
            candidate.changedFields[0]?.field ??
            candidate.choice.options[0]!.field
          }
          onChange={(field) => onChoiceChange(candidate.id, field)}
        />
      )}

      <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 1, p: 0 }}>
        {candidate.changedFields.map((change, index) => {
          const trend = changeTrend(change);
          return (
            <li key={`${String(change.field)}-${index}`}>
              <Typography
                data-trend={trend === "flat" ? undefined : trend}
                sx={{
                  fontSize: "0.78rem",
                  color:
                    trend === "up"
                      ? accentGreen
                      : trend === "down"
                        ? dangerColor
                        : textColor,
                }}
              >
                {formatChange(change)}
              </Typography>
            </li>
          );
        })}
      </Box>

      {candidate.changedFields.some(
        (change) => formatChange(change) === candidate.cost.label,
      ) ? null : (
        <Typography
          sx={{
            mt: 1,
            fontSize: "0.72rem",
            color: negative ? dangerColor : mutedColor,
          }}
        >
          {candidate.cost.label}
        </Typography>
      )}
      <Typography
        sx={{
          fontSize: "0.72rem",
          fontWeight: 600,
          color: negative ? dangerColor : accentGreen,
        }}
      >
        Net {formatYearly(candidate.cost.net)}
        {negative ? " — costs more than it earns" : ""}
      </Typography>

      <Box sx={{ display: "flex", gap: 0.75, mt: 1, flexWrap: "wrap" }}>
        <Button
          size="small"
          variant="contained"
          onClick={() => onDrillDown(candidate.profile)}
          sx={{
            bgcolor: primaryColor,
            color: "#fff",
            fontSize: "0.7rem",
            fontWeight: 600,
            "&:hover": { bgcolor: primaryColor, opacity: 0.9 },
          }}
        >
          Explore
        </Button>
        <BankWebsiteLink bankSlug={candidate.bankSlug} />
      </Box>
    </Paper>
  );
};

// ── Page view (props-driven, directly testable) ─────────────────────

export interface OptimizePageViewProps {
  profile: Profile;
}

export const OptimizePageView = ({ profile }: OptimizePageViewProps) => {
  const { isMobile } = useMobile();

  const [stack, setStack] = useState<Profile[]>(() => [
    normalizeProfile(profile),
  ]);
  const [priorities, setPriorities] = useState<ActionPriorities>(() =>
    loadActionPriorities(),
  );
  const [priorityDialogOpen, setPriorityDialogOpen] = useState(false);

  const focus = stack[stack.length - 1];
  const parent = stack.length > 1 ? stack[stack.length - 2] : null;
  useProfileUrlSync(focus);
  const baseline = useMemo(
    () => (stack.length > 1 ? bestBank(stack[0]) : null),
    [stack],
  );
  const baselineProfile = stack.length > 1 ? stack[0] : null;

  const graph = useMemo(
    () => buildOptimizeGraph(focus, parent, priorities),
    [focus, parent, priorities],
  );
  const [choices, setChoices] = useState<Record<string, keyof Profile>>({});

  useEffect(() => {
    setStack([normalizeProfile(profile)]);
    setChoices({});
  }, [profile]);

  const displayCandidates = useMemo(
    () =>
      graph.candidates.map((candidate) => {
        if (!candidate.choice) return candidate;
        const field =
          choices[candidate.id] ?? candidate.changedFields[0]?.field;
        const option =
          candidate.choice.options.find((entry) => entry.field === field) ??
          candidate.choice.options[0];
        if (!option) return candidate;
        return {
          ...candidate,
          profile: option.profile,
          changedFields: option.changedFields,
          cost: option.cost,
          eir: option.eir,
          yearly: option.yearly,
          deltaEir: option.deltaEir,
          deltaYearly: option.deltaYearly,
        };
      }),
    [graph.candidates, choices],
  );
  const displayGraph = useMemo(
    () => ({ ...graph, candidates: displayCandidates }),
    [graph, displayCandidates],
  );

  const handleChoicesChange = useCallback(
    (candidateId: string, field: keyof Profile) => {
      setChoices((current) => ({ ...current, [candidateId]: field }));
    },
    [],
  );

  const handleDrillDown = useCallback((next: Profile) => {
    setStack((current) => [...current, normalizeProfile(next)]);
  }, []);

  const handleBack = useCallback(() => {
    setStack((current) =>
      current.length > 1 ? current.slice(0, -1) : current,
    );
  }, []);

  const handleSavePriorities = useCallback((next: ActionPriorities) => {
    setPriorities(next);
    saveActionPriorities(next);
    setPriorityDialogOpen(false);
  }, []);

  const empty = displayGraph.candidates.length === 0;

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta
          name="description"
          content="Optimize your high-yield savings account (HYSA) rate in Singapore. See the best bank for your profile, the changes that unlock a better rate, and the cost of each change."
        />
        <link rel="canonical" href="https://hysa.jh123x.com/optimize" />
        <meta property="og:title" content={TITLE} />
        <meta
          property="og:description"
          content="Optimize your high-yield savings account in Singapore: find the best bank for your profile and the one-step changes that improve your rate."
        />
        <meta property="og:url" content="https://hysa.jh123x.com/optimize" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SG HYSA Calculator" />
      </Helmet>

      <Box
        sx={{
          color: textColor,
          backgroundColor: bgColor,
          maxWidth: "1400px",
          mx: "auto",
          py: { xs: 2, sm: 3 },
          px: { xs: 0.5, sm: 1 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
            mb: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{ fontWeight: 700, mb: 0.5 }}
            >
              Optimize your high-yield savings account rate
            </Typography>
            <Typography sx={{ color: mutedColor, fontSize: "0.9rem" }}>
              One step at a time. Explore a candidate to make it your current
              profile and see what could improve from there.
            </Typography>
            <Typography
              sx={{
                color: mutedColor,
                fontSize: "0.78rem",
                lineHeight: 1.5,
                mt: 1,
                maxWidth: 900,
              }}
            >
              <strong>How it works:</strong> for each account, we probe its
              current rate function for the next requirement it cares about,
              keep only changes that raise your effective rate without lowering
              your yearly interest, and verify each one against the real
              calculation. We also reduce one other cost-bearing field when that
              keeps the resulting rate and offsets the action's cost. One step
              is shown at a time.
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexShrink: 0,
              flexWrap: "wrap",
            }}
          >
            <ShareButton profile={focus} compact />
            <Button
              variant="outlined"
              size="small"
              startIcon={<TuneIcon />}
              onClick={() => setPriorityDialogOpen(true)}
              sx={{
                color: primaryColor,
                borderColor: `${primaryColor}55`,
                "&:hover": { borderColor: primaryColor },
              }}
            >
              Priorities
            </Button>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: 1.25,
            borderRadius: 2,
            border: `1px solid ${accentAmber}55`,
            bgcolor: `${accentAmber}12`,
            display: "flex",
            alignItems: "flex-start",
            gap: 1,
          }}
        >
          <WarningAmberIcon
            sx={{
              color: accentAmber,
              fontSize: 19,
              mt: "1px",
              flexShrink: 0,
            }}
          />
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.76rem",
              lineHeight: 1.5,
            }}
          >
            <Box component="span" sx={{ color: textColor, fontWeight: 700 }}>
              Not financial advice.
            </Box>{" "}
            Bank rates and conditions can change at any time. This tool is for
            comparison only — verify the latest terms with the bank before
            making a decision.
          </Typography>
        </Paper>

        {!isMobile && stack.length > 1 && (
          <Button
            onClick={handleBack}
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ color: primaryColor, mb: 1.5 }}
          >
            Back one step
          </Button>
        )}

        <CurrentConditions
          profile={focus}
          baselineProfile={baselineProfile}
        />

        {isMobile ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <CurrentCard
              node={graph.current}
              caption={graph.previous ? "Current" : "Your current best"}
              baseline={baseline}
            />

            {stack.length > 1 && (
              <Button
                onClick={handleBack}
                startIcon={<ArrowBackIcon />}
                size="small"
                sx={{
                  alignSelf: "flex-start",
                  color: primaryColor,
                  mt: -0.5,
                }}
              >
                Back one step
              </Button>
            )}

            {empty ? (
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: surfaceColor,
                  border: `1px solid ${borderColor}`,
                  color: mutedColor,
                }}
              >
                You're already at the best rate available for your inputs.
              </Paper>
            ) : (
              displayGraph.candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onDrillDown={handleDrillDown}
                  onChoiceChange={handleChoicesChange}
                />
              ))
            )}
          </Box>
        ) : (
          <>
            <Box sx={{ mt: 1.5 }}>
              <OptimizeCandidatesTable
                graph={displayGraph}
                onDrillDown={handleDrillDown}
                onChoiceChange={handleChoicesChange}
                baseline={baseline}
              />
            </Box>
            {empty && (
              <Paper
                elevation={0}
                sx={{
                  mt: 1.5,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: surfaceColor,
                  border: `1px solid ${borderColor}`,
                  color: mutedColor,
                  textAlign: "center",
                }}
              >
                You're already at the best rate available for your inputs.
              </Paper>
            )}
          </>
        )}

        <Box
          component="section"
          aria-labelledby="optimize-seo-heading"
          sx={{ mt: 3, maxWidth: 900 }}
        >
          <Typography
            id="optimize-seo-heading"
            component="h2"
            variant="h6"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            How to optimize your high-yield savings account in Singapore
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              lineHeight: 1.7,
              mb: 1,
            }}
          >
            A high-yield savings account (HYSA) in Singapore usually pays a base
            rate plus bonus interest for salary crediting, eligible spending,
            savings growth, insurance or investments. Because every bank uses
            different thresholds, the best account for your profile can change
            when one of your inputs changes.
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              lineHeight: 1.7,
              mb: 1,
            }}
          >
            This optimizer checks each bank's current rate function against your
            profile, then finds the next requirement that could raise your
            effective interest rate (EIR) without lowering your yearly interest.
            It also shows what each change costs, so you can compare the net
            gain. Explore one step at a time to see how the best bank and your
            total improvement accumulate.
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              lineHeight: 1.7,
            }}
          >
            Use the{" "}
            <Link to="/" style={{ color: primaryColor }}>
              high-yield savings account calculator
            </Link>{" "}
            to compare current rates, or read the{" "}
            <Link to="/faq" style={{ color: primaryColor }}>
              HYSA FAQ
            </Link>{" "}
            for common questions about bonus interest and eligibility.
          </Typography>
          <Typography
            component="h3"
            variant="subtitle1"
            sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}
          >
            How do I optimize my high-yield savings account?
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              lineHeight: 1.7,
            }}
          >
            Start with the bank that already offers the highest EIR for your
            current profile. Then look at the smallest change that unlocks the
            next bonus tier — for example, increasing your salary credit,
            eligible spending, or savings balance — and compare that gain with
            the cost of the change. A higher headline rate is not always better
            if it requires spending more than you earn in extra interest.
          </Typography>
          <Typography
            component="h3"
            variant="subtitle1"
            sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}
          >
            Which bank has the best high-yield savings account rate?
          </Typography>
          <Typography
            sx={{
              color: mutedColor,
              fontSize: "0.82rem",
              lineHeight: 1.7,
            }}
          >
            The best bank depends on your savings balance, salary, spending and
            existing insurance or investment commitments. Use the calculator to
            compare all supported banks with your own inputs, then use the
            optimizer to see what could improve your rate. Bank rates and terms
            can change, so verify the latest details with the bank.
          </Typography>
        </Box>

      </Box>

      <ActionPriorityDialog
        open={priorityDialogOpen}
        priorities={priorities}
        onClose={() => setPriorityDialogOpen(false)}
        onSave={handleSavePriorities}
      />
    </>
  );
};

/** Route component: reads the current profile from the Layout outlet context. */
export const OptimizePage = () => {
  const {
    currProfile,
    pendingUrlProfile,
    onAcceptShared,
    onRejectShared,
  } = useOutletContext<LayoutContext>();

  return (
    <>
      <OptimizePageView profile={currProfile} />
      <SharedProfileDialog
        open={pendingUrlProfile !== null}
        currProfile={currProfile}
        pendingProfile={pendingUrlProfile ?? currProfile}
        onAccept={onAcceptShared}
        onReject={onRejectShared}
      />
    </>
  );
};

export default OptimizePage;
