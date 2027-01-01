import { findLastIndex } from "@auaust/toolkit/array";

import { isSameEntry, type Entry } from "#notes";
import type { EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

/**
 * Where a comment changed elsewhere now holds what stood at `at`: what says the
 * same, otherwise what took its place, `null` when nothing did.
 */
export function findEntry(
  comment: PageComment,
  entry: Entry,
  at: EntryPlace,
): EntryPlace | null {
  const standing = comment[at.list][at.index];

  if (standing && isSameEntry(standing, entry)) {
    return at;
  }

  for (const list of [at.list, "replies", "entries"] as const) {
    const index = findLastIndex(comment[list], (each) => {
      return isSameEntry(each, entry);
    });

    if (index !== -1) {
      return { list, index };
    }
  }

  return standing ? at : null;
}
