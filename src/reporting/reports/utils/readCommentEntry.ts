import { filter, map } from "@auaust/toolkit/array";

import {
  answerTo,
  readExchange,
  readJudgement,
  readTakenBack,
  type Answers,
  type Choices,
} from "#exchange";
import { writeMoment } from "#foundation/printing";
import { joinNote, readComment, type NoteFile, type SavedNote } from "#notes";
import type { CommentEntry } from "#reporting/reports/types";

/**
 * Reads a comment with the visit and session it was left in.
 */
export function readCommentEntry(
  saved: SavedNote,
  file: NoteFile,
  answers: Answers,
  told: Choices = {},
): CommentEntry {
  const { comment, visit, session } = joinNote(saved, file, readComment);

  return {
    ...comment,
    judged: readJudgement(comment, answers),
    takenBack: readTakenBack(comment, answers, told),
    isDone: answerTo(comment, answers)?.state === "done",
    exchange: readExchange(comment, answers),
    address: visit.address,
    moment: writeMoment(comment),
    told: map(
      filter([session.facts, visit.facts, comment.facts], (facts) => {
        return facts !== null;
      }),
      (facts) => JSON.stringify(facts),
    ),
  };
}
