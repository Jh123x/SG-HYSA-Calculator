import { useState, useMemo, useRef, useLayoutEffect } from "react";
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
import { primaryColor, mutedColor, bgColor, textColor, TOGGLE_SX, FACTOR_CHIP_SX } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import type {Profile} from "@/types/profile";
import { bankRegistry } from "@/banks";
import { formatRemarks } from "@/logic/bankFormatter";
import { deriveRateNodes } from "@/logic/history";
import { BankTierBadge } from "@/Components/BankTierBadge";
import { BankLogo } from "@/Components/BankLogo";
import { InterestGraph } from "@/Components/InterestGraph";
import { ThreePanelLayout } from "@/Components/ThreePanelLayout";
import { OptimizeCta } from "@/Components/OptimizeCta";
import { WatchWalkthroughButton } from "@/Components/WatchWalkthroughButton";
import { useSeo } from "@/seo/useSeo";
import { HOME_TITLE, HOME_DESCRIPTION } from "@/seo/site";
import { buildHomeStructuredData } from "@/seo/accounts";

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

/**
 * Current Rates tab:
 * - Desktop: side-by-side graph + sortable table
 * - Mobile: stacked graph → sort bar with asc/desc → cards
 */
export const CurrentRatesTab = ({ profile }: Props) => {
  const { isMobile } = useMobile();
  const structuredData = useMemo(() => buildHomeStructuredData(), []);
  useSeo({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    structuredData,
  });

  return isMobile ? (
    <CurrentRatesTabMobile profile={profile} />
  ) : (
    <CurrentRatesTabDesktop profile={profile} />
  );
};

// ── Desktop ───────────────────────────────────────────────────────

const CurrentRatesTabDesktop = ({ profile }: Props) => {
  const [orderBy, setOrderBy] = useState<SortableColumns>("effectiveInterest");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const results = useResults(profile);
  const best = useMemo(() => pickBestCurrentResult(results), [results]);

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
          <Box sx={{ height: "40vh", minHeight: 0 }}>
            <InterestGraph
            profile={profile}
            height="fill"
          />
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
              onChange={(_, v) => v && setOrder(v)}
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
          <Box data-walkthrough="rate-cards" sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 2,
            pb: 1,
          }}>
            {sortedResults.map(([key, interest]) => (
              <Card key={key} data-walkthrough={interest === best ? "rate-card-best" : undefined} sx={{
                backgroundColor: bgColor,
                border: `1px solid ${textColor}10`,
                borderRadius: 2,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transform: "scale(0.99)",
                transition: "transform 0.15s ease",
                "&:hover": { transform: "scale(1)", boxShadow: `0 4px 20px ${primaryColor}20` },
              }}>
                <CardActionArea
                  component={RouterLink}
                  to={interest.path}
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
                          data-walkthrough={interest === best ? "rate-eir-best" : undefined}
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
                          data-walkthrough={interest === best ? "rate-eir-best" : undefined}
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
                      data-walkthrough={interest === best ? "rate-yearly-best" : undefined}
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
            ))}
          </Box>
        </>
      }
    />
    </>
  );
};

// ── Mobile ────────────────────────────────────────────────────────

const CurrentRatesTabMobile = ({ profile }: Props) => {
  const [mobileSort, setMobileSort] = useState<SortableColumns>("effectiveInterest");
  const [mobileOrder, setMobileOrder] = useState<"asc" | "desc">("desc");

  const results = useResults(profile);
  const best = useMemo(() => pickBestCurrentResult(results), [results]);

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
          the full viewport width; overlay notes keep their own padding. */}
      <Box sx={{ mb: 2.5, mx: { xs: -1.5, sm: 0 } }}>
        <InterestGraph profile={profile} height={460} />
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
          onChange={(_, v) => v && setMobileOrder(v)}
        >
          <ToggleButton value="asc" aria-label="Asc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
            <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />Asc
          </ToggleButton>
          <ToggleButton value="desc" aria-label="Desc sort" sx={{ ...TOGGLE_SX, px: 1, "&.Mui-selected:hover": { opacity: 0.85 } }}>
            <ArrowDownwardIcon fontSize="small" sx={{ mr: 0.5 }} />Desc
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Cards — stacked */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, width: "100%", overflow: "hidden" }}>
        {mobileSorted.map(([key, interest]) => (
          <Card
            key={key}
            data-walkthrough={interest === best ? "rate-card-best" : undefined}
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
                          data-walkthrough={interest === best ? "rate-yearly-best" : undefined}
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
                          data-walkthrough={interest === best ? "rate-eir-best" : undefined}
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
        ))}
      </Box>
    </Box>
  );
};

