import { Link as RouterLink, useLocation } from "react-router";
import { Box, Typography } from "@mui/material";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import ShowChartOutlinedIcon from "@mui/icons-material/ShowChartOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import QuestionMarkOutlinedIcon from "@mui/icons-material/QuestionMarkOutlined";
import { useInstalledApp } from "@/hooks/useInstalledApp";
import { useMobile } from "@/hooks/useMobile";
import { prefetchRoute } from "@/data/prefetch";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";

/** Reserved space at the bottom of the installed app's content. */
export const INSTALLED_NAV_HEIGHT = 56;

interface AppNavItem {
  path: string;
  label: string;
  icon: typeof SavingsOutlinedIcon;
  isActive: (pathname: string) => boolean;
}

const APP_NAV: AppNavItem[] = [
  {
    path: "/",
    label: "Rates",
    icon: SavingsOutlinedIcon,
    isActive: (pathname) =>
      pathname === "/" || pathname.startsWith("/bank/"),
  },
  {
    path: "/history",
    label: "History",
    icon: ShowChartOutlinedIcon,
    isActive: (pathname) => pathname === "/history",
  },
  {
    path: "/optimize",
    label: "Optimize",
    icon: TrendingUpIcon,
    isActive: (pathname) => pathname === "/optimize",
  },
  {
    path: "/faq",
    label: "FAQs",
    icon: QuestionMarkOutlinedIcon,
    isActive: (pathname) => pathname === "/faq",
  },
];

/**
 * Thumb-reach tab bar shown only when the app is installed on a phone.
 *
 * The regular header scrolls away with the page, so an installed app gets a
 * persistent bottom navigation instead — the standard mobile-app pattern.
 */
export const InstalledAppNav = () => {
  const { isMobile } = useMobile();
  const installed = useInstalledApp();
  const { pathname } = useLocation();

  if (!isMobile || !installed) return null;

  return (
    <Box
      component="nav"
      aria-label="App navigation"
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        display: "flex",
        alignItems: "stretch",
        boxSizing: "border-box",
        minHeight: `calc(${INSTALLED_NAV_HEIGHT}px + env(safe-area-inset-bottom))`,
        pt: 0.5,
        pb: "calc(4px + env(safe-area-inset-bottom))",
        pl: "env(safe-area-inset-left)",
        pr: "env(safe-area-inset-right)",
        backgroundColor: `${surfaceColor}e6`,
        backdropFilter: "blur(18px)",
        borderTop: `1px solid ${borderColor}`,
      }}
    >
      {APP_NAV.map(({ path, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Box
            key={path}
            component={RouterLink}
            to={path}
            onPointerDown={() => prefetchRoute(path)}
            aria-current={active ? "page" : undefined}
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.25,
              py: 0.5,
              color: active ? primaryColor : mutedColor,
              textDecoration: "none",
              borderRadius: 1.5,
              position: "relative",
              "&:hover": { color: active ? primaryColor : textColor },
              "&::before": active
                ? {
                    content: '""',
                    position: "absolute",
                    top: -4,
                    width: 24,
                    height: 2,
                    borderRadius: 1,
                    backgroundColor: primaryColor,
                  }
                : undefined,
            }}
          >
            <Icon sx={{ fontSize: 21 }} />
            <Typography
              component="span"
              sx={{
                fontSize: "0.64rem",
                fontWeight: active ? 700 : 500,
                lineHeight: 1.1,
              }}
            >
              {label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};
