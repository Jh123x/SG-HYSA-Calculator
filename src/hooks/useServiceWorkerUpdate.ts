import { useCallback, useEffect, useState } from "react";
import { reloadPage } from "@/logic/pageReload";
import {
  activateServiceWorkerUpdate,
  onServiceWorkerUpdate,
} from "@/logic/registerServiceWorker";

/**
 * Tracks a downloaded-but-waiting service worker and reloads the app once it
 * takes control. Only fires in production (the dev server has no SW).
 */
export function useServiceWorkerUpdate(): {
  updateAvailable: boolean;
  applyUpdate: () => void;
} {
  const [ready, setReady] = useState(false);

  useEffect(() => onServiceWorkerUpdate(() => setReady(true)), []);

  const applyUpdate = useCallback(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      reloadPage();
      return;
    }

    const reload = () => reloadPage();
    navigator.serviceWorker.addEventListener("controllerchange", reload, {
      once: true,
    });
    activateServiceWorkerUpdate();

    // If the browser never emits `controllerchange` (for example because the
    // waiting worker disappeared), reload anyway instead of leaving a dead
    // button on screen.
    window.setTimeout(reload, 3000);
  }, []);

  return { updateAvailable: ready, applyUpdate };
}
