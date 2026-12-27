import { readFile } from "node:fs/promises";

/**
 * What a file holds, nothing when it is gone.
 */
export function readText(file: string): Promise<string> {
  return readFile(file, "utf-8").catch(() => "");
}
