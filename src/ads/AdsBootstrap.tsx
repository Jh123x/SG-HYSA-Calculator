import { useEffect } from "react";
import { loadAdsense } from "./adsense";
import { useAdFree } from "./AdFreeProvider";

export interface AdsBootstrapProps {
    /** Injectable for tests; defaults to the real AdSense loader. */
    load?: () => void;
}

/**
 * Invisible bootstrap that loads Google Ads only when:
 *
 * 1. the Firebase ad-free lookup has settled, and
 * 2. the signed-in account does not have the ad-free flag.
 *
 * Keeping this in a component (rather than an inline script in index.html)
 * is what prevents a flagged supporter from seeing ads flash before the
 * Firebase lookup finishes.
 */
export function AdsBootstrap({ load = loadAdsense }: AdsBootstrapProps) {
    const { status, adFree } = useAdFree();

    useEffect(() => {
        if (status !== "ready" || adFree) return;
        load();
    }, [status, adFree, load]);

    return null;
}
