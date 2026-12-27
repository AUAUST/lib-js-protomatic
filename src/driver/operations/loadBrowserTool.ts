import { createRequire } from "node:module";

import type { BrowserTool } from "#driver/types";

export function loadBrowserTool(): BrowserTool {
  const load = createRequire(
    createRequire(import.meta.url).resolve("@playwright/cli/package.json"),
  );

  const { parseArgs } = load("playwright-core/lib/tools/cli-client/program");

  const { tools } = load("playwright-core/lib/coreBundle");

  return {
    parseArgs,
    resolveCLIConfigForCLI: tools.resolveCLIConfigForCLI,
    run: () => load("./playwright-cli.js"),
  };
}
