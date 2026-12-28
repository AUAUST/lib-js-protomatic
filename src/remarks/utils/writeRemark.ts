import { joinNote, readRemark, type NoteFile, type SavedNote } from "#notes";
import { writeLayer } from "#remarks/utils/writeLayer.ts";
import { writeMoment } from "#reports";

export function writeRemark(
  saved: SavedNote,
  file: NoteFile,
): readonly string[] {
  const { comment, visit } = joinNote(saved, file, readRemark);

  const { id, draft, text, layer } = comment;

  return [
    "",
    `## ${id}${draft ? ", its author may still be writing it" : ""}`,
    "",
    text,
    "",
    `Page: ${visit.address || "not told"}, ${writeMoment(comment)}`,
    ...(layer ? writeLayer(layer) : ["Layer: not told"]),
  ];
}
