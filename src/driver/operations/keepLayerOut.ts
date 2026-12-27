import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { composeInitScript } from "#driver/utils/composeInitScript.ts";

/**
 * Has the session about to start mark its pages as driven. The scripts the
 * environment names replace the project's own, so these join the mark in one
 * file, which outlives the call: the session reads it for each new context.
 */
export async function keepLayerOut(
  initScripts: readonly string[],
): Promise<void> {
  const scripts = await Promise.all(
    initScripts.map((path) => readFile(path, "utf-8")),
  );

  const folder = await mkdtemp(join(tmpdir(), "protomatic-driver-"));

  const path = join(folder, "init.js");

  await writeFile(path, composeInitScript(scripts));

  process.env.PLAYWRIGHT_MCP_INIT_SCRIPT = path;
}
