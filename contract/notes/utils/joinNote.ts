import { find } from "@auaust/toolkit/array";

import { readSubmission } from "#notes/utils/readSubmission.ts";
import type { Note, NoteFile, SavedNote, Submission } from "#notes/types";

/**
 * Reads something written with the visit and session its file holds for it,
 * those it lacks telling nothing.
 */
export function joinNote<Kept extends Note>(
  comment: SavedNote,
  { visits, sessions }: NoteFile,
  read: (saved: SavedNote) => Kept,
): Submission<Kept> {
  const visit = (
    find(visits, ({ id }) => id === comment.visit) ?? {
      id: comment.visit,
      session: comment.visit,
    }
  );

  const session = (
    find(sessions, ({ id }) => id === visit.session) ?? {
      id: visit.session,
    }
  );

  return readSubmission(
    {
      comment,
      visit,
      session,
    },
    read,
  );
}
