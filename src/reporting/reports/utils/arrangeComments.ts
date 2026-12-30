import { flat } from "@auaust/toolkit/array";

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
 * The command to run once the edits are in, naming no comment: only who reads
 * them knows which are acted on, and which passed on.
 */
function writeAnswering(
  savedIn: string,
  comments: readonly LocatedComment[],
): readonly string[] {
  if (comments.length === 0) {
    return [];
  }

  return [
    "",
    "Once the edits are in, answer the comments acted on, all their ids in one command, `--note` telling more. Any other takes its own state: `taken`, `passed-on`, or `awaiting` with a question to its author as the note.",
    `pnpm protomatic answer ${quote(savedIn)} <id>… --state done`,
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
    ...writeAnswering(savedIn, comments),
    ...writePendingNotice(pending),
    ...flat(written.slice(comments.length)),
  ];
}
