import { isPlainObject, isString } from "@auaust/toolkit";

import type { PageComment } from "../types/PageComment.ts";

type LaterKey = "changed" | "reactions" | "source";

/**
 * Without the keys that did not exist when it was saved.
 */
type SavedComment = Omit<PageComment, LaterKey> &
  Partial<Pick<PageComment, LaterKey>>;

function isSaved(value: unknown): value is SavedComment {
  return (
    isPlainObject(value) &&
    isString(value.page) &&
    (value.element === null ||
      (isPlainObject(value.element) && isString(value.element.path)))
  );
}

export function completeComment(saved: unknown): PageComment | null {
  return isSaved(saved)
    ? {
        ...saved,
        changed: saved.changed ?? "",
        reactions: saved.reactions ?? [],
        source: saved.source ?? null,
      }
    : null;
}
