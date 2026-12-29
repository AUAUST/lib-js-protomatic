import { tagOf, writeTag } from "../../../contract/notes/index.ts";
import type { Reaction } from "../../client/index.ts";

/**
 * A reaction as its author reads it, its text aside, which tells it from the
 * others of a comment.
 */
export function writeReactionName(reaction: Reaction): string {
  return writeTag(tagOf(reaction));
}
