import { isAwaiting } from "#page/authoring/comments";
import type { PageComment } from "#page/authoring/client";
import type { CommentListOptions, Turn } from "#page/features/list/types";

/**
 * Whose turn it is in a comment.
 */
export function turnOf(
  comment: PageComment,
  {
    answerTo,
    isDone,
    isWaiting,
    judging,
  }: Pick<
    CommentListOptions["book"],
    "answerTo" | "isDone" | "isWaiting" | "judging"
  >,
): Turn {
  if (isAwaiting(answerTo(comment)) || judging(comment) === "due") {
    return "author";
  }

  if (isWaiting(comment)) {
    return "send";
  }

  return isDone(comment) ? "nobody" : "agent";
}
