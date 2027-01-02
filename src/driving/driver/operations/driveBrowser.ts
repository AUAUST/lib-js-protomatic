import { includes, join, some } from "@auaust/toolkit/array";

import {
  layerOption,
  startingCommands,
  tryOption,
} from "#driving/driver/constants";
import { loadBrowserTool } from "#driving/driver/operations/loadBrowserTool.ts";
import { markPages } from "#driving/driver/operations/markPages.ts";
import { readInitFiles } from "#driving/driver/operations/readInitFiles.ts";
import { takeLayerOption } from "#driving/driver/operations/takeLayerOption.ts";

/**
 * Hands the process to the browser tool, which outlives the call: its output,
 * signals and exit code stay its own. The layer stays out of the pages of a
 * session, whole or but for what the pages declare, unless asked for as it starts.
 *
 * @throws {Error} When it is asked for in a session already started, or both ways.
 */
export async function driveBrowser(given: readonly string[]): Promise<void> {
  const { parameters, option } = takeLayerOption(given);

  const isStarting = some(parameters, (parameter) => {
    return includes(startingCommands, parameter);
  });

  if (option !== null && !isStarting) {
    throw new Error(
      `${option} goes with ${join(startingCommands, " or ")}: the pages of a session hold the layer, or not, from its start`,
    );
  }

  const tool = loadBrowserTool();

  const initFiles = await readInitFiles(tool, parameters);

  if (initFiles && option !== layerOption) {
    await markPages(
      initFiles,
      option === tryOption ? "markTrying" : "markDriven",
    );
  }

  tool.run(parameters);
}
