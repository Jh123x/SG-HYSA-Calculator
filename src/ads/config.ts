/**
 * Google Ads switch.
 *
 * Ads are on by default. Set `VITE_ADS_ENABLED=false` in the build
 * environment to turn Google Ads off completely; no AdSense script is
 * injected in that build.
 *
 * This is deliberately a build-time flag: the site is static, and turning ads
 * off should not depend on a runtime request or a mutable client setting.
 */
const requested = import.meta.env.VITE_ADS_ENABLED;

export const ADS_ENABLED = requested !== "false";

/** AdSense publisher id. Override with VITE_ADSENSE_CLIENT if needed. */
export const ADSENSE_CLIENT =
    import.meta.env.VITE_ADSENSE_CLIENT ?? "ca-pub-1199924535485592";
