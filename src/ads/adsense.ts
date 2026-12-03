import { ADSENSE_CLIENT } from "./config";

let loadRequested = false;

const addPreconnect = () => {
    if (document.querySelector("link[data-hysa-adsense]")) return;
    const preconnect = document.createElement("link");
    preconnect.rel = "preconnect";
    preconnect.href = "https://pagead2.googlesyndication.com";
    preconnect.crossOrigin = "anonymous";
    preconnect.setAttribute("data-hysa-adsense", "");
    document.head.appendChild(preconnect);
};

const inject = () => {
    if (document.querySelector("script[data-hysa-adsense]")) {
        return;
    }

    addPreconnect();

    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        ADSENSE_CLIENT,
    )}`;
    script.setAttribute("data-hysa-adsense", "");
    document.head.appendChild(script);
};

/**
 * Wait until the browser has reported an LCP candidate (or a safety timeout).
 *
 * `load` frequently fires while the app is still rendering the route, so the
 * previous "load + idle" gate let the ~220 kB AdSense bundle compete with the
 * LCP paint for both bandwidth and the main thread. Observing LCP guarantees
 * the largest above-the-fold element has painted before ad code is requested.
 */
const afterLcp = (callback: () => void) => {
    let called = false;
    const finish = () => {
        if (called) return;
        called = true;
        callback();
    };

    if (typeof PerformanceObserver === "function") {
        try {
            const observer = new PerformanceObserver((list) => {
                if (list.getEntries().length === 0) return;
                observer.disconnect();
                finish();
            });
            // A buffered entry is delivered immediately when LCP already
            // happened, so this also works for late callers.
            observer.observe({ type: "largest-contentful-paint", buffered: true });
        } catch {
            // Unsupported entry type: fall through to the timeout.
        }
    }

    // Background tabs may never report an LCP; ads must still load.
    window.setTimeout(finish, 3000);
};

/**
 * Load the Google AdSense / Auto Ads script.
 *
 * Only `AdsBootstrap` calls this, and only after the ad-free flag has settled.
 * The script is requested after the load event, the first LCP paint and an
 * idle callback so it never competes with the calculator's first paint.
 */
export function loadAdsense(): void {
    if (loadRequested) return;
    if (typeof window === "undefined" || typeof document === "undefined") {
        return;
    }
    loadRequested = true;

    const start = () => {
        afterLcp(() => {
            const requestIdle = (
                window as Window & {
                    requestIdleCallback?: (
                        callback: () => void,
                        options?: { timeout: number },
                    ) => number;
                }
            ).requestIdleCallback;

            if (typeof requestIdle === "function") {
                requestIdle(inject, { timeout: 3000 });
            } else {
                window.setTimeout(inject, 1500);
            }
        });
    };

    if (document.readyState === "complete") {
        start();
    } else {
        window.addEventListener("load", start, { once: true });
    }
}
