import { fileURLToPath } from "node:url";
import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";
import { parse as parseYaml } from "yaml";

/**
 * Compile the generated walkthrough timelines (YAML) to plain JS objects at
 * build/dev time. This keeps YAML as the human-readable source format without
 * shipping a YAML parser to the browser.
 */
const walkthroughYamlPlugin = () => ({
  name: "walkthrough-yaml",
  enforce: "pre",
  transform(code, id) {
    const [file] = id.split("?");
    if (!/[/\\]walkthrough[/\\]timelines[/\\][^/\\]+\.ya?ml$/.test(file)) {
      return null;
    }
    return {
      code: `export default ${JSON.stringify(parseYaml(code))};`,
      map: null,
    };
  },
});

/**
 * Keep the static HTML shell's year-sensitive SEO copy in sync with the year
 * the app runs in. `index.html` uses `%CURRENT_YEAR%`; React rewrites the same
 * tags with `CURRENT_YEAR` from `src/seo/site.ts` after hydration.
 */
const injectCurrentYear = () => {
  const year = String(new Date().getFullYear());
  return {
    name: "inject-current-year",
    transformIndexHtml(html) {
      return html.replaceAll("%CURRENT_YEAR%", year);
    },
  };
};

/**
 * Vite injects the entry module into <head>. Module scripts are deferred, but
 * some SEO/performance audits still classify a head script as render-blocking.
 * Move it to the end of <body> so the HTML parser can paint the static shell
 * first; the module's execution order is unchanged.
 */
const moveEntryScriptToBody = () => ({
  name: "move-entry-script-to-body",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      const entryScript =
        /<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/;
      const match = html.match(entryScript);
      if (!match) return html;
      const deferred = match[0].replace(
        '<script type="module"',
        '<script type="module" defer',
      );
      return html
        .replace(match[0], "")
        .replace("</body>", `        ${deferred}\n    </body>`);
    },
  },
});

/**
 * Open Graph cards are absolute URLs, so a Netlify deploy preview must point
 * them at the preview domain; the production cards do not exist until the PR
 * is merged. Canonical links stay on SITE_URL (see src/seo/site.ts).
 *
 * Netlify sets NETLIFY=true and DEPLOY_PRIME_URL for every build. Local builds
 * and unit tests leave the value empty and fall back to the production origin.
 */
const ogOrigin = (() => {
  if (!process.env.NETLIFY) return "";
  const value =
    process.env.VITE_OG_ORIGIN || process.env.DEPLOY_PRIME_URL || "";
  return value.trim().replace(/\/+$/, "");
})();

export default defineConfig({
  define: {
    "import.meta.env.VITE_OG_ORIGIN": JSON.stringify(ogOrigin),
  },
  plugins: [
    injectCurrentYear(),
    walkthroughYamlPlugin(),
    react(),
    moveEntryScriptToBody(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    outDir: "build", // CRA's default build output
    // Read by scripts/prerender-seo.mjs to preload each route's lazy chunk
    // from its prerendered HTML instead of waiting for the entry to run first.
    manifest: true,
  },
  test: {
    globals: true, // Optional: if you want global APIs like describe, test, etc.
    environment: "jsdom",
    // Reuse the jsdom environment per worker instead of building it for every
    // one of the ~100 test files, which was ~30% of the suite's runtime.
    // Per-file isolation is kept. jsdom makes `location` unforgeable in this
    // pool, so code that reloads goes through `@/logic/pageReload` to stay
    // observable from tests.
    pool: "vmThreads",
    // Harness worktrees live under .dsh/; they carry their own src/ trees and
    // must not be discovered as duplicate tests.
    exclude: [...configDefaults.exclude, "**/.dsh/**"],
    setupFiles: [
      './vitest.setup.ts'
    ]
  },
});
