import { readNextChange } from "#page/authoring/comments";
import type { Note, Submission } from "#page/authoring/client";

/**
 * What is written once its author changed it now.
 */
export function changeSubmission<Kept extends Note>(
  written: Submission<Kept>,
  change: Partial<Kept>,
): Submission<Kept> {
  return {
    ...written,
    comment: {
      ...written.comment,
      ...change,
      changed: readNextChange(written.comment.changed),
    },
  };
}
