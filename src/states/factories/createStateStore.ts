import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { isPageState } from "#states/utils/isPageState.ts";
import type { StateStore } from "#states/apis";
import type { PageState } from "#states/types";

/**
 * Keeps them in `folder`, out of git and readable by its owner alone, as they
 * may hold what signs someone in.
 */
export function createStateStore(folder: string): StateStore {
  function pathOf(id: string): string {
    return join(folder, `${encodeURIComponent(id)}.json`);
  }

  async function save(id: string, state: PageState): Promise<void> {
    await mkdir(folder, { recursive: true, mode: 0o700 });

    await writeFile(join(folder, ".gitignore"), "*\n");

    await writeFile(pathOf(id), JSON.stringify(state), { mode: 0o600 });
  }

  async function read(id: string): Promise<PageState | null> {
    try {
      const state: unknown = JSON.parse(await readFile(pathOf(id), "utf-8"));

      return isPageState(state) ? state : null;
    } catch {
      return null;
    }
  }

  async function remove(id: string): Promise<void> {
    await rm(pathOf(id), { force: true });
  }

  return {
    save,
    read,
    remove,
  };
}
