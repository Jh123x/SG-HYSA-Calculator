import { useEffect, useMemo, useState } from "react";
import { Box, Button, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import InstallMobileIcon from "@mui/icons-material/InstallMobile";
import IosShareIcon from "@mui/icons-material/IosShare";
import { useMobile } from "@/hooks/useMobile";
import { useInstalledApp } from "@/hooks/useInstalledApp";
import { INSTALL_DISMISSED_KEY } from "@/consts/keys";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";

/**
 * Chrome/Android install event. It is not part of the DOM lib yet, and it is
 * only dispatched once the browser considers the app installable.
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissal(): void {
  try {
    localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
  } catch {
    // Private mode may reject writes; the in-memory state still hides it.
  }
}

function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** Only Safari on iOS can add a website to the home screen. */
function isIOSSafari(): boolean {
  if (!isIOSDevice()) return false;
  return !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
}

/**
 * Mobile-only install affordance.
 *
 * Android/Chrome fires `beforeinstallprompt`, so the banner can trigger the
 * native install sheet. iOS has no programmatic prompt, so the banner explains
 * the Share → Add to Home Screen flow instead. It only renders on phones,
 * never inside an already-installed app, and stays dismissed once closed.
 */
export const InstallAppPrompt = () => {
  const { isMobile } = useMobile();
  const installed = useInstalledApp();
  const ios = useMemo(isIOSDevice, []);
  const iosSafari = useMemo(isIOSSafari, []);
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const canShow = isMobile && !installed;

  useEffect(() => {
    if (!canShow || wasDismissed()) return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      if (wasDismissed()) return;
      setPromptEvent(event as BeforeInstallPromptEvent);
      setVisible(true);
    };
    // The app may be installed from here or from the browser menu; either
    // way the banner should disappear immediately.
    const onInstalled = () => {
      setPromptEvent(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    // iOS never fires the event, so offer the manual instructions after the
    // page has settled rather than interrupting the first paint.
    const timer = ios
      ? window.setTimeout(() => {
          if (!wasDismissed()) setVisible(true);
        }, 3000)
      : undefined;

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [canShow, ios]);

  if (!canShow || !visible) return null;

  const dismiss = () => {
    rememberDismissal();
    setPromptEvent(null);
    setVisible(false);
  };

  const install = async () => {
    if (!promptEvent) return;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setPromptEvent(null);
      if (choice.outcome === "accepted") {
        setVisible(false);
      } else {
        dismiss();
      }
    } catch {
      dismiss();
    }
  };

  return (
    <Box
      component="aside"
      aria-label="Install HYSA Calculator"
      sx={{
        position: "fixed",
        left: 8,
        right: 8,
        bottom: "calc(8px + env(safe-area-inset-bottom))",
        zIndex: (theme) => theme.zIndex.modal - 1,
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
        <InstallMobileIcon sx={{ color: primaryColor, fontSize: 20 }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{ color: textColor, fontSize: "0.78rem", fontWeight: 600 }}
        >
          Install HYSA Calculator
        </Typography>
        <Typography
          sx={{ color: mutedColor, fontSize: "0.68rem", lineHeight: 1.35 }}
        >
          {ios
            ? iosSafari
              ? "Tap Share, then Add to Home Screen."
              : "Open this page in Safari to add it to your home screen."
            : "Add it to your home screen for one-tap access."}
        </Typography>
      </Box>
      {iosSafari ? (
        <IosShareIcon
          aria-hidden="true"
          sx={{ color: primaryColor, fontSize: 20, flexShrink: 0 }}
        />
      ) : !ios ? (
        <Button
          size="small"
          variant="contained"
          onClick={install}
          disabled={!promptEvent}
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
          }}
        >
          Install
        </Button>
      ) : null}
      <IconButton
        aria-label="Dismiss install prompt"
        onClick={dismiss}
        size="small"
        sx={{ color: mutedColor, flexShrink: 0 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};
