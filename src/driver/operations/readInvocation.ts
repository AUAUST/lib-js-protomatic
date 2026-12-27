import type { BrowserTool, Invocation } from "#driver/types";

const starting = new Set(["open", "attach"]);

/**
 * Reads parameters as the browser tool will. Those it refuses start no session,
 * and it reports them itself once run.
 */
export async function readInvocation(
  tool: BrowserTool,
  parameters: readonly string[],
): Promise<Invocation> {
  try {
    const parsed = tool.parseArgs(parameters);

    const [command] = parsed._;

    const { help, h, json, version, v } = parsed;

    if (command === undefined || !starting.has(command) || help || h) {
      return {
        isIntroduction: command === undefined && !json && !version && !v,
        initScripts: null,
      };
    }

    const { browser } = await tool.resolveCLIConfigForCLI("", "default", {
      ...parsed,
    });

    return { isIntroduction: false, initScripts: browser.initScript ?? [] };
  } catch {
    return { isIntroduction: false, initScripts: null };
  }
}
