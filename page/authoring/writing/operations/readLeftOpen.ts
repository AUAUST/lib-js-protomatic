import { isPlainObject } from "@auaust/toolkit";

import { isSubmission, readSubmission, type SavedNote } from "#notes";
import type { Note } from "#page/authoring/client";
import type { TextStore } from "#page/authoring/keeping";
import type { LeftOpen } from "#page/authoring/writing/types";

/**
 * What was left open under `key`, `null` when nothing readable was. One an
 * earlier version left is read as this one writes it.
 */
export function readLeftOpen<Kept extends Note>(
  tab: TextStore,
  key: string,
  read: (saved: SavedNote) => Kept,
): LeftOpen<Kept> | null {
  try {
    const left: LeftOpen<Kept> | null = JSON.parse(tab.getItem(key) ?? "null");

    return isPlainObject(left) && isSubmission(left?.submission)
      ? { ...left, submission: readSubmission(left.submission, read) }
      : null;
  } catch {
    return null;
  }
}
