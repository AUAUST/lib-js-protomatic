import { includes, join, some } from "@auaust/toolkit/array";

import { layerOption, startingCommands } from "#driving/driver/constants";
import { keepLayerOut } from "#driving/driver/operations/keepLayerOut.ts";
import { loadBrowserTool } from "#driving/driver/operations/loadBrowserTool.ts";
import { readInitFiles } from "#driving/driver/operations/readInitFiles.ts";
import { takeLayerOption } from "#driving/driver/utils/takeLayerOption.ts";

/**
 * Hands the process to the browser tool, which outlives the call: its output,
 * signals and exit code stay its own. The layer stays out of the pages of a
 * session, unless asked for as it starts.
 *
 * @throws {Error} When the layer is asked for in a session already started.
 */
export async function driveBrowser(given: readonly string[]): Promise<void> {
  const { parameters, hasLayer } = takeLayerOption(given);

  const isStarting = some(parameters, (parameter) => {
    return includes(startingCommands, parameter);
  });

  if (hasLayer && !isStarting) {
    throw new Error(
      `${layerOption} goes with ${join(startingCommands, " or ")}: the pages of a session hold the layer, or not, from its start`,
    );
  }

  const tool = loadBrowserTool();

  const initFiles = await readInitFiles(tool, parameters);

  if (initFiles && !hasLayer) {
    await keepLayerOut(initFiles);
  }

  tool.run(parameters);
}
