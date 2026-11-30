import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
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
