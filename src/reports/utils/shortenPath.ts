import { basename } from "node:path";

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
  if (file.startsWith(`${from}/`)) {
    return { path: file.slice(from.length + 1), folder: null };
  }

  const folder = folders.find((path) => file.startsWith(`${path}/`));

  const isNamedAlone = (
    folder !== undefined &&
    folders.filter((path) => basename(path) === basename(folder)).length === 1
  );

  return isNamedAlone
    ? { path: `${basename(folder)}${file.slice(folder.length)}`, folder }
    : { path: file, folder: null };
}
