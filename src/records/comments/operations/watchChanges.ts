import { unwatchFile, watchFile } from "node:fs";
import { join } from "node:path";

import { map } from "@auaust/toolkit/array";

/**
 * How often, in milliseconds, a file is looked at for an answer, which a page
 * shows within a second.
 */
const interval = 200;

/**
 * Tells each change of files of a folder, by any process, until what it
 * returns is called.
 */
export function watchChanges(
  folder: string,
  names: readonly string[],
  onChange: () => void,
): () => void {
  const paths = map(names, (name) => join(folder, name));

  for (const path of paths) {
    watchFile(path, { interval, persistent: false }, onChange);
  }

  return () => {
    for (const path of paths) {
      unwatchFile(path, onChange);
    }
  };
}
