import { isPlainObject, isString } from "@auaust/toolkit";

import type { PageComment } from "../types/PageComment.ts";
import type { Session, Submission, Visit } from "../types/Submission.ts";

type LaterKey = "reactions" | "source";

/**
 * Without the keys that did not exist when it was saved.
 */
type SavedComment = Omit<PageComment, LaterKey> &
  Partial<Pick<PageComment, LaterKey>>;

interface CommentFile {
  sessions: readonly Session[];
  visits: readonly Visit[];
  comments: readonly SavedComment[];
}

export function isCommentFile(value: unknown): value is CommentFile {
  return (
    isPlainObject(value) &&
    [value.sessions, value.visits, value.comments].every(Array.isArray)
  );
}

function isComplete(comment: SavedComment): boolean {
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
            comment: {
              ...comment,
              reactions: comment.reactions ?? [],
              source: comment.source ?? null,
            },
            visit,
            session,
          },
        ]
      : [];
  });
}
