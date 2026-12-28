import type { Reported } from "#comments/types";
import type { SavedNote } from "#notes";

/**
 * Whether a report told the comment as it stands.
 */
export function isReported(
  { id, changed = "" }: SavedNote,
  reported: Reported | null,
): boolean {
  return reported?.comments[id] === changed;
}
