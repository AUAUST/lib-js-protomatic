import { flat, join, map } from "@auaust/toolkit/array";

import { quote } from "#foundation/printing";
import type { LocatedComment } from "#reporting/reports/types";

interface Arrangement {
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
  /**
   * Those told apart, their author maybe still writing them.
   */
  pending: readonly LocatedComment[];
}

/**
 * The command to run once the edits are in.
 */
function writeHandling(
  savedIn: string,
  comments: readonly LocatedComment[],
): readonly string[] {
  if (comments.length === 0) {
    return [];
  }

  const words = map([savedIn, ...map(comments, ({ id }) => id)], quote);

  return [
    "",
    "Once the edits are in, mark as handled the comments acted on, leaving out any answered by a question:",
    `pnpm protomatic handle ${join(words, " ")}`,
  ];
}

function writePendingNotice(
  pending: readonly LocatedComment[],
): readonly string[] {
  return pending.length > 0
    ? [
        "",
        "Not reported yet, new or changed since: their author may still be writing them. Act on them once `wait` reports them, or their author is done.",
      ]
    : [];
}

/**
 * Puts what each comment tells in order, those pending apart, after the
 * command leaving them out.
 */
export function arrangeComments(
  written: readonly (readonly string[])[],
  comments: readonly LocatedComment[],
  { savedIn, pending }: Arrangement,
): readonly string[] {
  return [
    ...flat(written.slice(0, comments.length)),
    ...writeHandling(savedIn, comments),
    ...writePendingNotice(pending),
    ...flat(written.slice(comments.length)),
  ];
}
