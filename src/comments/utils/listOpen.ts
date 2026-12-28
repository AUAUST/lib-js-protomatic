import { filter } from "@auaust/toolkit/array";

import type { CommentFile, Handled, SavedComment } from "#comments/types";

/**
 * The comments not handled, or changed since they were.
 */
export function listOpen(
  { comments }: CommentFile,
  handled: Handled,
): readonly SavedComment[] {
  return filter(comments, ({ id, changed = "" }) => {
    return handled.comments[id] !== changed;
  });
}
