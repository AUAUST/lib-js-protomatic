import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { isError } from "@auaust/toolkit/error";
import { entries } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { createToolLoader } from "#driving/driver/operations/createToolLoader.ts";
import { loadBrowserTool } from "#driving/driver/operations/loadBrowserTool.ts";
import { markPages } from "#driving/driver/operations/markPages.ts";
import { readInitFiles } from "#driving/driver/operations/readInitFiles.ts";

const run = promisify(execFile);

const patience = 30_000;

function outputOf(error: unknown): string {
  const told = isError(error)
    ? new Map<string, unknown>(entries(error))
    : new Map<string, unknown>();

  const output = `${String(told.get("stdout") ?? "")}${String(told.get("stderr") ?? "")}`;

  return trim(output) || String(error);
}

/**
 * Runs one command of the browser tool, the layer kept out as from a terminal.
 *
 * @throws {Error} When the command fails or never ends, with what it printed.
 */
export async function runBrowser(
  parameters: readonly string[],
): Promise<string> {
  const initFiles = await readInitFiles(loadBrowserTool(), parameters);

  if (initFiles) {
    await markPages(initFiles, "markDriven");
  }

  try {
    const { stdout } = await run(
      process.execPath,
      [createToolLoader().resolve("./playwright-cli.js"), ...parameters],
      { timeout: patience },
    );

    return stdout;
  } catch (error) {
    throw new Error(outputOf(error), { cause: error });
  }
}
