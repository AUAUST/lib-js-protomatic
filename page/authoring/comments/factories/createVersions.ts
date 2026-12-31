import { filter, find, flatMap, toSorted } from "@auaust/toolkit/array";

import { isOlder } from "#notes";
import { versionOf } from "#page/authoring/comments/utils/versionOf.ts";
import type { Note, Submission } from "#page/authoring/client";
import type { Unsaved, Versions } from "#page/authoring/comments/apis";
import type { UnsavedEntry } from "#page/authoring/comments/types";

export function createVersions<Kept extends Note>(
  unsaved: Unsaved<Kept>,
): Versions<Kept> {
  let saved: readonly Submission<Kept>[] = [];

  function findSaved(id: string): Submission<Kept> | null {
    return find(saved, ({ comment }) => comment.id === id) ?? null;
  }

  function isOutdated(id: string, entry: UnsavedEntry<Kept>): boolean {
    const known = findSaved(id);

    return known !== null && isOlder(versionOf(entry), known.comment);
  }

  function submissions(): readonly Submission<Kept>[] {
    const pending = unsaved.all();

    return toSorted(
      [
        ...filter(saved, ({ comment }) => !pending.has(comment.id)),
        ...flatMap([...pending.values()], (entry) => {
          return "comment" in entry ? [entry] : [];
        }),
      ],
      (a, b) => a.comment.written.localeCompare(b.comment.written),
    );
  }

  function submission(id: string): Submission<Kept> | null {
    const known = (
      find(submissions(), ({ comment }) => {
        return comment.id === id;
      }) ?? null
    );

    const newest = unsaved.newest(id);

    if (!newest || (known && isOlder(versionOf(newest), known.comment))) {
      return known;
    }

    return "comment" in newest ? newest : null;
  }

  function newerElsewhere(id: string): UnsavedEntry<Kept> | null {
    const own = unsaved.all().get(id) ?? findSaved(id);

    const newest = unsaved.newest(id);

    return newest && (!own || isOlder(versionOf(own), versionOf(newest)))
      ? newest
      : null;
  }

  function confirm(id: string, entry: UnsavedEntry<Kept>): void {
    if (isOutdated(id, entry)) {
      return;
    }

    saved = [
      ...filter(saved, ({ comment }) => comment.id !== id),
      ...("comment" in entry ? [entry] : []),
    ];
  }

  function replace(submitted: readonly Submission<Kept>[]): void {
    saved = submitted;

    for (const [id, entry] of unsaved.all()) {
      if (isOutdated(id, entry)) {
        unsaved.settle(id, entry);
      }
    }
  }

  return {
    submissions,
    submission,
    newerElsewhere,
    confirm,
    replace,
  };
}
