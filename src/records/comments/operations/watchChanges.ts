import { unwatchFile, watchFile } from "node:fs";

/**
 * How often, in milliseconds, a file is looked at for an answer, which a page
 * shows within a second.
 */
const interval = 200;

/**
 * Tells each change of a file, by any process, until what it returns is called.
 */
export function watchChanges(path: string, onChange: () => void): () => void {
  watchFile(path, { interval, persistent: false }, onChange);

  return () => void unwatchFile(path, onChange);
}
