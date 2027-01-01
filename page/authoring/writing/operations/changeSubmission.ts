import { readNextChange } from "#page/authoring/comments";
import { dateReplies } from "#page/authoring/writing/utils/dateReplies.ts";
import type { Note, Submission } from "#page/authoring/client";

/**
 * What is written once its author changed it now, a reply they changed and a
 * judgement they gave taking the same date.
 */
export function changeSubmission<Kept extends Note>(
  written: Submission<Kept>,
  change: Partial<Kept>,
): Submission<Kept> {
  const { changed: former, replies } = written.comment;

  const changed = readNextChange(former);

  const comment = { ...written.comment, ...change };

  const { judgement } = comment;

  return {
    ...written,
    comment: {
      ...comment,
      changed,
      replies: dateReplies(comment.replies, replies, changed),
      judgement: judgement?.changed === ""
        ? { ...judgement, changed }
        : judgement,
    },
  };
}
