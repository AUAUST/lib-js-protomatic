import type { SavedNote } from "#notes";
import type { Sent } from "#records/comments/types";

/**
 * Whether a Send held the comment as it stands, which one of an earlier
 * version tells of none.
 */
export function isOfSend(
  { id, changed = "" }: SavedNote,
  sent: Sent | null,
): boolean {
  return sent?.comments?.[id] === changed;
}
