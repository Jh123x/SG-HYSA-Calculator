import { useEffect } from "react";
import { ADS_ENABLED } from "./config";
import { loadAdsense } from "./adsense";
import { useAdFree } from "./AdFreeProvider";

export interface AdsBootstrapProps {
    /** Build-time switch, overridable in tests. */
    enabled?: boolean;
    /** Injectable for tests; defaults to the real AdSense loader. */
    load?: () => void;
}

/**
 * Invisible bootstrap that loads Google Ads only when all of these hold:
 *
 * 1. ads are enabled for this build (`VITE_ADS_ENABLED !== "false"`),
 * 2. the Firebase ad-free lookup has settled, and
 * 3. the signed-in account does not have the ad-free flag.
 *
 * Keeping this in a component (rather than an inline script in index.html)
 * is what prevents a flagged supporter from seeing ads flash before the
 * Firebase lookup finishes.
 */
export function AdsBootstrap({
    enabled = ADS_ENABLED,
    load = loadAdsense,
}: AdsBootstrapProps) {
    const { status, adFree } = useAdFree();

    useEffect(() => {
        if (!enabled || status !== "ready" || adFree) return;
        load();
    }, [enabled, status, adFree, load]);

    return null;
}
