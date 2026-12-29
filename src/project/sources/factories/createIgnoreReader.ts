import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  filter,
  flat,
  map,
  toDeduplicated,
  join as toolkitJoin,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { getOrSet } from "@auaust/toolkit/maplike";
import { split } from "@auaust/toolkit/string";

import type { IgnoreReader } from "#project/sources/apis";

const mostOutput = 64 * 1024 * 1024;

/**
 * Those of these paths git ignores, none when it is missing or refuses.
 */
function askGit(
  folder: string,
  paths: readonly string[],
): Promise<readonly string[]> {
  return new Promise((answer) => {
    const { stdin } = execFile(
      "git",
      ["check-ignore", "--stdin", "-z"],
      { cwd: folder, maxBuffer: mostOutput },
      (error, stdout) => {
        answer(error ? [] : filter(split(stdout, "\0"), (path) => path !== ""));
      },
    );

    stdin?.on("error", () => {
      answer([]);
    });

    stdin?.end(toolkitJoin(paths, "\0"));
  });
}

export function createIgnoreReader(): IgnoreReader {
  const repositories = new Map<string, Promise<string | null>>();

  async function findRepository(folder: string): Promise<string | null> {
    const isTop = await stat(join(folder, ".git")).then(
      () => true,
      () => false,
    );

    if (isTop) {
      return folder;
    }

    return dirname(folder) === folder ? null : repositoryOf(dirname(folder));
  }

  function repositoryOf(folder: string): Promise<string | null> {
    return getOrSet(repositories, folder, findRepository);
  }

  async function ignoredAmong(
    files: readonly string[],
  ): Promise<ReadonlySet<string>> {
    const held = await awaitAll(
      map(toDeduplicated(files), async (file) => {
        return { file, repository: await repositoryOf(dirname(file)) };
      }),
    );

    const ignored = await awaitAll(
      map(
        [...groupByToMap(held, ({ repository }) => repository)],
        ([repository, those]) => {
          return repository === null
            ? []
            : askGit(
                repository,
                map(those, ({ file }) => file),
              );
        },
      ),
    );

    return new Set(flat(ignored));
  }

  return { ignoredAmong };
}
