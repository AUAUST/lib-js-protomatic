import { filter } from "@auaust/toolkit/array";

import { answerTo, type Answers } from "#exchange";
import { isOfSend } from "#records/comments/utils/isOfSend.ts";
import type { NoteFile, SavedNote } from "#notes";
import type { Sent } from "#records/comments/types";

/**
 * The comments of a Send without an answer or only taken, those changed since or
 * deleted left out, as the next Send covers them.
 */
export function listUnanswered(
  { comments }: NoteFile,
  answers: Answers,
  sent: Sent | null,
): readonly SavedNote[] {
  return filter(comments, (comment) => {
    const state = answerTo(comment, answers)?.state ?? "taken";

    return state === "taken" && isOfSend(comment, sent);
  });
}
