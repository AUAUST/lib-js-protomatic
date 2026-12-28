import { isPlainObject, isString } from "@auaust/toolkit";

import type { PageComment } from "../types/PageComment.ts";
import type { Session, Submission, Visit } from "../types/Submission.ts";

type LaterKey = "changed" | "reactions" | "source";

/**
 * Without the keys that did not exist when it was saved.
 */
type SavedComment = Omit<PageComment, LaterKey> &
  Partial<Pick<PageComment, LaterKey>>;

interface CommentFile {
  sessions: readonly Session[];
  visits: readonly Visit[];
  comments: readonly SavedComment[];
  /**
   * Missing where the server knows of none.
   */
  handled?: Readonly<Record<string, string>>;
}

export function isCommentFile(value: unknown): value is CommentFile {
  return (
    isPlainObject(value) &&
    [value.sessions, value.visits, value.comments].every(Array.isArray) &&
    (value.handled === undefined || isPlainObject(value.handled))
  );
}

function isComplete(comment: SavedComment): boolean {
  return (
    isString(comment.page) &&
    (comment.element === null ||
      (isPlainObject(comment.element) && isString(comment.element.path)))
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
              changed: comment.changed ?? "",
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
