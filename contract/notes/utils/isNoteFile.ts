import { isArray, isPlainObject } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import type { NoteFile } from "#notes/types";

export function isNoteFile(value: unknown): value is NoteFile {
  return (
    isPlainObject(value) &&
    every([value.sessions, value.visits, value.comments], isArray)
  );
}
