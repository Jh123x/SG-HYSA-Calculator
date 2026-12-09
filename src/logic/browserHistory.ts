/**
 * History helpers that keep the calculator's URL writes out of analytics.
 *
 * The GTM container in `index.html` enables GA4 enhanced measurement with
 * history events, so every `history.replaceState` call wrapped by GTM can emit
 * a `page_view`. The calculator mirrors profile inputs into the URL for
 * shareable links, and those values must not be sent to Google Analytics.
 *
 * `index.html` captures the native `replaceState` before the GTM snippet runs.
 * The same reference strips profile params from a shared link before GTM
 * loads, and `replaceUrl` prefers it for subsequent profile writes, so the
 * address bar updates without generating a page view. Route navigation
 * continues to use React Router's `pushState` and is tracked normally.
 */

/**
 * Replace the current history entry without triggering analytics history
 * listeners. Falls back to `history.replaceState` when the native reference is
 * unavailable (for example in tests or if the inline script was stripped).
 */
export function replaceUrl(url: string): void {
    const nativeReplaceState = window.__hysaNativeReplaceState;
    if (nativeReplaceState) {
        nativeReplaceState(null, "", url);
        return;
    }
    window.history.replaceState(null, "", url);
}
