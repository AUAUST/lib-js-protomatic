import { tagOf, writeTag } from "#notes";
import type { Reaction } from "#page/authoring/client";

/**
 * A reaction as its author reads it, its text aside, which tells it from the
 * others of a comment.
 */
export function writeReactionName(reaction: Reaction): string {
  return writeTag(tagOf(reaction));
}
