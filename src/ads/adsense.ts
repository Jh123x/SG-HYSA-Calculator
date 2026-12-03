import { ADSENSE_CLIENT, ADS_ENABLED } from "./config";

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
    if (
        !ADS_ENABLED ||
        document.querySelector("script[data-hysa-adsense]")
    ) {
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
 * Load the Google AdSense / Auto Ads script.
 *
 * Only `AdsBootstrap` calls this, and only after the ad-free flag has settled.
 * The script is requested after the load event and an idle callback so it
 * does not compete with the calculator's first paint.
 */
export function loadAdsense(): void {
    if (!ADS_ENABLED || loadRequested) return;
    if (typeof window === "undefined" || typeof document === "undefined") {
        return;
    }
    loadRequested = true;

    const start = () => {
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
    };

    if (document.readyState === "complete") {
        start();
    } else {
        window.addEventListener("load", start, { once: true });
    }
}
