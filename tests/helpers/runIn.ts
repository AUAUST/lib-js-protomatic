import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Runs the built program as an agent working in `folder` does.
 */
export function runIn(
  folder = process.cwd(),
  { signal }: { signal?: AbortSignal | undefined } = {},
) {
  return (...parameters: readonly string[]) => {
    return run(
      process.execPath,
      [resolve("dist/bin/protomatic.mjs"), ...parameters],
      { cwd: folder, signal },
    );
  };
}
