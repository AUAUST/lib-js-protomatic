import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { flat, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

const commentFile = "comments.json";

/**
 * The files of a folder, without those installed, hidden, built, or holding
 * comments, which repeat the words of the pages.
 */
export async function listFiles(folder: string): Promise<readonly string[]> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => {
    return [];
  });

  if (some(entries, ({ name }) => name === commentFile)) {
    return [];
  }

  const files = await awaitAll(
    map(entries, async (entry) => {
      const path = join(folder, entry.name);

      if (entry.isFile()) {
        return [path];
      }

      return entry.isDirectory() &&
        !startsWith(entry.name, ".") &&
        !includes(["node_modules", "dist"], entry.name)
        ? listFiles(path)
        : [];
    }),
  );

  return flat(files);
}
