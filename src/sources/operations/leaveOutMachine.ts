import { access, realpath } from "node:fs/promises";
import { homedir } from "node:os";
import { relative } from "node:path";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { find, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, fromEntries } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

/**
 * A path, and the one it leads to where a link stands in it.
 */
async function formsOf(path: string): Promise<readonly string[]> {
  return [await realpath(path).catch(() => path), path];
}

/**
 * What names a style sheet, in a rule and among those not read.
 */
const sheetKeys = new Set(["file", "unread"]);

/**
 * The path on disk an address of the server or a style sheet's id tells, `null`
 * when it tells none.
 */
function pathIn(text: string): string | null {
  const [
    ,
    served,
  ] = /^https?:\/\/[^/]+\/(?:.*\/)?@fs(?<path>\/[^?#]*)/u.exec(text) ?? [];

  if (served !== undefined) {
    return decodeURIComponent(served);
  }

  return startsWith(text, "/") ? text.replace(/\?.*$/u, "") : null;
}

/**
 * Rewrites the paths of this machine in every text of `value`: a file from
 * `root`, or from the home folder when both are not in it, and any other mention
 * without what leads to either.
 */
export async function leaveOutMachine<Value>(
  value: Value,
  root: string,
): Promise<Value>;
export async function leaveOutMachine(
  value: unknown,
  root: string,
): Promise<unknown> {
  const [roots, homes] = await awaitAll([formsOf(root), formsOf(homedir())]);

  function within(folders: readonly string[], path: string) {
    return find(folders, (folder) => startsWith(path, `${folder}/`));
  }

  function writeFile(path: string): string {
    const own = within(roots, path);

    if (own !== undefined) {
      return relative(own, path);
    }

    const home = within(homes, path);

    return home !== undefined && within(homes, root) === undefined
      ? `~/${relative(home, path)}`
      : relative(roots[0] ?? root, path);
  }

  function writeText(text: string): string {
    let written = text;

    for (const folder of roots) {
      written = written.replaceAll(`${folder}/`, "").replaceAll(folder, ".");
    }

    for (const folder of homes) {
      written = written.replaceAll(folder, "~");
    }

    return written;
  }

  async function rewrite(each: unknown, name = ""): Promise<unknown> {
    if (isString(each)) {
      const path = sheetKeys.has(name) ? pathIn(each) : null;

      const isFile = (
        path !== null &&
        (await access(path).then(
          () => true,
          () => false,
        ))
      );

      return isFile ? writeFile(path) : writeText(each);
    }

    if (isArray(each)) {
      return awaitAll(map(each, (held) => rewrite(held, name)));
    }

    return isPlainObject(each)
      ? fromEntries(
          await awaitAll(
            map(entries(each), async ([key, held]) => {
              return [key, await rewrite(held, key)] as const;
            }),
          ),
        )
      : each;
  }

  return rewrite(value);
}
