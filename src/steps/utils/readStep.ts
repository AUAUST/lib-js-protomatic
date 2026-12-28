import { joinNote, readComment, type NoteFile, type SavedNote } from "#notes";
import type { KeptPage } from "#states";
import type { Step } from "#steps/types";

/**
 * Reads the step a comment was left on, `null` when it tells no address.
 */
export function readStep(
  saved: SavedNote,
  file: NoteFile,
  kept: KeptPage | null,
): Step | null {
  const { comment, visit } = joinNote(saved, file, readComment);

  return visit.address === ""
    ? null
    : {
        address: visit.address,
        window: comment.window,
        colorScheme: comment.colorScheme,
        state: kept && { session: kept.session, local: kept.local },
        leftOut: kept?.leftOut ?? [],
      };
}
