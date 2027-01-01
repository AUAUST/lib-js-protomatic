import { filter, findLast } from "@auaust/toolkit/array";

import type { Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";

/**
 * The comments whose last edit is a proof, neither written cleanly nor
 * taken out since.
 */
export function listProofs(
  { comments }: NoteFile,
  answers: Answers,
): readonly SavedNote[] {
  return filter(comments, ({ id }) => {
    const answer = answers[id];

    const given = answer ? [...(answer.earlier ?? []), answer] : [];

    return findLast(given, ({ edit }) => edit !== undefined)?.edit === "proof";
  });
}
