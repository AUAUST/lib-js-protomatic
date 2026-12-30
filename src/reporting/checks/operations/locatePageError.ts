import { SourceMap } from "node:module";

import type { ViteDevServer } from "vite";

import { map as toolkitMap } from "@auaust/toolkit/array";
import { toNumber } from "@auaust/toolkit/number";
import { startsWith } from "@auaust/toolkit/string";

import type { PageError } from "#exchange";
import type { EditError } from "#reporting/checks/types";

/**
 * An address as the server names its modules: from its base, and decoded.
 */
function nameServed(path: string, base: string): string {
  const served = startsWith(path, base) ? path.slice(base.length - 1) : path;

  try {
    return decodeURI(served);
  } catch {
    return served;
  }
}

/**
 * Finds the file and line a script of the page was written at.
 */
export async function locatePageError(
  { config: { base }, environments: { client } }: ViteDevServer,
  { message, address, line, column }: PageError,
): Promise<EditError> {
  const { pathname, search } = URL.canParse(address)
    ? new URL(address)
    : { pathname: address, search: "" };

  const module = await client.moduleGraph.getModuleByUrl(
    `${nameServed(pathname, base)}${search}`,
  );

  const map = module?.transformResult?.map;

  const written = map && "sources" in map && map.mappings !== ""
    ? new SourceMap({
        file: map.file ?? "",
        version: map.version,
        sources: toolkitMap(map.sources, String),
        sourcesContent: [],
        names: map.names,
        mappings: map.mappings,
        sourceRoot: "",
      }).findOrigin(line, column)
    : null;

  return {
    message,
    file: module?.file ?? (address || null),
    lines: [
      written && "lineNumber" in written ? toNumber(written.lineNumber) : line,
    ],
  };
}
