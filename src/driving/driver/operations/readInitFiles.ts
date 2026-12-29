import { includes } from "@auaust/toolkit/array";

import { startingCommands } from "#driving/driver/constants";
import type { BrowserTool, InitFiles } from "#driving/driver/types";

/**
 * Reads the project's own files for the pages of the session the parameters
 * start, `null` when they start none. Those the browser tool refuses start no
 * session, and it reports them itself once run.
 */
export async function readInitFiles(
  tool: BrowserTool,
  parameters: readonly string[],
): Promise<InitFiles | null> {
  try {
    const parsed = tool.parseArgs(parameters);

    const [command] = parsed._;

    const { help, h, version, v } = parsed;

    if (
      command === undefined ||
      !includes(startingCommands, command) ||
      help ||
      h ||
      version ||
      v
    ) {
      return null;
    }

    const { browser } = await tool.resolveCLIConfigForCLI("", "default", {
      ...parsed,
    });

    return { scripts: browser.initScript ?? [], pages: browser.initPage ?? [] };
  } catch {
    return null;
  }
}
