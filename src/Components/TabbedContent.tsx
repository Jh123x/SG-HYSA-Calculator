import { startTransition, useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation, useOutletContext } from "react-router";
import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { ErrorBoundary } from "./ErrorBoundary";
import { FormInputs } from "./Inputs";
import {
  ShareSummaryContext,
  type ShareSummaryPublisher,
} from "./ShareSummaryContext";
import { primaryColor, TOGGLE_SX } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { prefetchRoute } from "@/data/prefetch";
import type {Profile} from "@/types/profile";
import type { ShareSummary } from "@/logic/shareSummary";

/** Single source of truth for tab labels — kept concise for mobile screen widths */
const TAB_LABELS = {
  current: "Current Rates",
  history: "History",
  compare: "Compare",
} as const;

type CalculatorTab = keyof typeof TAB_LABELS;

const TAB_PATHS: Record<CalculatorTab, string> = {
  current: "/",
  history: "/history",
  compare: "/compare",
};

/** Resolve the active tab from the route, defaulting to the calculator. */
const tabFromPath = (pathname: string): CalculatorTab => {
  if (pathname === "/history") return "history";
  if (pathname === "/compare") return "compare";
  return "current";
};

/** Toggle button styling with heavier text and responsive sizing for tab navigation. */
const TAB_TOGGLE_SX = {
  ...TOGGLE_SX,
  fontWeight: 500,
  fontSize: { xs: "0.8rem", sm: "0.9rem" },
  px: { xs: 1.5, sm: 2 },
  transition: "all 0.2s ease",
  "&.Mui-selected": {
    color: "#fff",
    backgroundColor: primaryColor,
    fontWeight: 600,
  },
  "&.Mui-selected:hover": {
    backgroundColor: primaryColor,
    opacity: 0.85,
  },
};

interface LayoutContext {
  currProfile: Profile;
  setCurrProfile: (p: Profile) => void;
  pendingUrlProfile: Profile | null;
  onAcceptShared: () => void;
  onRejectShared: () => void;
}

/**
 * Tabbed content — early split: Mobile and Desktop are completely separate
 * component trees for clarity and maintainability.
 */
interface PublishedShareSummary {
  profile: Profile;
  summary?: ShareSummary;
}

interface TabbedContentWithSummaryProps {
  ctx: LayoutContext;
  shareSummary?: ShareSummary;
  publishShareSummary: ShareSummaryPublisher;
}

export const TabbedContent = () => {
  const ctx = useOutletContext<LayoutContext>();
  const { isMobile } = useMobile();
  // The rate page (lazy chunk) publishes the computed result here; the input
  // bar (entry chunk) reads it. The profile tag prevents sharing a summary
  // from an earlier keystroke.
  const [published, setPublished] = useState<PublishedShareSummary | null>(
    null,
  );
  const publishShareSummary = useCallback<ShareSummaryPublisher>(
    (profile, summary) => setPublished({ profile, summary }),
    [],
  );
  const shareSummary =
    published !== null && published.profile === ctx.currProfile
      ? published.summary
      : undefined;

  // The calculator tabs are the most likely next navigation. Warm all three
  // chunks as soon as the shell mounts so a tap on an inactive tab does not
  // have to wait for a cold download (touch devices never hover).
  useEffect(() => {
    prefetchRoute("/");
    prefetchRoute("/history");
    prefetchRoute("/compare");
  }, []);

  if (isMobile) {
    return (
      <TabbedContentMobile
        ctx={ctx}
        shareSummary={shareSummary}
        publishShareSummary={publishShareSummary}
      />
    );
  }
  return (
    <TabbedContentDesktop
      ctx={ctx}
      shareSummary={shareSummary}
      publishShareSummary={publishShareSummary}
    />
  );
};

interface CalculatorTabsProps {
  activeTab: CalculatorTab;
  onChange: (tab: CalculatorTab) => void;
}

