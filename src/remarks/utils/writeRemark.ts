import { joinNote, readRemark, type NoteFile, type SavedNote } from "#notes";
import { writeMoment } from "#printing";
import { writePrivate } from "#privacy";
import { writeLayer } from "#remarks/utils/writeLayer.ts";

export function writeRemark(
  saved: SavedNote,
  file: NoteFile,
): readonly string[] {
  const { comment, visit } = joinNote(saved, file, readRemark);

  const { id, draft, text, layer, leftOut } = comment;

  return [
    "",
    `## ${id}${draft ? ", its author may still be writing it" : ""}`,
    "",
    text,
    "",
    `Page: ${visit.address || "not told"}, ${writeMoment(comment)}`,
    ...writePrivate(leftOut),
    ...(layer ? writeLayer(layer) : ["Layer: not told"]),
  ];
}