export default CurrentRatesTab;

// ── ChipRow component ──────────────────────────────────────────────

/** Single-row chip display with dynamic overflow detection.
 *  Renders all chips, measures available width via useLayoutEffect,
 *  and shows a "+N" badge with Tooltip for any overflow. */
function ChipRow({ factors }: { factors: readonly string[] }) {
  const [visibleCount, setVisibleCount] = useState(factors.length);
  const chipRowRef = useRef<HTMLDivElement>(null);
  const measuredRef = useRef(false);

  useLayoutEffect(() => {
    const container = chipRowRef.current;
    if (!container) return;

    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    const containerWidth = container.getBoundingClientRect().width;
    const gap = 4; // MUI spacing: gap:0.5 = 0.5 × 8px = 4px
    const overflowBadgeWidth = 44; // "+N" chip width + gap

    // First pass: measure total width of all chips
    let totalChipsWidth = 0;
    const chipWidths: number[] = [];
    for (let i = 0; i < children.length; i++) {
      chipWidths.push(children[i].getBoundingClientRect().width);
      if (i > 0) totalChipsWidth += gap;
      totalChipsWidth += chipWidths[i];
    }

    // If all chips fit, show all
    if (totalChipsWidth <= containerWidth) {
      if (visibleCount !== factors.length) {
        setVisibleCount(factors.length);
      }
      measuredRef.current = true;
      return;
    }

    // Otherwise, find how many full chips fit, reserving space for +N badge
    // Rendered layout: chip0, gap, chip1, gap, ..., chipN, gap, +N badge
    let usedWidth = 0;
    let count = 0;
    for (let i = 0; i < children.length; i++) {
      const chipWidth = chipWidths[i];
      const widthIfAdded = (count === 0 ? 0 : gap) + chipWidth;
      // After adding this chip, check: chips + gap + badge fits?
      if (usedWidth + widthIfAdded + gap + overflowBadgeWidth > containerWidth) break;
      usedWidth += widthIfAdded;
      count++;
    }

    // Ensure at least 1 chip is shown
    const newCount = Math.max(1, Math.min(count, factors.length));
    if (newCount !== visibleCount) {
      setVisibleCount(newCount);
    }
    measuredRef.current = true;
  }, [factors.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Guard: if we haven't measured yet, render all chips (measurement pass)
  const showCount = measuredRef.current ? visibleCount : factors.length;
  const visible = factors.slice(0, showCount);
  const overflow = factors.slice(showCount);

  return (
    <Box
      ref={chipRowRef}
      sx={{ display: "flex", flexWrap: "nowrap", gap: 0.5, mb: 1, width: "100%" }}
    >
      {visible.map((f) => (
        <Chip
          key={f}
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
    const ageUnknown = profile.Age <= 0;
    for (const account of bankRegistry.accounts) {
      const ageDependent = account.isAgeDependent;
      for (const node of deriveRateNodes(
        account.slug,
        account.name,
        account.history,
      )) {
        map[node.key] = {
          interest: node.interestFn(profile),
          url: account.url,
          remarks: formatRemarks(account.description),
          lastUpdated: node.effectiveDate,
          slug: account.slug,
          path: bankRegistry.getAccountPath(account.slug) ?? "/",
          name: node.name,
          label: node.label,
          isFuture: node.isFuture,
          needsAge: ageUnknown && ageDependent,
        };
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
