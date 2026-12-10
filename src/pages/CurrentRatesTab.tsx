import { lazy, memo, startTransition, Suspense, useDeferredValue, useContext, useState, useMemo, useRef, useEffect } from "react";
import { Link as RouterLink } from "react-router";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  IconButton,
  Tooltip,
  FormControl,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
} from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import SortIcon from "@mui/icons-material/Sort";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import type { ResultProp } from "@/types/props";
import { primaryColor, mutedColor, bgColor, textColor, surfaceColor, TOGGLE_SX, FACTOR_CHIP_SX } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { useInView } from "@/hooks/useInView";
import type {Profile} from "@/types/profile";
import { bankRegistry } from "@/banks";
import { deriveRateNodes } from "@/logic/rateNodes";
import { getRateResult } from "@/logic/rateResults";
import { shareSummaryFromResult } from "@/logic/shareSummary";
import { BankTierBadge } from "@/Components/BankTierBadge";
import { BankLogo } from "@/Components/BankLogo";
import { ThreePanelLayout } from "@/Components/ThreePanelLayout";
import { OptimizeCta } from "@/Components/OptimizeCta";
import { WatchWalkthroughButton } from "@/Components/WatchWalkthroughButton";
import { ShareSummaryContext } from "@/Components/ShareSummaryContext";
import { useSeo } from "@/seo/useSeo";
import { homeSeo } from "@/seo/routes";
import { schemaAccounts } from "@/seo/accounts";
import { prefetchRoute } from "@/data/prefetch";
import { track } from "@/logic/analytics";

/**
 * The chart pulls in the whole MUI X Charts stack (~90 kB gzipped). Keeping it
 * as a lazy chunk lets the rate cards and the Optimize CTA paint first, and
 * the chart streams in immediately afterwards.
 */
const InterestGraph = lazy(() =>
  import("@/Components/InterestGraph").then((mod) => ({
    default: mod.InterestGraph,
  })),
);

type SortableColumns = "name" | "yearlyInterest" | "effectiveInterest";

interface Props {
  profile: Profile;
}

/** Sort dropdown options */
const SORT_OPTIONS: { value: SortableColumns; label: string }[] = [
  { value: "effectiveInterest", label: "EIR" },
  { value: "yearlyInterest", label: "Yearly Interest" },
  { value: "name", label: "Account Name" },
];

/** Only the column is sent; sort direction and profile values stay local. */
const trackSort = (column: SortableColumns) => {
  track("sort_changed", { column });
};

/**
 * Current Rates tab:
 * - Desktop: side-by-side graph + sortable table
 * - Mobile: stacked graph → sort bar with asc/desc → cards
 */
export const CurrentRatesTab = ({ profile }: Props) => {
  const { isMobile } = useMobile();
  // React 19: keep typing in the profile form immediate while the expensive
  // rate table/chart recalculates in a background render.
  const deferredProfile = useDeferredValue(profile);
  const seo = useMemo(() => homeSeo(schemaAccounts()), []);
  useSeo(seo);

  return isMobile ? (
    <CurrentRatesTabMobile profile={deferredProfile} />
  ) : (
    <CurrentRatesTabDesktop profile={deferredProfile} />
  );
};

// ── Desktop ───────────────────────────────────────────────────────

/**
 * Memoised so the urgent (keystroke) render of this page can reuse the previous
 * deferred profile and skip the whole table instead of rendering it twice:
 * once with the stale deferred value, once with the new one.
 */
