import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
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

export default defineConfig({
  plugins: [walkthroughYamlPlugin(), react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    outDir: "build", // CRA's default build output
  },
  test: {
    globals: true, // Optional: if you want global APIs like describe, test, etc.
    environment: "jsdom",
    setupFiles: [
      './vitest.setup.ts'
    ]
  },
});
