import { createRequire } from "node:module";

/**
 * Loads and resolves as the browser tool itself does.
 */
export function createToolLoader(): NodeJS.Require {
  return createRequire(
    createRequire(import.meta.url).resolve("@playwright/cli/package.json"),
  );
}
