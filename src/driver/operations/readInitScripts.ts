import type { BrowserTool } from "#driver/types";

const starting = new Set(["open", "attach"]);

/**
 * Reads the project's own scripts for the pages of the session the parameters
 * start, `null` when they start none. Those the browser tool refuses start no
 * session, and it reports them itself once run.
 */
export async function readInitScripts(
  tool: BrowserTool,
  parameters: readonly string[],
): Promise<readonly string[] | null> {
  try {
    const parsed = tool.parseArgs(parameters);

    const [command] = parsed._;

    const { help, h, version, v } = parsed;

    if (
      command === undefined ||
      !starting.has(command) ||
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

    return browser.initScript ?? [];
  } catch {
    return null;
  }
}
