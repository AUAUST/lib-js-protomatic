import { join, map } from "@auaust/toolkit/array";

import { nameOf, readComment, type SavedNote } from "#notes";
import type { Sent } from "#records/comments";

/**
 * Tells how many comments are passed on, and the unanswered ones of a
 * Send nobody took.
 */
export function writePassedOn(
  count: number,
  sent: Sent | null,
  unanswered: readonly SavedNote[],
): string {
  const opening = `Passed on: ${count} comment${count === 1 ? "" : "s"}, yours to act on.`;

  if (!sent || unanswered.length === 0) {
    return opening;
  }

  const names = map(unanswered, (comment) => {
    return `${comment.id} (${nameOf(readComment(comment))})`;
  });

  return `${opening} Nobody has taken the rest of their Send of ${sent.at}, unanswered: ${join(names, ", ")}.`;
}
