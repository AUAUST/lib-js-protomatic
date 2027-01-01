import { filter, find } from "@auaust/toolkit/array";

import { isAwaiting, type CommentBook } from "#page/authoring/comments";
import type { PageComment } from "#page/authoring/client";

/**
 * The comment, among those left at a place, that what its author does there goes
 * to: one awaiting them first, `null` when a new one is due.
 */
export function findLeft(
  comments: readonly PageComment[],
  variant: string | null,
  {
    answerTo,
    isGrowing,
  }: Pick<CommentBook<PageComment>, "answerTo" | "isGrowing">,
): PageComment | null {
  const shown = filter(comments, (comment) => {
    return variant === null || comment.variant === variant;
  });

  return (
    find(shown, (comment) => isAwaiting(answerTo(comment))) ??
    find(shown, isGrowing) ??
    null
  );
}
