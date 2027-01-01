import { map, toSorted } from "@auaust/toolkit/array";

import { print } from "#foundation/printing";
import { readComment, type NoteFile, type SavedNote } from "#notes";
import { locateComments } from "#reporting/reports/operations/locateComments.ts";
import { readCommentEntry } from "#reporting/reports/utils/readCommentEntry.ts";
import { writeReport } from "#reporting/reports/utils/writeReport.ts";
import { writeVerdicts } from "#reporting/reports/utils/writeVerdicts.ts";
import type { Answers, Choices } from "#exchange";
import type { SourceScope } from "#project/sources";

interface PrintedComments {
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
  file: NoteFile;
  answers: Answers;
  /**
   * What the report before told kept or dropped.
   */
  told?: Choices;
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
  told = {},
  scope,
  opening,
  comments,
  pending = [],
  room,
}: PrintedComments): Promise<void> {
  const ordered = [...sortByWriting(comments), ...sortByWriting(pending)];

  const located = await locateComments(
    map(ordered, (comment) => readCommentEntry(comment, file, answers, told)),
    scope,
  );

  await print(
    writeReport(located.slice(0, comments.length), {
      opening,
      verdicts: writeVerdicts(located, map(file.comments, readComment)),
      pending: located.slice(comments.length),
      savedIn,
      from: process.cwd(),
      folders: scope?.folders ?? [],
      scales: scope?.scales ?? [],
      room,
    }),
  );
}
