import type { Removal } from "#notes";
import type { Note } from "#page/authoring/client";
import type { UnsavedEntry } from "#page/authoring/comments/types";

/**
 * What tells which of two entries is newer.
 */
export function versionOf<Kept extends Note>(
  entry: UnsavedEntry<Kept>,
): Kept | Removal {
  return "comment" in entry ? entry.comment : entry;
}
