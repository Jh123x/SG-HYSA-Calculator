import { startTransition, useEffect } from "react";
import { Outlet, useNavigate, useLocation, useOutletContext } from "react-router";
import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { ErrorBoundary } from "./ErrorBoundary";
import { FormInputs } from "./Inputs";
import { primaryColor, TOGGLE_SX } from "@/consts/theme";
import { useMobile } from "@/hooks/useMobile";
import { prefetchRoute } from "@/data/prefetch";
import type {Profile} from "@/types/profile";

/** Single source of truth for tab labels — kept concise for mobile screen widths */
const TAB_LABELS = {
  current: "Current Rates",
  history: "History",
} as const;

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
export const TabbedContent = () => {
  const ctx = useOutletContext<LayoutContext>();
  const { isMobile } = useMobile();

  // The two calculator tabs are the most likely next navigation. Warm both
  // chunks as soon as the shell mounts so a tap on the inactive tab does not
  // have to wait for a cold download (touch devices never hover).
  useEffect(() => {
    prefetchRoute("/");
    prefetchRoute("/history");
  }, []);

  if (isMobile) {
    return <TabbedContentMobile ctx={ctx} />;
  }
  return <TabbedContentDesktop ctx={ctx} />;
};

// ── Desktop: inputs (natural height) → content fills viewport ──

const TabbedContentDesktop = ({ ctx }: { ctx: LayoutContext }) => {
  const { currProfile, setCurrProfile, pendingUrlProfile, onAcceptShared, onRejectShared } = ctx;
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.pathname === "/history" ? "history" : "current";

  const toggleGroup = (
    <ToggleButtonGroup
      value={activeTab}
      exclusive
      onChange={(_, v) => {
        if (!v) return;
        startTransition(() => navigate(v === "history" ? "/history" : "/"));
      }}
      size="small"
    >
      <ToggleButton value="current" sx={TAB_TOGGLE_SX}
        onMouseEnter={() => prefetchRoute("/")}
        onPointerDown={() => prefetchRoute("/")}
      >
        {TAB_LABELS.current}
      </ToggleButton>
      <ToggleButton value="history" data-walkthrough="nav-history" sx={TAB_TOGGLE_SX}
        onMouseEnter={() => prefetchRoute("/history")}
        onPointerDown={() => prefetchRoute("/history")}
      >
        {TAB_LABELS.history}
      </ToggleButton>
    </ToggleButtonGroup>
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
            leftChildren={toggleGroup}
          />
        </ErrorBoundary>
      </Box>

      {/* Content — fills remaining viewport, pages distribute via flex */}
      <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </Box>
    </Box>
  );
};

// ── Mobile: single continuous flow, no compartments ──────────────

const TabbedContentMobile = ({ ctx }: { ctx: LayoutContext }) => {
  const { currProfile, setCurrProfile, pendingUrlProfile, onAcceptShared, onRejectShared } = ctx;
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.pathname === "/history" ? "history" : "current";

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
        />
      </ErrorBoundary>

      {/* Toggle buttons */}
      <Box sx={{ display: "flex", justifyContent: "flex-start", mt: 2, mb: 1.5 }}>
        <ToggleButtonGroup
          value={activeTab}
          exclusive
          onChange={(_, v) => {
            if (!v) return;
            // React 19 transition-aware Suspense: keep the current page
            // visible while the lazy route chunk loads instead of flashing
            // the fallback spinner.
            startTransition(() => navigate(v === "history" ? "/history" : "/"));
          }}
          size="small"
        >
          <ToggleButton value="current" sx={TAB_TOGGLE_SX}
            onMouseEnter={() => prefetchRoute("/")}
            onPointerDown={() => prefetchRoute("/")}
          >
            {TAB_LABELS.current}
          </ToggleButton>
          <ToggleButton value="history" data-walkthrough="nav-history" sx={TAB_TOGGLE_SX}
            onMouseEnter={() => prefetchRoute("/history")}
            onPointerDown={() => prefetchRoute("/history")}
          >
            {TAB_LABELS.history}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Content — natural flow, no internal scroll */}
      <ErrorBoundary>
        <Outlet />
      </ErrorBoundary>
    </Box>
  );
};
