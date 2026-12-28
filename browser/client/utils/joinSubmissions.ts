import { isPlainObject } from "@auaust/toolkit";

import type { Note } from "../types/Note.ts";
import type { Session, Submission, Visit } from "../types/Submission.ts";

interface CommentFile {
  sessions: readonly Session[];
  visits: readonly Visit[];
  comments: readonly unknown[];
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

export function joinSubmissions<Kept extends Note>(
  { sessions, visits, comments }: CommentFile,
  complete: (saved: unknown) => Kept | null,
): readonly Submission<Kept>[] {
  return comments.flatMap((saved) => {
    const comment = complete(saved);

    const visit = visits.find(({ id }) => id === comment?.visit);

    const session = sessions.find(({ id }) => id === visit?.session);

    return comment && visit && session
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
