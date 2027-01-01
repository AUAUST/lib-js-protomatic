import { filter } from "@auaust/toolkit/array";

import { isAwaiting, type CommentBook } from "#page/authoring/comments";
import type { PageComment } from "#page/authoring/client";
import type { CommentPlaces } from "#page/features/commenting/apis";

/**
 * How many comments await their author, wherever they stand: the questions, and
 * those handled, to keep or drop.
 */
export function countDue(
  { all, answerTo }: Pick<CommentBook<PageComment>, "all" | "answerTo">,
  { listHandled }: Pick<CommentPlaces, "listHandled">,
): { questions: number; handled: number } {
  return {
    questions: filter(all(), (comment) => isAwaiting(answerTo(comment))).length,
    handled: listHandled().length,
  };
}
