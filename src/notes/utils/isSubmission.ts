import { isPlainObject, isString } from "@auaust/toolkit";

import type { SavedEntry, SavedSubmission } from "#notes/types";

function isEntry(
  value: unknown,
): value is SavedEntry & Record<string, unknown> {
  return isPlainObject(value) && isString(value.id) && value.id !== "";
}

export function isSubmission(value: unknown): value is SavedSubmission {
  if (!isPlainObject(value)) {
    return false;
  }

  const { comment, visit, session } = value;

  return (
    isEntry(comment) &&
    isEntry(visit) &&
    isEntry(session) &&
    comment.visit === visit.id &&
    visit.session === session.id
  );
}
