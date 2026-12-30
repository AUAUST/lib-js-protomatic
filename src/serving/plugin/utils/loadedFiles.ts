import type { ViteDevServer } from "vite";

import { filter } from "@auaust/toolkit/array";

import { isOwn } from "#serving/plugin/utils/isOwn.ts";

/**
 * The files of the project the pages of its server have loaded.
 */
export function loadedFiles({
  environments: { client },
}: ViteDevServer): readonly string[] {
  return filter([...client.moduleGraph.fileToModulesMap.keys()], isOwn);
}
