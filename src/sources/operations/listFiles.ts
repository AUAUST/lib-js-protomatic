import { readdir } from "node:fs/promises";
import { join } from "node:path";

const commentFile = "comments.json";

/**
 * The files of a folder, without those installed, hidden, built, or holding
 * comments, which repeat the words of the pages.
 */
export async function listFiles(folder: string): Promise<readonly string[]> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => {
    return [];
  });

  if (entries.some(({ name }) => name === commentFile)) {
    return [];
  }

  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = join(folder, entry.name);

      if (entry.isFile()) {
        return [path];
      }

      return entry.isDirectory() &&
        !entry.name.startsWith(".") &&
        !["node_modules", "dist"].includes(entry.name)
        ? listFiles(path)
        : [];
    }),
  );

  return files.flat();
}
