import type { Reaction } from "../../client/index.ts";
import { verdicts } from "../constants.ts";

/**
 * A reaction as its author reads it, its text aside, which tells it from the
 * others of a comment.
 */
export function writeReactionName({
  verdict,
  subject,
  point,
}: Reaction): string {
  return [verdicts[verdict], subject, point]
    .filter((part) => part !== null)
    .join(" · ");
}
