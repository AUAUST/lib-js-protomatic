import { filter } from "@auaust/toolkit/array";

import { answerTo, type Answer, type Answers } from "#exchange";
import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { NoteFile, SavedNote } from "#notes";
import type { PassedOn } from "#records/comments/types";

/**
 * Whether a comment was passed on as it was sent, for nobody to act on now, no
 * other answer given since.
 */
function isLeft(comment: SavedNote, { state, note }: Answer): boolean {
  const settled = settleComment(comment);

  return (
    settled !== null &&
    settled.isKept &&
    settled.state === state &&
    settled.note === note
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
