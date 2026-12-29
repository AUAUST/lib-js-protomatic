import { join } from "node:path";

/**
 * Where a folder of comments keeps the remarks on Protomatic.
 */
export function remarksIn(folder: string): string {
  return join(folder, "tool");
}
