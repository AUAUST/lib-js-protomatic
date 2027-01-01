import type { ViteDevServer } from "vite";

import { filter, flatMap, toDeduplicated } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { isOwn } from "#serving/plugin/utils/isOwn.ts";

/**
 * The files of the project its server has run to draw its pages, in a browser or
 * on the server itself. Those a module only watches, such as all a style sheet
 * is made from, have no id of their own.
 */
export function drawingFiles({
  environments,
}: ViteDevServer): readonly string[] {
  return toDeduplicated(
    filter(
      flatMap(values(environments), ({ moduleGraph }) => {
        return flatMap([...moduleGraph.idToModuleMap.values()], ({ file }) => {
          return file ?? [];
        });
      }),
      isOwn,
    ),
  );
}
