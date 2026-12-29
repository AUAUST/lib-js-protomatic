import type { SavedNote } from "#notes";
import type { Reported } from "#records/comments/types";

/**
 * Whether a report told the comment as it stands.
 */
export function isReported(
  { id, changed = "" }: SavedNote,
  reported: Reported | null,
): boolean {
  return reported?.comments[id] === changed;
}
