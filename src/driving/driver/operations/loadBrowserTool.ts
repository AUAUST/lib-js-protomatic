import { createToolLoader } from "#driving/driver/operations/createToolLoader.ts";
import type { BrowserTool } from "#driving/driver/types";

export function loadBrowserTool(): BrowserTool {
  const load = createToolLoader();

  const { parseArgs } = load("playwright-core/lib/tools/cli-client/program");

  const { tools } = load("playwright-core/lib/coreBundle");

  return {
    parseArgs,
    resolveCLIConfigForCLI: tools.resolveCLIConfigForCLI,
    run(parameters) {
      process.argv = [...process.argv.slice(0, 2), ...parameters];

      load("./playwright-cli.js");
    },
  };
}
