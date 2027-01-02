import { answerTo, type Answers } from "#exchange";
import { isOfSend } from "#records/comments/utils/isOfSend.ts";
import { isSettled } from "#records/comments/utils/isSettled.ts";
import type { SavedNote } from "#notes";
import type { Sent } from "#records/comments/types";

/**
 * Whether no Send holds an answered comment as it stands. One is still to come
 * for an answer given at a Send, which writes its answers first.
 */
export function isOutsideSends(
  comment: SavedNote,
  answers: Answers,
  last: Sent | null,
): boolean {
  if (last && !last.comments) {
    return true;
  }

  const answer = answerTo(comment, answers);

  return (
    !isOfSend(comment, last) && (answer === null || !isSettled(comment, answer))
  );
}