const CurrentRatesTabDesktop = memo(function CurrentRatesTabDesktop({ profile }: Props) {
  const [orderBy, setOrderBy] = useState<SortableColumns>("effectiveInterest");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const results = useResults(profile);
  const best = useMemo(() => pickBestCurrentResult(results), [results]);
  const publishShareSummary = useContext(ShareSummaryContext);
  const shareSummary = useMemo(
    () => (best ? shareSummaryFromResult(best) : undefined),
    [best],
  );
  useEffect(() => {
    publishShareSummary?.(profile, shareSummary);
  }, [publishShareSummary, profile, shareSummary]);
  const [cardsRef, cardsInView] = useInView<HTMLDivElement>();

  const sortedResults = useMemo(() => {
    return sortEntries(results, orderBy, order);
  }, [results, orderBy, order]);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            variant="h5"
            sx={{ color: textColor, fontWeight: 600, fontSize: { xs: "1rem", sm: "1.1rem" }, minWidth: 0 }}
          >
            Best High Yield Savings Account Singapore
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: mutedColor, display: "block", mt: 0.25, fontSize: "0.7rem" }}
          >
            Compare {bankRegistry.accounts.length} accounts by EIR ·{" "}
            <Box
              component={RouterLink}
              to="/high-yield-savings-account-singapore"
              sx={{ color: primaryColor, textDecoration: "none", fontWeight: 600, display: "inline", "&:hover": { textDecoration: "underline" } }}
            >
              Read the HYSA guide
            </Box>
          </Typography>
        </Box>
        <WatchWalkthroughButton flowId="eir" />
      </Box>
      <ThreePanelLayout
        aria-label="Current interest rates comparison"
        top={
          <OptimizeCta
            bestBankName={best?.name}
            bestEir={best?.interest.toYearlyPercent()}
          />
        }
        bottomLeft={
          <Box sx={{ height: "100%", minHeight: 0 }}>
            <DeferredInterestGraph profile={profile} height="fill" />
          </Box>
      }
      bottomRight={
        <>
          {/* Sort bar: dropdown + asc/desc toggle */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <SortIcon sx={{ color: textColor, fontSize: 20 }} />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <Select
                data-walkthrough="sort-select"
                inputProps={{ "aria-label": "Sort accounts by" }}
                value={orderBy}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "name" || val === "yearlyInterest" || val === "effectiveInterest") {
                    setOrderBy(val);
                    trackSort(val);
                  }
                }}
                sx={{
                  color: textColor,
                  backgroundColor: bgColor,
                  fontSize: "0.85rem",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: `${textColor}40` },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: primaryColor },
                  "& .MuiSvgIcon-root": { color: textColor },
                }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <MenuItem
                    key={opt.value}
                    value={opt.value}
                    data-walkthrough={`sort-option-${opt.value}`}
                    sx={{ color: textColor }}
                  >
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <ToggleButtonGroup
              value={order}
              exclusive
              size="small"
              onChange={(_, v) => {
                if (!v) return;
                setOrder(v);
                trackSort(orderBy);
              }}
            >
              <ToggleButton value="asc" aria-label="Asc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
                <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />Asc
              </ToggleButton>
              <ToggleButton value="desc" aria-label="Desc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
                <ArrowDownwardIcon fontSize="small" sx={{ mr: 0.5 }} />Desc
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Card grid */}
          <Box ref={cardsRef} data-walkthrough="rate-cards" sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 2,
            pb: 1,
          }}>
            {cardsInView && sortedResults.map(([key, interest]) => (
              <DesktopRateCard
                key={key}
                interest={interest}
                isBest={interest === best}
              />
            ))}
          </Box>
        </>
      }
    />
    </>
  );
});

// ── Mobile ────────────────────────────────────────────────────────

