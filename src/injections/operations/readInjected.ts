import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

/**
 * Reads the script built from the file of that name in `injected/`.
 */
export function readInjected(name: string): Promise<string> {
  const path = createRequire(import.meta.url).resolve(
    `@auaust/protomatic/injected/${name}.js`,
  );

  return readFile(path, "utf-8");
}
