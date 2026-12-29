import { describeAnswer, type CommentBook } from "#page/authoring/comments";
import type { Note } from "#page/authoring/client";

/**
 * What the author reads of the answer to the one they write in, `""` when
 * there is nothing to tell.
 */
export function describeAnswerIn<Kept extends Note>(
  book: CommentBook<Kept>,
  id: string | null,
): string {
  const kept = id === null ? null : book.submission(id);

  return describeAnswer(kept && book.answerToldIn(kept.comment));
}
