import { some } from "@auaust/toolkit/array";

import type { Note } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

/**
 * What the author reads of whether what they write in one is saved, `null` when
 * there is nothing to tell.
 */
export function describeSaving<Kept extends Note>(
  book: CommentBook<Kept>,
  id: string | null,
  refusal: string,
): string | null {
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
    return failure === "refused"
      ? refusal
      : "Not saved, kept in this page. Is the server running?";
  }

  return book.isBehind() ? "Saving…" : null;
}