/** Shared three-tab switcher used by both layout trees. */
const CalculatorTabs = ({ activeTab, onChange }: CalculatorTabsProps) => (
  <ToggleButtonGroup
    value={activeTab}
    exclusive
    onChange={(_event, value) => {
      if (value) onChange(value as CalculatorTab);
    }}
    size="small"
  >
    <ToggleButton
      value="current"
      sx={TAB_TOGGLE_SX}
      onMouseEnter={() => prefetchRoute("/")}
      onPointerDown={() => prefetchRoute("/")}
    >
      {TAB_LABELS.current}
    </ToggleButton>
    <ToggleButton
      value="history"
      data-walkthrough="nav-history"
      sx={TAB_TOGGLE_SX}
      onMouseEnter={() => prefetchRoute("/history")}
      onPointerDown={() => prefetchRoute("/history")}
    >
      {TAB_LABELS.history}
    </ToggleButton>
    <ToggleButton
      value="compare"
      data-walkthrough="nav-compare"
      sx={TAB_TOGGLE_SX}
      onMouseEnter={() => prefetchRoute("/compare")}
      onPointerDown={() => prefetchRoute("/compare")}
    >
      {TAB_LABELS.compare}
    </ToggleButton>
  </ToggleButtonGroup>
);

// ── Desktop: inputs (natural height) → content fills viewport ──

const TabbedContentDesktop = ({
  ctx,
  shareSummary,
  publishShareSummary,
}: TabbedContentWithSummaryProps) => {
  const { currProfile, setCurrProfile, pendingUrlProfile, onAcceptShared, onRejectShared } = ctx;
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = tabFromPath(location.pathname);
  const changeTab = useCallback(
    (tab: CalculatorTab) => {
      startTransition(() => navigate(TAB_PATHS[tab]));
    },
    [navigate],
  );

  const toggleGroup = (
    <CalculatorTabs activeTab={activeTab} onChange={changeTab} />
  );


  return (
    <Box
      component="section"
      aria-label="Savings calculator"
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Inputs — natural height, no internal scroll */}
      <Box
        sx={{
          flexShrink: 0,
          pt: 2.5,
          pb: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <ErrorBoundary>
          <FormInputs
            currProfile={currProfile}
            setCurrProfile={setCurrProfile}
            pendingUrlProfile={pendingUrlProfile}
            onAcceptShared={onAcceptShared}
            onRejectShared={onRejectShared}
            shareSummary={shareSummary}
            leftChildren={toggleGroup}
          />
        </ErrorBoundary>
      </Box>

      {/* Content — fills remaining viewport, pages distribute via flex */}
      <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <ErrorBoundary>
          <ShareSummaryContext.Provider value={publishShareSummary}>
            <Outlet />
          </ShareSummaryContext.Provider>
        </ErrorBoundary>
      </Box>
    </Box>
  );
};

// ── Mobile: single continuous flow, no compartments ──────────────

const TabbedContentMobile = ({
  ctx,
  shareSummary,
  publishShareSummary,
}: TabbedContentWithSummaryProps) => {
  const { currProfile, setCurrProfile, pendingUrlProfile, onAcceptShared, onRejectShared } = ctx;
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = tabFromPath(location.pathname);
  const changeTab = useCallback(
    (tab: CalculatorTab) => {
      startTransition(() => navigate(TAB_PATHS[tab]));
    },
    [navigate],
  );

  return (
    <Box component="section" aria-label="Savings calculator" sx={{ pt: 2.5 }}>
      {/* Inputs — natural flow */}
      <ErrorBoundary>
        <FormInputs
          currProfile={currProfile}
          setCurrProfile={setCurrProfile}
          pendingUrlProfile={pendingUrlProfile}
          onAcceptShared={onAcceptShared}
          onRejectShared={onRejectShared}
          shareSummary={shareSummary}
        />
      </ErrorBoundary>

      {/* Toggle buttons */}
      <Box sx={{ display: "flex", justifyContent: "flex-start", mt: 2, mb: 1.5 }}>
        {/* React 19 transition-aware Suspense keeps the current page visible
            while the lazy route chunk loads instead of flashing a spinner. */}
        <CalculatorTabs activeTab={activeTab} onChange={changeTab} />
      </Box>

      {/* Content — natural flow, no internal scroll */}
      <ErrorBoundary>
        <ShareSummaryContext.Provider value={publishShareSummary}>
          <Outlet />
        </ShareSummaryContext.Provider>
      </ErrorBoundary>
    </Box>
  );
};
