import { describeFailure } from "#page/authoring/comments/utils/describeFailure.ts";
import type { Failure } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments/apis";

/**
 * Tells why what is written is not saved, and what keeps it until it is.
 */
export function describeUnsaved(
  failure: Failure,
  book: Pick<CommentBook<never>, "isStored">,
): string {
  const keeping = book.isStored()
    ? "Kept in this browser until saved."
    : "Kept in this page alone: leave it open until saved.";

  return `${describeFailure(failure)}. ${keeping}`;
}
