import { answerTo, readTakenBack } from "#exchange";
import type { Note, Saved } from "#page/authoring/client";

/**
 * Whether the next Send has something to tell of a note: one not done, or a
 * choice told and taken back.
 */
export function isWaiting(
  note: Note,
  { answers, sent, told }: Pick<Saved<Note>, "answers" | "sent" | "told">,
): boolean {
  const isUntold = (
    answerTo(note, answers)?.state !== "done" ||
    readTakenBack(note, answers, told) !== null
  );

  return isUntold && sent[note.id] !== note.changed;
}
