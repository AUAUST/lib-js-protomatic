import { guide } from "#driver/constants";
import { keepLayerOut } from "#driver/operations/keepLayerOut.ts";
import { loadBrowserTool } from "#driver/operations/loadBrowserTool.ts";
import { readInvocation } from "#driver/operations/readInvocation.ts";

/**
 * Runs a command of the browser tool in this process, whose arguments it reads
 * itself, so its output and exit code stay its own.
 */
export async function driveBrowser(
  parameters: readonly string[],
): Promise<void> {
  const tool = loadBrowserTool();

  const {
    isIntroduction,
    initScripts,
  } = await readInvocation(tool, parameters);

  if (isIntroduction) {
    console.log(guide);
  }

  if (initScripts) {
    await keepLayerOut(initScripts);
  }

  tool.run();
}
