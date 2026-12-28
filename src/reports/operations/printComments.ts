import { map, toSorted } from "@auaust/toolkit/array";

import { locateComments } from "#reports/operations/locateComments.ts";
import { print } from "#reports/operations/print.ts";
import { readCommentEntry } from "#reports/utils/readCommentEntry.ts";
import { writeReport } from "#reports/utils/writeReport.ts";
import type { CommentFile, SavedComment } from "#comments";
import type { SourceScope } from "#sources";

interface PrintedComments {
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
  file: CommentFile;
  scope: SourceScope | null;
  opening: string;
  comments: readonly SavedComment[];
  /**
   * Those their author may still be writing.
   */
  pending?: readonly SavedComment[];
  room: number | null;
}

function sortByWriting(
  comments: readonly SavedComment[],
): readonly SavedComment[] {
  return toSorted(comments, (one, other) => {
    return (one.written ?? "").localeCompare(other.written ?? "");
  });
}

/**
 * Prints comments in the order they were written, each with the places to edit
 * as the sources stand now.
 */
export async function printComments({
  savedIn,
  file,
  scope,
  opening,
  comments,
  pending = [],
  room,
}: PrintedComments): Promise<void> {
  const ordered = [...sortByWriting(comments), ...sortByWriting(pending)];

  const located = await locateComments(
    map(ordered, (comment) => readCommentEntry(comment, file)),
    scope,
  );

  await print(
    writeReport(located.slice(0, comments.length), {
      opening,
      pending: located.slice(comments.length),
      savedIn,
      from: process.cwd(),
      folders: scope?.folders ?? [],
      scales: scope?.scales ?? [],
      room,
    }),
  );
}
