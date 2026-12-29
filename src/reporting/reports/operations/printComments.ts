import { map, toSorted } from "@auaust/toolkit/array";

import { print } from "#foundation/printing";
import { locateComments } from "#reporting/reports/operations/locateComments.ts";
import { readCommentEntry } from "#reporting/reports/utils/readCommentEntry.ts";
import { writeReport } from "#reporting/reports/utils/writeReport.ts";
import type { Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";
import type { SourceScope } from "#project/sources";

interface PrintedComments {
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
  file: NoteFile;
  answers: Answers;
  scope: SourceScope | null;
  opening: string;
  comments: readonly SavedNote[];
  /**
   * Those their author may still be writing.
   */
  pending?: readonly SavedNote[];
  room: number | null;
}

function sortByWriting(comments: readonly SavedNote[]): readonly SavedNote[] {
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
  answers,
  scope,
  opening,
  comments,
  pending = [],
  room,
}: PrintedComments): Promise<void> {
  const ordered = [...sortByWriting(comments), ...sortByWriting(pending)];

  const located = await locateComments(
    map(ordered, (comment) => readCommentEntry(comment, file, answers)),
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
