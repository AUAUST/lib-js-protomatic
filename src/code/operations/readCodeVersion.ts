import { execFile } from "node:child_process";
import { relative } from "node:path";
import { promisify } from "node:util";

import type { CodeVersion } from "#code/types";

const run = promisify(execFile);

async function git(cwd: string, ...parameters: string[]): Promise<string> {
  const { stdout } = await run("git", parameters, { cwd });

  return stdout.trim();
}

export async function readCodeVersion(
  root: string,
  ignored: string,
): Promise<CodeVersion | null> {
  try {
    const top = await git(root, "rev-parse", "--show-toplevel");

    const commit = await git(top, "rev-parse", "HEAD");

    const path = relative(top, ignored);

    const excluded = path.startsWith("..") ? [] : [`:(exclude,top)${path}`];

    const status = await git(
      top,
      "status",
      "--porcelain",
      "--",
      ".",
      ...excluded,
    );

    return { commit, changed: status !== "" };
  } catch {
    return null;
  }
}
