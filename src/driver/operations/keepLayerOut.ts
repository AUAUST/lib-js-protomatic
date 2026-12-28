import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { composeInitPage } from "#driver/utils/composeInitPage.ts";
import { composeInitScript } from "#driver/utils/composeInitScript.ts";
import type { InitFiles } from "#driver/types";

/**
 * Has the session about to start mark its pages as driven, in every context. The
 * files the environment names replace the project's own, so these join the mark,
 * in files outliving the call: the session reads them later.
 */
export async function keepLayerOut({
  scripts,
  pages,
}: InitFiles): Promise<void> {
  const texts = await awaitAll(map(scripts, (path) => readFile(path, "utf-8")));

  const folder = await mkdtemp(join(tmpdir(), "protomatic-driver-"));

  const script = join(folder, "init.js");

  const page = join(folder, "page.cjs");

  await writeFile(script, composeInitScript(texts));

  await writeFile(page, composeInitPage(script, pages));

  process.env.PLAYWRIGHT_MCP_INIT_SCRIPT = script;
  process.env.PLAYWRIGHT_MCP_INIT_PAGE = page;
}
