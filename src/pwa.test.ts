import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string): string => readFileSync(path, "utf8");

/**
 * Guards the install surface that lives outside React: the manifest, the
 * icons Android/iOS need, and the production service worker.
 */
describe("PWA install surface", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest")) as {
    name: string;
    short_name: string;
    start_url: string;
    scope: string;
    display: string;
    launch_handler?: { client_mode: string };
    shortcuts?: Array<{ name: string; url: string }>;
    icons: Array<{ src: string; sizes: string; purpose: string }>;
  };

  it("declares an installable manifest", () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.start_url).toBe("/");
    expect(manifest.scope).toBe("/");
    expect(manifest.display).toBe("standalone");
  });

  it("ships the icon sizes Android and iOS require", () => {
    const icons = manifest.icons.map((icon) => {
      expect(existsSync(`public${icon.src}`)).toBe(true);
      return `${icon.sizes}:${icon.purpose}`;
    });

    expect(icons).toEqual(
      expect.arrayContaining(["192x192:any", "512x512:any", "512x512:maskable"]),
    );
    expect(existsSync("public/icons/apple-touch-icon.png")).toBe(true);
  });

  it("links the manifest and iOS metadata from the document shell", () => {
    const html = read("index.html");
    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"');
    expect(html).toContain('rel="apple-touch-icon"');
    expect(html).toContain('name="apple-mobile-web-app-capable"');
    expect(html).toContain('name="apple-mobile-web-app-title"');
  });

  it("registers a service worker with a fetch handler", () => {
    const sw = read("public/sw.js");
    expect(sw).toContain('addEventListener("fetch"');
    expect(sw).toContain("const BUILD_ASSETS = []");
    expect(sw).toContain('addEventListener("message"');
    expect(sw).toContain("SKIP_WAITING");
    expect(read("src/logic/registerServiceWorker.ts")).toContain(
      'serviceWorker.register("/sw.js")',
    );
    expect(read("src/logic/registerServiceWorker.ts")).toContain(
      "navigator.storage?.persist",
    );
  });

  it("reuses the installed window and exposes FAQ as a shortcut", () => {
    expect(manifest.launch_handler?.client_mode).toBe("navigate-existing");
    expect(manifest.shortcuts?.map((shortcut) => shortcut.url)).toEqual(
      expect.arrayContaining(["/", "/history", "/optimize", "/faq"]),
    );
  });
});
