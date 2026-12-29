import { filter } from "@auaust/toolkit/array";

import { answerTo, type Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";

/**
 * The comments not done, or changed since they were.
 */
export function listOpen(
  { comments }: NoteFile,
  answers: Answers,
): readonly SavedNote[] {
  return filter(comments, (comment) => {
    return answerTo(comment, answers)?.state !== "done";
  });
}
