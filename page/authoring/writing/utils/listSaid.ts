import { some } from "@auaust/toolkit/array";

import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

/**
 * What the author reads of what was said of the one they write in, nothing where
 * an attachment tells it.
 */
export function listSaid<Kept extends Note>(
  book: CommentBook<Kept>,
  id: string | null,
  attachments: readonly Attachment<Kept>[],
): readonly string[] {
  const kept = id === null ? null : book.submission(id);

  const isTold = some(attachments, ({ isTelling = false }) => isTelling);

  return kept && !isTold ? book.describeExchange(kept.comment) : [];
}
