import { filter, map } from "@auaust/toolkit/array";

import { joinNote, readComment, type NoteFile, type SavedNote } from "#notes";
import { writeMoment } from "#reports/utils/writeMoment.ts";
import type { CommentEntry } from "#reports/types";

/**
 * Reads a comment with the visit and session it was left in.
 */
export function readCommentEntry(
  saved: SavedNote,
  file: NoteFile,
): CommentEntry {
  const { comment, visit, session } = joinNote(saved, file, readComment);

  return {
    ...comment,
    address: visit.address,
    moment: writeMoment(comment),
    told: map(
      filter([session.facts, visit.facts, comment.facts], (facts) => {
        return facts !== null;
      }),
      (facts) => JSON.stringify(facts),
    ),
  };
}
