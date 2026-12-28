import { filter } from "@auaust/toolkit/array";

import type { Handled } from "#comments/types";
import type { NoteFile, SavedNote } from "#notes";

/**
 * The comments not handled, or changed since they were.
 */
export function listOpen(
  { comments }: NoteFile,
  handled: Handled,
): readonly SavedNote[] {
  return filter(comments, ({ id, changed = "" }) => {
    return handled.comments[id] !== changed;
  });
}
