/**
 * Register the production service worker.
 *
 * Dev keeps no service worker so HMR and fresh source are never served from a
 * stale cache. Registration failures (private mode, unsupported browser) are
 * non-fatal: the calculator still works as a normal website.
 *
 * When a new build installs while the app is open, the waiting worker is
 * announced through `onServiceWorkerUpdate` so the installed app can offer a
 * one-tap reload instead of silently keeping the old bundle in memory.
 */

type UpdateListener = (registration: ServiceWorkerRegistration) => void;

let registration: ServiceWorkerRegistration | null = null;
let waitingRegistration: ServiceWorkerRegistration | null = null;
const updateListeners = new Set<UpdateListener>();

export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }
  if (!import.meta.env.PROD) return;

  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker.register("/sw.js")
        .then((registered) => {
          registration = registered;

          const announce = () => {
            // The first install also reports an installed worker, but there
            // is no old page to update; only announce when a controller exists.
            if (registered.waiting && navigator.serviceWorker.controller) {
              waitingRegistration = registered;
              for (const listener of updateListeners) listener(registered);
            }
          };

          announce();
          registered.addEventListener("updatefound", () => {
            const installing = registered.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed") announce();
            });
          });

          // Best effort: keep the cached app shell around under storage
          // pressure. Browsers may decline without user interaction.
          void navigator.storage?.persist?.().catch(() => {});
        })
        .catch(() => {
          // Offline support is an enhancement; never block the app on it.
        });
    },
    { once: true },
  );
}

/** Subscribe to "a newer version has downloaded and is waiting" events. */
export function onServiceWorkerUpdate(listener: UpdateListener): () => void {
  updateListeners.add(listener);
  // A waiting worker may have been found before this component mounted.
  if (waitingRegistration) listener(waitingRegistration);
  return () => updateListeners.delete(listener);
}

/**
 * Tell the waiting service worker to take over. The caller reloads on the
 * resulting `controllerchange` event.
 */
export function activateServiceWorkerUpdate(): void {
  registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
}
