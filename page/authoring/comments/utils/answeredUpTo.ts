import { some } from "@auaust/toolkit/array";

import { readExchange, type Answers } from "#exchange";
import type { Note } from "#page/authoring/client";

/**
 * The version of a note last answered, `null` when nothing was said of it.
 */
export function answeredUpTo(note: Note, answers: Answers): string | null {
  const isAnswered = some(readExchange(note, answers), ({ speaker }) => {
    return speaker === "agent";
  });

  return isAnswered ? (answers[note.id]?.changed ?? null) : null;
}
