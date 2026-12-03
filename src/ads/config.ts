/**
 * AdSense publisher settings.
 *
 * There is deliberately no on/off flag in JavaScript. Ads are attempted for
 * every visitor unless the account's Firebase ad-free flag is set. To stop
 * ads for everyone, remove <AdsBootstrap /> from src/index.tsx or pause the
 * ad unit in the AdSense dashboard.
 */
export const ADSENSE_CLIENT =
    import.meta.env.VITE_ADSENSE_CLIENT ?? "ca-pub-1199924535485592";
