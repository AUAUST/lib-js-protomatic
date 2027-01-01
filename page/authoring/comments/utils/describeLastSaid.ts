import { last } from "@auaust/toolkit/array";

import { readExchange, type Answers } from "#exchange";
import { writeEntry } from "#page/authoring/comments/utils/writeEntry.ts";
import type { Note } from "#page/authoring/client";

/**
 * The last thing said of a note as its author reads it, `""` when nothing was.
 */
export function describeLastSaid(note: Note, answers: Answers): string {
  const said = last(readExchange(note, answers));

  return said ? writeEntry(said) : "";
}
