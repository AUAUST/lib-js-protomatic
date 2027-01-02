import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { join as joinTexts, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  composeCall,
  composeScope,
  readInjected,
} from "#foundation/injections";
import type { InitFiles, SessionInit } from "#driving/driver/types";

/**
 * The script marking a page as driven, `markTrying` letting the layer in with
 * all that is written held by the page, `markDriven` nothing of it.
 */
type PageMark = "markDriven" | "markTrying";

/**
 * Has the session about to start mark its pages as driven, in every context. The
 * files the environment names replace the project's own, so these join the mark,
 * in files outliving the call: the session reads them later.
 */
export async function markPages(
  { scripts, pages }: InitFiles,
  name: PageMark,
): Promise<void> {
  const texts = await awaitAll(map(scripts, (path) => readFile(path, "utf-8")));

  const folder = await mkdtemp(join(tmpdir(), "protomatic-driver-"));

  const script = join(folder, "init.js");

  const page = join(folder, "page.cjs");

  const init: SessionInit = { script, pages };

  const mark = await readInjected(name);

  await writeFile(script, joinTexts(map([mark, ...texts], composeScope), ""));

  await writeFile(
    page,
    `exports.default = ${await composeCall("initPage", init)};\n`,
  );

  process.env.PLAYWRIGHT_MCP_INIT_SCRIPT = script;
  process.env.PLAYWRIGHT_MCP_INIT_PAGE = page;
}
