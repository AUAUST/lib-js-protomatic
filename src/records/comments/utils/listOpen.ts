import { filter } from "@auaust/toolkit/array";

import { answerTo, readTakenBack, type Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";
import type { Reported } from "#records/comments/types";

/**
 * The comments not done, or changed since they were, one whose choice was taken
 * back included until a report tells it.
 */
export function listOpen(
  { comments }: NoteFile,
  answers: Answers,
  reported: Reported | null = null,
): readonly SavedNote[] {
  return filter(comments, (comment) => {
    return (
      answerTo(comment, answers)?.state !== "done" ||
      readTakenBack(comment, answers, reported?.choices ?? {}) !== null
    );
  });
}
