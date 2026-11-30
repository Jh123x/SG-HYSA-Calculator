import { useCallback, useMemo, useState } from "react";
import { useOutletContext } from "react-router";
import { Box, Button, Paper, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import TuneIcon from "@mui/icons-material/Tune";
import { Helmet } from "react-helmet-async";
import { OptimizeCandidatesTable } from "../Components/OptimizeCandidatesTable";
import { CurrentConditions } from "../Components/CurrentConditions";
import { ActionPriorityDialog } from "../Components/ActionPriorityDialog";
import { BankWebsiteLink } from "../Components/BankWebsiteLink";
import {
  bestBank,
  buildOptimizeGraph,
  normalizeProfile,
} from "../logic/optimize";
import {
  loadActionPriorities,
  saveActionPriorities,
} from "../logic/optimizePriorities";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useMobile } from "../hooks/useMobile";
import {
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
  sourceLabel,
  sourceNames,
} from "../logic/optimizeFormat";

const TITLE = "Optimize — Find a better savings rate";

const money = (value: number): string =>
  Math.round(value).toLocaleString("en-SG");

const deltaEir = (value: number): string =>
  `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(2)}%`;

const deltaYearly = (value: number): string =>
  `${value >= 0 ? "+" : "−"}$${money(Math.abs(value))}/yr`;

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
      <Typography sx={{ fontSize: "0.9rem", color: eirColor, fontWeight: 700 }}>
        {node.eir.toFixed(2)}% p.a. ·{" "}
        <Box component="span" sx={{ color: yearlyColor }}>
          ${money(node.yearly)}/yr
        </Box>
      </Typography>
      {baseline && (
        <Typography sx={{ fontSize: "0.68rem", color: mutedColor, mt: 0.25 }}>
          vs start:{" "}
          <Box component="span" sx={{ color: eirColor, fontWeight: 600 }}>
            {deltaEir(eirDelta)} EIR
          </Box>
          {" · "}
          <Box component="span" sx={{ color: yearlyColor, fontWeight: 600 }}>
            {deltaYearly(yearlyDelta)}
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
}: {
  candidate: CandidateNode;
  onDrillDown: (profile: Profile) => void;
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
        {candidate.eir.toFixed(2)}% p.a. · ${money(candidate.yearly)}/yr
      </Typography>
      <Typography sx={{ fontSize: "0.75rem", color: mutedColor }}>
        {deltaEir(candidate.deltaEir)} EIR ·{" "}
        {deltaYearly(candidate.deltaYearly)}
      </Typography>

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
        Net {deltaYearly(candidate.cost.net)}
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
  useDocumentTitle("Optimize");

  const [stack, setStack] = useState<Profile[]>(() => [
    normalizeProfile(profile),
  ]);
  const [priorities, setPriorities] = useState<ActionPriorities>(() =>
    loadActionPriorities(),
  );
  const [priorityDialogOpen, setPriorityDialogOpen] = useState(false);

  const focus = stack[stack.length - 1];
  const parent = stack.length > 1 ? stack[stack.length - 2] : null;
  const baseline = useMemo(
    () => (stack.length > 1 ? bestBank(stack[0]) : null),
    [stack],
  );
  const baselineProfile = stack.length > 1 ? stack[0] : null;

  const graph = useMemo(
    () => buildOptimizeGraph(focus, parent, priorities),
    [focus, parent, priorities],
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

  const empty = graph.candidates.length === 0;

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta
          name="description"
          content="See what could improve your Singapore high-yield savings rate: the best bank for your inputs, the changes that unlock a better rate, and what each change costs."
        />
        <link rel="canonical" href="https://hysa.jh123x.com/optimize" />
        <meta property="og:title" content={TITLE} />
        <meta
          property="og:description"
          content="Explore one-step improvements to your savings profile and the best bank at each step."
        />
        <meta property="og:url" content="https://hysa.jh123x.com/optimize" />
        <meta property="og:type" content="website" />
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
              Optimize your rate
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
              graph.candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onDrillDown={handleDrillDown}
                />
              ))
            )}
          </Box>
        ) : (
          <>
            <Box sx={{ mt: 1.5 }}>
              <OptimizeCandidatesTable
                graph={graph}
                onDrillDown={handleDrillDown}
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
  const { currProfile } = useOutletContext<LayoutContext>();
  return <OptimizePageView profile={currProfile} />;
};

export default OptimizePage;
