import { useEffect, useMemo } from "react";
import { Outlet } from "react-router";
import { Container, GlobalStyles, Box } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { Header } from "./Components/Header";
import { Footer } from "./Components/Footer";
import { InstallAppPrompt } from "./Components/InstallAppPrompt";
import { ErrorBoundary } from "./Components/ErrorBoundary";
import { bgColor, theme } from "./consts/theme";
import { useMobile } from "./hooks/useMobile";
import type {Profile} from "./types/profile";

export interface LayoutContext {
  currProfile: Profile;
  setCurrProfile: (p: Profile) => void;
  pendingUrlProfile: Profile | null;
  onAcceptShared: () => void;
  onRejectShared: () => void;
}

interface LayoutProps extends LayoutContext {}

/**
 * Layout:
 *   Desktop: Header + scrollable content + Footer, filling viewport (sticky header/footer)
 *   Mobile:  Normal document flow — Header and Footer scroll with content
 */
export const Layout = ({
  currProfile,
  setCurrProfile,
  pendingUrlProfile,
  onAcceptShared,
  onRejectShared,
}: LayoutProps) => {
  const { isMobile } = useMobile();

  // Desktop: strict viewport lock — no scrollbars at body or Box level.
  // Tabbed pages fill exactly 100dvh (internal scrollbars in BottomPanels);
  // document pages (FAQ) scroll through `main overflow: auto` alone.
  const bodyOverflow = isMobile ? "auto" : "hidden";
  const rootHeight = isMobile ? "auto" : "100%";
  const rootOverflow = isMobile ? "visible" : "hidden";

  const boxHeight = isMobile ? "auto" : "100dvh";
  const boxOverflow = isMobile ? "visible" : "hidden";

  const mainOverflow = isMobile ? "visible" : "auto";
  const mainFlex = isMobile ? undefined : 1;
  const mainMinHeight = isMobile ? undefined : 0;

  // Emotion serialises this object on every render, and the layout re-renders
  // on every profile keystroke. The values only change when the breakpoint
  // does, so build the style object once per layout mode.
  const globalStyles = useMemo(
    () => ({
      body: {
        backgroundColor: bgColor,
        margin: "0px",
        padding: "0px",
        height: rootHeight,
        width: "100%",
        overflow: bodyOverflow,
      },
      "#root": {
        height: rootHeight,
        ...(rootOverflow ? { overflow: rootOverflow } : {}),
      },
    }),
    [rootHeight, bodyOverflow, rootOverflow],
  );

  // `overflow: hidden` still allows *programmatic* scrolling. Anything that
  // scrolls the document (scrollIntoView, focus handling, an ad slot padding
  // <body>) shifts the whole shell up and clips the header away, and the user
  // cannot scroll it back. Keep the locked document pinned to the top.
  useEffect(() => {
    if (isMobile) return;
    // Reset without reading `window.scrollY`: a layout read at this point
    // forces a synchronous reflow right after React's initial DOM mutation.
    const pinDocument = () => window.scrollTo(0, 0);
    window.addEventListener("scroll", pinDocument, { passive: true });
    pinDocument();
    return () => window.removeEventListener("scroll", pinDocument);
  }, [isMobile]);

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles styles={globalStyles} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: boxHeight,
          overflow: boxOverflow,
        }}
      >
        <Header />
        <Box
          component="main"
          sx={{
            flex: mainFlex,
            minHeight: mainMinHeight,
            overflow: mainOverflow,
            ...(isMobile ? { maxWidth: "100vw" } : {}),
          }}
        >
          <Container
            disableGutters
            sx={{
              px: { xs: 1.5, sm: 4, md: 5 },
              py: { xs: 0, sm: 1 },
              height: "100%",
              maxWidth: "100% !important",
            }}
          >
            <ErrorBoundary>
              <div style={{ width: "100%", height: "100%" }}>
                <Outlet
                  context={{
                    currProfile,
                    setCurrProfile,
                    pendingUrlProfile,
                    onAcceptShared,
                    onRejectShared,
                  }}
                />
              </div>
            </ErrorBoundary>
          </Container>
        </Box>
        <Footer />
        <InstallAppPrompt />
      </Box>
    </ThemeProvider>
  );
};
