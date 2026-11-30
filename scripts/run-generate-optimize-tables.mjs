#!/usr/bin/env node
/**
 * Bootstrap for `scripts/generate-optimize-tables.ts`.
 *
 * Node's built-in TypeScript stripping cannot resolve this repo's
 * extensionless ESM imports, so load the generator through Vite's SSR
 * module loader (Vite is already a devDependency and understands the
 * project's TS/Vite resolution).
 */

import { createServer } from "vite";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await createServer({
  root,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true },
});

try {
  const module = await server.ssrLoadModule(
    "/scripts/generate-optimize-tables.ts",
  );
  module.main();
} finally {
  await server.close();
}
