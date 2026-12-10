/**
 * Reload the app.
 *
 * Production code goes through this instead of calling
 * `window.location.reload()` directly because jsdom exposes `location` — and
 * `location.reload` — as unforgeable properties. Stubbing either one throws
 * under the `vmThreads` pool that `vite.config.mjs` uses to keep the test
 * suite fast, so a component that needs to observe a reload depends on this
 * module and mocks it instead.
 */
export function reloadPage(): void {
  window.location.reload();
}
