import { joinNote, readComment, type NoteFile, type SavedNote } from "#notes";
import type { Step } from "#driving/steps/types";
import type { KeptPage } from "#exchange";
import type { Privacy } from "#privacy";

/**
 * Reads the step a comment was left on, `null` when it tells no address.
 */
export function readStep(
  saved: SavedNote,
  file: NoteFile,
  kept: KeptPage | null,
  privacy: Privacy | undefined,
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
        privacy: (
          privacy ?? {
            storage: [],
            elements: [],
            parameters: [],
          }
        ),
      };
}
