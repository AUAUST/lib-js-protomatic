import {
  flatMap,
  groupByToMap,
  map,
  toDeduplicatedBy,
  toSortedBy,
} from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { fromEntries, values } from "@auaust/toolkit/object";

import { createJsonFolder } from "#foundation/files";
import { readComment, tagsOf, writeTag, type SavedNote } from "#notes";
import type { TagStore } from "#records/tags/apis";
import type { TagCount, TagFile } from "#records/tags/types";

export function createTagStore(folder: string): TagStore {
  const files = createJsonFolder(folder);

  let queue: Promise<unknown> = toPromise(undefined);

  async function read(): Promise<TagFile["comments"]> {
    const file = await files.read<TagFile>("tags.json");

    return file?.comments ?? {};
  }

  async function add(comments: readonly SavedNote[]): Promise<void> {
    const tags = map(comments, (saved) => {
      return [
        saved.id,
        toDeduplicatedBy(tagsOf(readComment(saved)), writeTag),
      ] as const;
    });

    await files.write("tags.json", {
      comments: { ...(await read()), ...fromEntries(tags) },
    });
  }

  function count(comments: readonly SavedNote[]): Promise<void> {
    const done = queue.then(() => add(comments));

    queue = done.catch(() => {});

    return done;
  }

  async function list(): Promise<readonly TagCount[]> {
    const tags = flatMap(values(await read()), (each) => each);

    const counts = flatMap(
      [...groupByToMap(tags, writeTag).values()],
      (same) => {
        const [tag] = same;

        return tag ? [{ tag, count: same.length }] : [];
      },
    );

    return toSortedBy(counts, (each) => -each.count);
  }

  return { count, list };
}
