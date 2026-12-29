import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

/**
 * Reads what was built from the script of that name, of a page or of a session.
 */
export function readInjected(name: string): Promise<string> {
  const root = dirname(createRequire(import.meta.url).resolve("#package.json"));

  return readFile(join(root, "dist", "injected", `${name}.js`), "utf-8");
}
