import { find } from "@auaust/toolkit/array";

import { createJsonFolder } from "#foundation/files";
import { isOlder, type Removal, type SavedNote } from "#notes";
import type { RemovedLog } from "#records/comments/apis";

const removedFile = "removed.json";

export function createRemovedLog(folder: string): RemovedLog {
  const files = createJsonFolder(folder);

  async function read(): Promise<Readonly<Record<string, string>>> {
    const kept = await files.read<{
      comments: Readonly<Record<string, string>>;
    }>(removedFile);

    return kept?.comments ?? {};
  }

  async function isOutdated(
    id: string,
    version: SavedNote | Removal,
    comments: readonly SavedNote[],
  ): Promise<boolean> {
    const { [id]: changed } = await read();

    const standing = (
      find(comments, (comment) => comment.id === id) ??
      (changed === undefined ? null : { changed })
    );

    return standing !== null && isOlder(version, standing);
  }

  async function add(id: string, { changed }: Removal): Promise<void> {
    await files.write(removedFile, {
      comments: { ...(await read()), [id]: changed },
    });
  }

  return { isOutdated, add };
}
