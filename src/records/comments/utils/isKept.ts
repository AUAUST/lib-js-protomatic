import { answerTo, type Answers } from "#exchange";
import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { SavedNote } from "#notes";

/**
 * Whether a comment was kept as it was sent, for later or for the code,
 * asking nothing now.
 */
export function isKept(comment: SavedNote, answers: Answers): boolean {
  return (
    (settleComment(comment)?.isKept ?? false) &&
    answerTo(comment, answers) !== null
  );
}
