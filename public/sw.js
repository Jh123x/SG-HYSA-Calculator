/*
 * Service worker for the installable PWA.
 *
 * Navigation is network-first so a deploy is picked up immediately; the last
 * successful response is cached for offline use. Fingerprinted static assets
 * are cache-first because their URLs change with every build. Third-party
 * requests (ads, analytics) and large walkthrough media are left untouched.
 */
const CACHE_NAME = "hysa-shell-v2";
// Replaced with the build's hashed JS/CSS files by scripts/inject-sw-assets.mjs.
const BUILD_ASSETS = []; // injected at build time
const MATCH_OPTIONS = { ignoreVary: true };
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/pwa-192.png",
  "/icons/pwa-512.png",
  "/icons/pwa-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/logo.svg",
  "/favicon.ico",
  ...BUILD_ASSETS,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => {
        // First install: activate immediately so the app works offline right
        // away. Updates wait until the page offers a reload (see the message
        // handler below), so an open session is never swapped underneath the
        // reader.
        if (!self.registration.active) return self.skipWaiting();
      }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function cacheNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (
      (await cache.match(request, MATCH_OPTIONS)) ||
      (await cache.match("/", MATCH_OPTIONS)) ||
      Response.error()
    );
  }
}

async function cacheAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, MATCH_OPTIONS);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(cacheNavigation(request));
    return;
  }

  // Walkthrough audio/video is large and not needed to boot the app; cache
  // every other same-origin GET (scripts, styles, icons, manifest, images).
  if (request.destination === "audio" || request.destination === "video") {
    return;
  }

  event.respondWith(cacheAsset(request));
});
