import { keepLayerOut } from "#driver/operations/keepLayerOut.ts";
import { loadBrowserTool } from "#driver/operations/loadBrowserTool.ts";
import { readInitFiles } from "#driver/operations/readInitFiles.ts";

/**
 * Hands the process to the browser tool, which outlives the call: its output,
 * signals and exit code stay its own.
 */
export async function driveBrowser(
  parameters: readonly string[],
): Promise<void> {
  const tool = loadBrowserTool();

  const initFiles = await readInitFiles(tool, parameters);

  if (initFiles) {
    await keepLayerOut(initFiles);
  }

  tool.run(parameters);
}
