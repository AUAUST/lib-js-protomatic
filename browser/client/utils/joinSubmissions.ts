import { isPlainObject, isString } from "@auaust/toolkit";

import type { PageComment } from "../types/PageComment.ts";
import type { Session, Submission, Visit } from "../types/Submission.ts";

interface CommentFile {
  sessions: readonly Session[];
  visits: readonly Visit[];
  comments: readonly PageComment[];
}

export function isCommentFile(value: unknown): value is CommentFile {
  return (
    isPlainObject(value) &&
    [value.sessions, value.visits, value.comments].every(Array.isArray)
  );
}

function isComplete(comment: PageComment): boolean {
  return (
    isString(comment.page) &&
    isPlainObject(comment.element) &&
    isString(comment.element.path)
  );
}

export function joinSubmissions({
  sessions,
  visits,
  comments,
}: CommentFile): readonly Submission[] {
  return comments.filter(isComplete).flatMap((comment) => {
    const visit = visits.find(({ id }) => id === comment.visit);

    const session = sessions.find(({ id }) => id === visit?.session);

    return visit && session
      ? [
          {
            comment,
            visit,
            session,
          },
        ]
      : [];
  });
}
