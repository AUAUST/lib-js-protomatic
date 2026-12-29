import { answerTo, type Answers } from "#exchange";
import { writeMoment } from "#foundation/printing";
import { joinNote, readRemark, type NoteFile, type SavedNote } from "#notes";
import { writePrivate } from "#privacy";
import { writeAnswer } from "#records/comments";
import { writeLayer } from "#reporting/remarks/utils/writeLayer.ts";

export function writeRemark(
  saved: SavedNote,
  file: NoteFile,
  answers: Answers,
): readonly string[] {
  const { comment, visit } = joinNote(saved, file, readRemark);

  const { id, draft, text, layer, leftOut } = comment;

  return [
    "",
    `## ${id}${draft ? ", its author may still be writing it" : ""}`,
    ...writeAnswer(answerTo(saved, answers)),
    "",
    text,
    "",
    `Page: ${visit.address || "not told"}, ${writeMoment(comment)}`,
    ...writePrivate(leftOut),
    ...(layer ? writeLayer(layer) : ["Layer: not told"]),
  ];
}
