/**
 * Globals shared by the static HTML shell (`index.html`) and the React app.
 *
 * The shell runs before the app bundle, so these cannot be plain imports:
 * - `__hysaNativeReplaceState` is captured before GTM wraps `replaceState`.
 * - `__hysaSharedProfile` carries profile params from a shared link after the
 *   shell strips them from the visible URL (before GTM/page_view can see them).
 */
export {};

declare global {
    interface Window {
        /** Native History API captured before GTM wraps it (see index.html). */
        __hysaNativeReplaceState?: History["replaceState"];
        /**
         * Profile fields extracted from the initial query string by the inline
         * cleanup script. An empty object means the script ran but found no
         * profile params; `undefined` means the script did not run (tests/dev),
         * in which case the app falls back to reading `location.search`.
         */
        __hysaSharedProfile?: Record<string, string>;
        /** GTM's queue. Present in production once the GTM snippet runs. */
        dataLayer?: Array<Record<string, unknown>>;
    }
}
