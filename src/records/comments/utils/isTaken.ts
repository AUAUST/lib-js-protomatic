import { answerTo, type Answers } from "#exchange";
import { isReported } from "#records/comments/utils/isReported.ts";
import type { SavedNote } from "#notes";
import type { Reported } from "#records/comments/types";

/**
 * Whether an agent took up an unanswered comment: a report told it as it stands,
 * or its answer says so.
 */
export function isTaken(
  comment: SavedNote,
  answers: Answers,
  reported: Reported | null,
): boolean {
  return (
    isReported(comment, reported) ||
    answerTo(comment, answers)?.state === "taken"
  );
}
