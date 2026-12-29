import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { isError } from "@auaust/toolkit/error";

import type { JsonFolder } from "#foundation/files/apis";

function isMissing(error: unknown): boolean {
  return isError(error) && "code" in error && error.code === "ENOENT";
}

export function createJsonFolder(folder: string): JsonFolder {
  async function write(name: string, value: unknown): Promise<void> {
    const target = join(folder, name);

    const draft = `${target}.tmp`;

    await mkdir(folder, { recursive: true });

    await writeFile(draft, `${JSON.stringify(value, null, 2)}\n`);

    await rename(draft, target);
  }

  async function read<Entry>(name: string): Promise<Entry | null> {
    const path = join(folder, name);

    try {
      const entry: Entry = JSON.parse(await readFile(path, "utf-8"));

      return entry;
    } catch (error) {
      if (isMissing(error)) {
        return null;
      }

      throw new Error(`Cannot read ${path}`, { cause: error });
    }
  }

  return { read, write };
}
