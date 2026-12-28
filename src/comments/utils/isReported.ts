import type { Reported, SavedComment } from "#comments/types";

/**
 * Whether a report told the comment as it stands.
 */
export function isReported(
  { id, changed = "" }: SavedComment,
  reported: Reported | null,
): boolean {
  return reported?.comments[id] === changed;
}
