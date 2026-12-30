import { every } from "@auaust/toolkit/array";

import type { Attachment } from "#page/authoring/attachments";
import type { Note, Submission } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

/**
 * Removes what was closed with nothing in it, and finishes a draft.
 */
export function settleClosed<Kept extends Note>(
  book: CommentBook<Kept>,
  attachments: readonly Attachment<Kept>[],
  closed: Submission<Kept>,
): void {
  const { comment } = closed;

  if (every(attachments, ({ isBlank }) => isBlank(comment))) {
    book.remove(comment.id);
  } else if (comment.draft) {
    book.write({
      ...closed,
      comment: { ...comment, draft: false },
    });
  }
}