const CurrentRatesTabMobile = memo(function CurrentRatesTabMobile({ profile }: Props) {
  const { isShortLandscape } = useMobile();
  const [mobileSort, setMobileSort] = useState<SortableColumns>("effectiveInterest");
  const [mobileOrder, setMobileOrder] = useState<"asc" | "desc">("desc");

  const results = useResults(profile);
  const best = useMemo(() => pickBestCurrentResult(results), [results]);
  const publishShareSummary = useContext(ShareSummaryContext);
  const shareSummary = useMemo(
    () => (best ? shareSummaryFromResult(best) : undefined),
    [best],
  );
  useEffect(() => {
    publishShareSummary?.(profile, shareSummary);
  }, [publishShareSummary, profile, shareSummary]);
  const [cardsRef, cardsInView] = useInView<HTMLDivElement>();

  const mobileSorted = useMemo(() => {
    return sortEntries(results, mobileSort, mobileOrder);
  }, [results, mobileSort, mobileOrder]);

  return (
    <Box component="section" aria-label="Current interest rates comparison" sx={{ maxWidth: "100%", pt: 1 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            variant="h5"
            sx={{ color: textColor, fontWeight: 600, fontSize: { xs: "1rem", sm: "1.1rem" }, minWidth: 0 }}
          >
            Best High Yield Savings Account Singapore
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: mutedColor, display: "block", mt: 0.25, fontSize: "0.7rem" }}
          >
            Compare {bankRegistry.accounts.length} accounts ·{" "}
            <Box
              component={RouterLink}
              to="/high-yield-savings-account-singapore"
              sx={{ color: primaryColor, textDecoration: "none", fontWeight: 600, display: "inline", "&:hover": { textDecoration: "underline" } }}
            >
              HYSA guide
            </Box>
          </Typography>
        </Box>
        <WatchWalkthroughButton flowId="eir" compact />
      </Box>

      <OptimizeCta
        bestBankName={best?.name}
        bestEir={best?.interest.toYearlyPercent()}
      />

      {/* Graph + asterisks together. Edge-to-edge on phones so the plot keeps
          the full viewport width; the card reserves room for its legend and
          notes and grows if they wrap, so they never spill over the sort
          controls below. A sideways phone sits above the `sm`/`md` container
          padding, so cancel those values too. */}
      <Box
        sx={{
          mb: 2.5,
          mx: isShortLandscape
            ? { xs: -1.5, sm: -4, md: -5 }
            : { xs: -1.5, sm: 0 },
        }}
      >
        <DeferredInterestGraph
          profile={profile}
          height={isShortLandscape ? "screen" : "auto"}
        />
      </Box>

      {/* Sort bar: dropdown + asc/desc toggle */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3, flexWrap: "wrap" }}>
        <SortIcon sx={{ color: textColor, fontSize: 20 }} />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            data-walkthrough="sort-select"
            inputProps={{ "aria-label": "Sort accounts by" }}
            value={mobileSort}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "name" || val === "yearlyInterest" || val === "effectiveInterest") {
                setMobileSort(val);
                trackSort(val);
              }
            }}
            sx={{
              color: textColor,
              backgroundColor: bgColor,
              fontSize: "0.85rem",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: `${textColor}40` },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: primaryColor },
              "& .MuiSvgIcon-root": { color: textColor },
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <MenuItem
                    key={opt.value}
                    value={opt.value}
                    data-walkthrough={`sort-option-${opt.value}`}
                    sx={{ color: textColor }}
                  >
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <ToggleButtonGroup
          value={mobileOrder}
          exclusive
          size="small"
          onChange={(_, v) => {
            if (!v) return;
            setMobileOrder(v);
            trackSort(mobileSort);
          }}
        >
          <ToggleButton value="asc" aria-label="Asc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
            <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />Asc
          </ToggleButton>
          <ToggleButton value="desc" aria-label="Desc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
            <ArrowDownwardIcon fontSize="small" sx={{ mr: 0.5 }} />Desc
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Cards — stacked, loaded when they approach the viewport */}
      <Box
        ref={cardsRef}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          width: "100%",
          overflow: "hidden",
          minHeight: cardsInView ? undefined : 320,
        }}
      >
        {cardsInView && mobileSorted.map(([key, interest]) => (
          <MobileRateCard
            key={key}
            interest={interest}
            isBest={interest === best}
          />
        ))}
      </Box>
    </Box>
  );
});

// ── Rate cards ────────────────────────────────────────────────────

interface RateCardProps {
  interest: ResultProp;
  /** True when this card is the current best non-age-gated result. */
  isBest: boolean;
}

