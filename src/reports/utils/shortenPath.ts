import { basename } from "node:path";

import { filter, find } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

interface ShortPath {
  path: string;
  /**
   * The folder whose name alone opens the path, `null` when none does.
   */
  folder: string | null;
}

/**
 * Writes a path from `from`, or from the name of the folder holding it when no
 * other folder bears that name.
 */
export function shortenPath(
  file: string,
  from: string,
  folders: readonly string[],
): ShortPath {
  if (startsWith(file, `${from}/`)) {
    return { path: file.slice(from.length + 1), folder: null };
  }

  const folder = find(folders, (path) => startsWith(file, `${path}/`));

  const isNamedAlone = (
    folder !== undefined &&
    filter(folders, (path) => basename(path) === basename(folder)).length === 1
  );

  return isNamedAlone
    ? { path: `${basename(folder)}${file.slice(folder.length)}`, folder }
    : { path: file, folder: null };
}
