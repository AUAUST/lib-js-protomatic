import type { Note } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

/**
 * What the author reads of what was said of the one they write in.
 */
export function listSaid<Kept extends Note>(
  book: CommentBook<Kept>,
  id: string | null,
): readonly string[] {
  const kept = id === null ? null : book.submission(id);

  return kept ? book.describeExchange(kept.comment) : [];
}
