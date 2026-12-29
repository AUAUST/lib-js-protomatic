import { filter } from "@auaust/toolkit/array";

import { answerTo, type Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";
import type { PassedOn } from "#records/comments/types";

/**
 * The comments passed on, those told since they were left out.
 */
export function listPassedOn(
  { comments }: NoteFile,
  answers: Answers,
  told: PassedOn | null,
): readonly SavedNote[] {
  return filter(comments, (comment) => {
    const answer = answerTo(comment, answers);

    return (
      answer?.state === "passed-on" &&
      answer.at !== told?.comments[comment.id]?.at
    );
  });
}
