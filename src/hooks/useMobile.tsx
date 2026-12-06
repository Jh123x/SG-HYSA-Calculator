import { createContext, useContext, type ReactNode } from "react";
import { useMediaQuery } from "@mui/material";

/**
 * Centralized mobile detection.
 *
 * isMobile  — viewport ≤900px (architectural: stacked layouts, cards instead of tables)
 * isCompact — viewport ≤600px (cosmetic: icon vs text, reduced margins, dot indicators)
 * isShortLandscape — landscape viewport whose height cannot fit a desktop-sized
 *   chart (phones turned sideways, or a very short window)
 */
interface MobileCtx {
  isMobile: boolean;
  isCompact: boolean;
  isShortLandscape: boolean;
}

const MobileContext = createContext<MobileCtx>({
  isMobile: false,
  isCompact: false,
  isShortLandscape: false,
});

/**
 * Provide centralized mobile detection to the component tree.
 * Place this as high as possible (e.g. wrapping <App />) so every
 * descendant can call useMobile() instead of useMediaQuery directly.
 */
export function MobileProvider({ children }: { children: ReactNode }) {
  // Width alone misclassifies large phones once they are turned sideways
  // (a 932px-wide iPhone would take the desktop layout). Treat a short,
  // touch-first landscape viewport as mobile too.
  const isNarrow = useMediaQuery("(max-width:900px)");
  const isTouchLandscape = useMediaQuery(
    "(orientation: landscape) and (max-height: 500px) and (pointer: coarse)",
  );
  const isMobile = isNarrow || isTouchLandscape;
  // `isCompact` is cosmetic, but a sideways phone still needs the mobile
  // chart treatment: edge-to-edge card, smaller legend and touch hint.
  const isCompact = useMediaQuery("(max-width:600px)") || isTouchLandscape;
  // 500px leaves room for a phone's browser chrome while still excluding
  // desktop windows (1024×768 and up) from the compact chart treatment.
  const isShortLandscape = useMediaQuery(
    "(orientation: landscape) and (max-height: 500px)",
  );

  return (
    <MobileContext.Provider
      value={{ isMobile, isCompact, isShortLandscape }}
    >
      {children}
    </MobileContext.Provider>
  );
}

/** Read mobile flags from context. Fails fast if used outside MobileProvider. */
export function useMobile(): MobileCtx {
  const ctx = useContext(MobileContext);
  if (!ctx) {
    throw new Error("useMobile must be used within a <MobileProvider>");
  }
  return ctx;
}
