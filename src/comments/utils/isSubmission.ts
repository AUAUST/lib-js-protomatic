import { isPlainObject, isString } from "@auaust/toolkit";

import type { SavedEntry, Submission } from "#comments/types";

function isEntry(
  value: unknown,
): value is SavedEntry & Record<string, unknown> {
  return isPlainObject(value) && isString(value.id) && value.id !== "";
}

export function isSubmission(value: unknown): value is Submission {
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
