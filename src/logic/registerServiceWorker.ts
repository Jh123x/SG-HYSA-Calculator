/**
 * Register the production service worker.
 *
 * Dev keeps no service worker so HMR and fresh source are never served from a
 * stale cache. Registration failures (private mode, unsupported browser) are
 * non-fatal: the calculator still works as a normal website.
 */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }
  if (!import.meta.env.PROD) return;

  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Offline support is an enhancement; never block the app on it.
      });
    },
    { once: true },
  );
}
