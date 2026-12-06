import { Box, Button, Typography } from "@mui/material";
import CloudOffOutlinedIcon from "@mui/icons-material/CloudOffOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useInstalledApp } from "@/hooks/useInstalledApp";
import { useMobile } from "@/hooks/useMobile";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useServiceWorkerUpdate } from "@/hooks/useServiceWorkerUpdate";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import { INSTALLED_NAV_HEIGHT } from "./InstalledAppNav";

/**
 * App status toast.
 *
 * The offline state (the app shell and latest rates keep working from the
 * service-worker cache) is shown only in the installed app. The update prompt
 * is shown everywhere: a waiting service worker otherwise leaves an open tab
 * on the old bundle until it is closed.
 */
export const PwaStatusBanner = () => {
  const installed = useInstalledApp();
  const { isMobile } = useMobile();
  const online = useOnlineStatus();
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();

  if (!installed && !updateAvailable) return null;
  if (installed && online && !updateAvailable) return null;

  const showUpdate = updateAvailable;
  const title = showUpdate ? "Update ready" : "You're offline";
  const message = showUpdate
    ? "Reload to use the latest rates."
    : "Showing the rates saved on this device.";
  const aboveAppNav = installed && isMobile;

  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        position: "fixed",
        left: 8,
        right: 8,
        bottom: aboveAppNav
          ? `calc(${INSTALLED_NAV_HEIGHT}px + 8px + env(safe-area-inset-bottom))`
          : "calc(8px + env(safe-area-inset-bottom))",
        zIndex: (theme) => theme.zIndex.appBar + 1,
        display: "flex",
        alignItems: "center",
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: 2,
        border: `1px solid ${borderColor}`,
        backgroundColor: `${surfaceColor}f2`,
        backdropFilter: "blur(16px)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: "10px",
          backgroundColor: `${primaryColor}1f`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {showUpdate ? (
          <RefreshIcon sx={{ color: primaryColor, fontSize: 20 }} />
        ) : (
          <CloudOffOutlinedIcon sx={{ color: primaryColor, fontSize: 20 }} />
        )}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{ color: textColor, fontSize: "0.78rem", fontWeight: 600 }}
        >
          {title}
        </Typography>
        <Typography
          sx={{ color: mutedColor, fontSize: "0.68rem", lineHeight: 1.35 }}
        >
          {message}
        </Typography>
      </Box>
      {showUpdate && (
        <Button
          size="small"
          variant="contained"
          onClick={applyUpdate}
          startIcon={<RefreshIcon />}
          sx={{
            flexShrink: 0,
            minWidth: 0,
            px: 1.25,
            py: 0.25,
            fontSize: "0.72rem",
            fontWeight: 600,
            textTransform: "none",
            backgroundColor: primaryColor,
            "&:hover": { backgroundColor: primaryColor, opacity: 0.9 },
            "& .MuiButton-startIcon": { mr: 0.5 },
          }}
        >
          Reload
        </Button>
      )}
    </Box>
  );
};
