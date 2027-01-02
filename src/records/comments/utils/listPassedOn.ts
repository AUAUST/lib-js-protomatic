import { filter } from "@auaust/toolkit/array";

import { answerTo, type Answer, type Answers } from "#exchange";
import { isSettled } from "#records/comments/utils/isSettled.ts";
import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { NoteFile, SavedNote } from "#notes";
import type { PassedOn } from "#records/comments/types";

/**
 * Whether a comment was passed on as it was sent, for nobody to act on now, no
 * other answer given since.
 */
function isLeft(comment: SavedNote, answer: Answer): boolean {
  return (
    isSettled(comment, answer) && (settleComment(comment)?.isKept ?? false)
  );
}

/**
 * The comments passed on for someone to act on, those told as their author last
 * wrote them left out: whoever was told may pass one on in turn.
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
      told?.comments[comment.id]?.changed !== (comment.changed ?? "") &&
      !isLeft(comment, answer)
    );
  });
}
