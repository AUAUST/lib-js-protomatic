import { answerTo, type Answers } from "#exchange";
import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { SavedNote } from "#notes";

/**
 * Whether a comment was kept for later as it was sent, asking nothing now.
 */
export function isKept(comment: SavedNote, answers: Answers): boolean {
  return (
    settleComment(comment)?.state === "open" &&
    answerTo(comment, answers) !== null
  );
}
