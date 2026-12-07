import { useEffect, useState } from "react";

/**
 * True when the page is running as an installed app (Android/desktop PWA
 * window or iOS "Add to Home Screen"), false in a normal browser tab.
 */
export function isInstalledApp(): boolean {
  if (typeof window === "undefined") return false;

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia(
      "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)",
    ).matches
  ) {
    return true;
  }

  return (
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * Reactive installed-app detection.
 *
 * The display mode can change without a reload (for example when a desktop
 * PWA is installed while the tab is open), and iOS only exposes
 * `navigator.standalone`, so both signals are watched.
 */
export function useInstalledApp(): boolean {
  const [installed, setInstalled] = useState(isInstalledApp);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const update = () => setInstalled(isInstalledApp());
    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia(
            "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)",
          )
        : null;

    media?.addEventListener?.("change", update);
    window.addEventListener("appinstalled", update);
    return () => {
      media?.removeEventListener?.("change", update);
      window.removeEventListener("appinstalled", update);
    };
  }, []);

  return installed;
}
