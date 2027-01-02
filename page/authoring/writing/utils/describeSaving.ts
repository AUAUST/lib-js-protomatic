import { some } from "@auaust/toolkit/array";

import { describeUnsaved, type CommentBook } from "#page/authoring/comments";
import { trialText } from "#page/authoring/writing/constants";
import type { Note } from "#page/authoring/client";

/**
 * What the author reads of whether what they write in one is saved, `null` when
 * there is nothing to tell.
 */
export function describeSaving<Kept extends Note>(
  book: CommentBook<Kept>,
  id: string | null,
): string | null {
  if (book.isTrial) {
    return trialText;
  }

  const failure = book.failure();

  const isSaved = (
    id !== null &&
    book.submission(id) !== null &&
    !some(book.unsaved(), (each) => each.id === id)
  );

  if (isSaved) {
    return "Saved";
  }

  if (failure !== null) {
    return `Not saved: ${describeUnsaved(failure, book)}`;
  }

  return book.isBehind() ? "Saving…" : null;
}
