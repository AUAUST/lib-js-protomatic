import { isArray, isPlainObject } from "@auaust/toolkit";

import { isSubmission } from "#notes";
import type { Note } from "#page/authoring/client";
import type { LeftOpen } from "#page/authoring/writing/types";

/**
 * What was left open under `key`, `null` when nothing readable was, one an
 * earlier version left included.
 */
export function readLeftOpen<Kept extends Note>(
  key: string,
): LeftOpen<Kept> | null {
  try {
    const left: LeftOpen<Kept> | null = JSON.parse(
      sessionStorage.getItem(key) ?? "null",
    );

    return isPlainObject(left) &&
      isSubmission(left?.submission) &&
      isArray(left?.submission.comment.replies)
      ? left
      : null;
  } catch {
    return null;
  }
}