/**
 * One desktop rate card.
 *
 * `memo` is effective here because `getRateResult()` returns the same
 * ResultProp object while the profile fields the rate depends on are
 * unchanged: editing Age or Salary no longer re-renders every bank card.
 */
const DesktopRateCard = memo(function DesktopRateCard({
  interest,
  isBest,
}: RateCardProps) {
  return (
    <Card
      data-walkthrough={isBest ? "rate-card-best" : undefined}
      sx={{
        backgroundColor: bgColor,
        border: `1px solid ${textColor}10`,
        borderRadius: 2,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transform: "scale(0.99)",
        transition: "transform 0.15s ease",
        "&:hover": { transform: "scale(1)", boxShadow: `0 4px 20px ${primaryColor}20` },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={interest.path}
        onMouseEnter={() => prefetchRoute(interest.path)}
        onPointerDown={() => prefetchRoute(interest.path)}
        sx={{
          p: 2,
          pb: interest.remarks ? 1 : 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        {/* Bank name + current/future label */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", mb: 0.5 }}>
          <BankLogo bankSlug={interest.slug} size={26} />
          <Typography component="h2" sx={{ color: textColor, fontWeight: 600, fontSize: "0.95rem" }}>
            {interest.label}
          </Typography>
          <BankTierBadge mas={bankRegistry.getInstitutionForAccount(interest.slug)?.mas} nested />
          {interest.isFuture && (
            <Chip
              label="Future"
              size="small"
              variant="outlined"
              sx={{ height: 18, fontSize: "0.6rem", color: primaryColor, borderColor: `${primaryColor}60`, "& .MuiChip-label": { px: 0.75 } }}
            />
          )}
        </Box>

        {/* Factor chips — single row with dynamic overflow */}
        {(bankRegistry.getAccount(interest.slug)?.factors ?? []).length > 0 && (
          <ChipRow factors={bankRegistry.getAccount(interest.slug)?.factors ?? []} />
        )}

        {/* EIR large, or the age prompt when the profile has no age */}
        <Box sx={{ mt: "auto", textAlign: "center", width: "100%" }}>
          {interest.needsAge ? (
            <>
              <Typography
                data-walkthrough={isBest ? "rate-eir-best" : undefined}
                sx={{ color: primaryColor, fontSize: "1.4rem", fontWeight: 700, lineHeight: 1.2 }}
              >
                Set age
              </Typography>
              <Typography sx={{ color: mutedColor, fontSize: "0.75rem" }}>
                to compare
              </Typography>
            </>
          ) : (
            <>
              <Typography
                data-walkthrough={isBest ? "rate-eir-best" : undefined}
                sx={{ color: primaryColor, fontSize: "2rem", fontWeight: 700, lineHeight: 1.2 }}
              >
                {(interest.interest.toYearlyPercent() ?? 0).toFixed(2)}%
              </Typography>
              <Typography sx={{ color: mutedColor, fontSize: "0.75rem" }}>
                EIR
              </Typography>
            </>
          )}
        </Box>

        {/* Yearly interest */}
        {!interest.needsAge && (
          <Typography
            data-walkthrough={isBest ? "rate-yearly-best" : undefined}
            sx={{ color: textColor, fontSize: "1rem", fontWeight: 600, mt: 0.5, textAlign: "center", width: "100%" }}
          >
            ${(interest.interest.toYearly() ?? 0).toFixed(2)}/yr
          </Typography>
        )}

      </CardActionArea>

      {/* Remarks live outside the card link: they may contain their own links. */}
      {interest.remarks && (
        <Box sx={{ px: 2, pb: 2 }}>
          <Tooltip title={interest.remarks} placement="top">
            <Typography sx={{ color: mutedColor, fontSize: "0.65rem", textAlign: "center", width: "100%", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
              {interest.remarks}
            </Typography>
          </Tooltip>
        </Box>
      )}
    </Card>

  );
});

/** Mobile card variant: compact horizontal layout with an external link. */
const MobileRateCard = memo(function MobileRateCard({
  interest,
  isBest,
}: RateCardProps) {
  return (
    <Card
      data-walkthrough={isBest ? "rate-card-best" : undefined}
      sx={{
        backgroundColor: bgColor,
        border: "1px solid rgba(255,255,255,0.08)",
        overflow: "hidden",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "stretch", minWidth: 0 }}>
        <CardActionArea
          component={RouterLink}
          to={interest.path}
          onMouseEnter={() => prefetchRoute(interest.path)}
          onPointerDown={() => prefetchRoute(interest.path)}
          sx={{ flex: 1, minWidth: 0, display: "block" }}
        >
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", mb: 0.25 }}>
              <BankLogo bankSlug={interest.slug} size={22} />
              <Typography component="h2" variant="subtitle1" sx={{ color: textColor, fontWeight: 600, fontSize: "0.9rem" }}>
                {interest.label}
              </Typography>
              <BankTierBadge mas={bankRegistry.getInstitutionForAccount(interest.slug)?.mas} nested />
              {interest.isFuture && (
                <Chip
                  label="Future"
                  size="small"
                  variant="outlined"
                  sx={{ height: 18, fontSize: "0.6rem", color: primaryColor, borderColor: `${primaryColor}60`, "& .MuiChip-label": { px: 0.75 } }}
                />
              )}
            </Box>
            {(bankRegistry.getAccount(interest.slug)?.factors ?? []).length > 0 && (
              <ChipRow factors={bankRegistry.getAccount(interest.slug)?.factors ?? []} />
            )}
            {interest.needsAge ? (
              <Typography sx={{ color: primaryColor, fontWeight: 700, fontSize: "0.95rem", py: 0.75 }}>
                Set age to compare
              </Typography>
            ) : (
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: textColor, opacity: 0.6, fontSize: "0.7rem" }}>
                    Yearly Interest
                  </Typography>
                  <Typography
                    data-walkthrough={isBest ? "rate-yearly-best" : undefined}
                    variant="body2"
                    sx={{ color: textColor, fontWeight: 600, fontSize: "1rem" }}
                  >
                    ${(interest.interest.toYearly() ?? 0).toFixed(2)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: textColor, opacity: 0.6, fontSize: "0.7rem" }}>
                    EIR
                  </Typography>
                  <Typography
                    data-walkthrough={isBest ? "rate-eir-best" : undefined}
                    variant="body2"
                    sx={{ color: textColor, fontWeight: 600, fontSize: "1.1rem" }}
                  >
                    {(interest.interest.toYearlyPercent() ?? 0).toFixed(2)}%
                  </Typography>
                </Box>
              </Box>
            )}
          </CardContent>
        </CardActionArea>
        {interest.url && (
          <Box sx={{ display: "flex", alignItems: "center", pr: 0.5 }}>
            <Tooltip title="Visit official website" placement="left">
              <IconButton
                component="a"
                href={interest.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  track("account_opened", { slug: interest.slug });
                  track("outbound_bank_click", { slug: interest.slug });
                }}
                size="small"
                aria-label={`Visit the ${interest.name} website`}
                sx={{ color: primaryColor }}
              >
                <LanguageIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>
    </Card>

  );
});

export default CurrentRatesTab;

// ── Chart loading placeholder ──────────────────────────────────────

/** Reserves the chart's box so the lazy chunk cannot shift the layout. */
const ChartFallback = ({ height }: { height: number | string }) => (
  <Box
    aria-hidden="true"
    sx={{
      height,
      width: "100%",
      borderRadius: 2,
      backgroundColor: surfaceColor,
      border: `1px solid ${textColor}10`,
    }}
  />
);

/**
 * Mount the chart one task after the rest of the route has painted.
 *
 * The LCP element is the Optimize CTA above the chart. Letting the lazy chart
 * chunk download, parse and render during the first commit makes it compete
 * with that paint for both bandwidth and main thread, so the fallback is
 * committed first and the chart is requested immediately afterwards.
 */
const DeferredInterestGraph = ({
  profile,
  height,
}: {
  profile: Profile;
  height: number | "fill" | "auto" | "screen";
}) => {
  const [ready, setReady] = useState(false);
  const [containerRef, inView] = useInView<HTMLDivElement>({ threshold: 0.5 });

  useEffect(() => {
    if (!inView) return;
    // Let the interaction/scroll paint finish before the chart chunk and its
    // main-thread work begin. The mount is a transition so a keystroke can
    // interrupt the chart's first render instead of waiting behind it.
    const id = window.setTimeout(() => {
      startTransition(() => setReady(true));
    }, 0);
    return () => window.clearTimeout(id);
  }, [inView]);

  // "auto" keeps the chart at its intended 460px plot height while letting
  // the legend/notes grow the card naturally, so nothing overlaps the
  // controls below. The wrapper has no height of its own: the card defines
  // the frame once mounted, and the loading placeholder only reserves the
  // plot while the chunk downloads.
  //
  // "screen" sizes the card to one dynamic viewport height. Landscape phones
  // are shorter than the 460px plot, so the plot flexes down to whatever the
  // legend and notes leave instead of overflowing the screen.
  const isAuto = height === "auto";
  const isScreen = height === "screen";
  const chartHeight: number | "fill" | "screen" = isScreen
    ? "screen"
    : isAuto
      ? 460
      : height;
  const fallbackHeight = isScreen
    ? "calc(100dvh - var(--app-bottom-inset, 0px))"
    : isAuto
      ? chartHeight
      : height === "fill"
        ? "100%"
        : height;

  return (
    <Box
      ref={containerRef}
      sx={
        isScreen
          ? { width: "100%" }
          : isAuto
            ? { width: "100%" }
            : { height: fallbackHeight, width: "100%" }
      }
    >
      {ready ? (
        <Suspense fallback={<ChartFallback height={fallbackHeight} />}>
          <InterestGraph profile={profile} height={chartHeight} />
        </Suspense>
      ) : (
        <ChartFallback height={fallbackHeight} />
      )}
    </Box>
  );
};

// ── ChipRow component ──────────────────────────────────────────────

/** Single-row chip display with dynamic overflow detection.
 *
 *  Overflow is measured from a ResizeObserver callback, which runs after the
 *  browser has already laid the row out. The previous implementation measured
 *  synchronously in `useLayoutEffect` for every card on first paint, which
 *  forced a fresh layout each time (and was the page's main forced-reflow
 *  source). Widths are cached per label so chips hidden behind "+N" can be
 *  restored when the row gets wider.
 */
function ChipRow({ factors }: { factors: readonly string[] }) {
  const [visibleCount, setVisibleCount] = useState(factors.length);
  const chipRowRef = useRef<HTMLDivElement>(null);
  const chipWidthsRef = useRef(new Map<string, number>());

  useEffect(() => {
    const container = chipRowRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;

      // Refresh the widths of chips that are currently mounted. Hidden chips
      // keep their last measured width so they can reappear after a resize.
      container
        .querySelectorAll<HTMLElement>("[data-factor-chip]")
        .forEach((chip) => {
          const label = chip.dataset.factorChip;
          if (label) chipWidthsRef.current.set(label, chip.offsetWidth);
        });

      const widths = factors.map((f) => chipWidthsRef.current.get(f) ?? 0);
      if (widths.some((width) => width <= 0)) return;

      const gap = 4; // MUI spacing: gap:0.5 = 0.5 × 8px = 4px
      const overflowBadgeWidth = 44; // "+N" chip width + gap
      const totalWidth =
        widths.reduce((sum, width) => sum + width, 0) +
        gap * Math.max(0, widths.length - 1);

      let nextCount = factors.length;
      if (totalWidth > containerWidth) {
        // Reserve room for the "+N" badge: chip0, gap, chip1, …, gap, badge.
        let usedWidth = 0;
        let count = 0;
        for (let i = 0; i < widths.length; i++) {
          const widthIfAdded = (count === 0 ? 0 : gap) + widths[i];
          if (usedWidth + widthIfAdded + gap + overflowBadgeWidth > containerWidth) {
            break;
          }
          usedWidth += widthIfAdded;
          count++;
        }
        nextCount = Math.max(1, count);
      }

      setVisibleCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    // An observer always delivers an initial notification after layout, so the
    // first measurement is free of forced reflow.
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [factors]);

  const showCount = Math.min(visibleCount, factors.length);
  const visible = factors.slice(0, showCount);
  const overflow = factors.slice(showCount);

  return (
    <Box
      ref={chipRowRef}
      sx={{
        display: "flex",
        flexWrap: "nowrap",
        gap: 0.5,
        mb: 1,
        width: "100%",
        overflow: "hidden",
      }}
    >
      {visible.map((f) => (
        <Chip
          key={f}
          data-factor-chip={f}
          label={f}
          size="small"
          variant="outlined"
          sx={{ ...FACTOR_CHIP_SX, flexShrink: 0 }}
        />
      ))}
      {overflow.length > 0 && (
        <Tooltip title={overflow.join(", ")} placement="top">
          <Chip
            label={`+${overflow.length}`}
            size="small"
            variant="outlined"
            sx={{
              color: primaryColor,
              borderColor: `${primaryColor}60`,
              fontSize: "0.6rem",
              height: 20,
              fontWeight: 600,
              flexShrink: 0,
              "& .MuiChip-label": { px: 0.75 },
            }}
          />
        </Tooltip>
      )}
    </Box>
  );
}

// ── Shared helpers ─────────────────────────────────────────────────

/** Best currently-effective result, used by the Optimize CTA. */
function pickBestCurrentResult(
  results: Record<string, ResultProp>,
): ResultProp | null {
  let best: ResultProp | null = null;

  for (const result of Object.values(results)) {
    if (result.isFuture || result.needsAge) continue;
    if (!best) {
      best = result;
      continue;
    }

    const eir = result.interest.toYearlyPercent();
    const bestEir = best.interest.toYearlyPercent();
    if (
      eir > bestEir + 1e-9 ||
      (Math.abs(eir - bestEir) <= 1e-9 &&
        result.interest.toYearly() > best.interest.toYearly() + 1e-9)
    ) {
      best = result;
    }
  }

  return best;
}

function useResults(profile: Profile): Record<string, ResultProp> {
  return useMemo(() => {
    const map: Record<string, ResultProp> = {};
    for (const account of bankRegistry.accounts) {
      for (const node of deriveRateNodes(
        account.slug,
        account.name,
        account.history,
      )) {
        map[node.key] = getRateResult(node, account, profile);
      }
    }
    return map;
  }, [profile]);
}

function sortEntries(
  results: Record<string, ResultProp>,
  sortBy: SortableColumns | undefined,
  sortOrder: "asc" | "desc",
): [string, ResultProp][] {
  const entries = Object.entries(results);
  const compare = (a: [string, ResultProp], b: [string, ResultProp]) => {
    let cmp = 0;
    switch (sortBy) {
      case "name":
        cmp = a[1].name.localeCompare(b[1].name);
        if (cmp === 0) {
          // Keep the current rate above its announced future rates.
          if (a[1].isFuture !== b[1].isFuture) {
            cmp = a[1].isFuture ? 1 : -1;
          } else {
            cmp = a[1].lastUpdated.localeCompare(b[1].lastUpdated);
          }
        }
        break;
      case "yearlyInterest":
        cmp = a[1].interest.toYearly() - b[1].interest.toYearly();
        break;
      case "effectiveInterest":
        cmp = a[1].interest.toYearlyPercent() - b[1].interest.toYearlyPercent();
        break;
    }
    return sortOrder === "asc" ? cmp : -cmp;
  };

  // Accounts that need an age are kept out of the ranking and always last.
  const ranked = entries.filter(([, result]) => !result.needsAge).sort(compare);
  const unranked = entries.filter(([, result]) => result.needsAge).sort(compare);
  return [...ranked, ...unranked];
}
