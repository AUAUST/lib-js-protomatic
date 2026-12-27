import { keepLayerOut } from "#driver/operations/keepLayerOut.ts";
import { loadBrowserTool } from "#driver/operations/loadBrowserTool.ts";
import { readInitScripts } from "#driver/operations/readInitScripts.ts";

/**
 * Hands the process to the browser tool, which outlives the call: its output,
 * signals and exit code stay its own.
 */
export async function driveBrowser(
  parameters: readonly string[],
): Promise<void> {
  const tool = loadBrowserTool();

  const initScripts = await readInitScripts(tool, parameters);

  if (initScripts) {
    await keepLayerOut(initScripts);
  }

  tool.run(parameters);
}
