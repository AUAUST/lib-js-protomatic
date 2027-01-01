import { normalizePath, type ViteDevServer } from "vite";

import { endsWith, includes } from "@auaust/toolkit/string";

/**
 * Whether Vite tells the pages itself of an edit to `file`, or no page draws
 * from it, as with what tools keep in folders starting with a dot.
 */
export function isFollowed(
  { environments: { client }, config: { root } }: ViteDevServer,
  file: string,
): boolean {
  const path = normalizePath(file);

  const modules = client.moduleGraph.getModulesByFile(path);

  return (
    (modules !== undefined && modules.size > 0) ||
    endsWith(path, ".html") ||
    includes(path.slice(root.length), "/.")
  );
}
