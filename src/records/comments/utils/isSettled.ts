import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { Answer } from "#exchange";
import type { SavedNote } from "#notes";

/**
 * Whether an answer is the one the comment got as it was sent.
 */
export function isSettled(
  comment: SavedNote,
  { state, note }: Answer,
): boolean {
  const settled = settleComment(comment);

  return settled?.state === state && settled.note === note;
}
