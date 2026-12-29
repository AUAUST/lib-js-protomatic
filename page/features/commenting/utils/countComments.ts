import type { PageComment } from "#page/authoring/client";

export function countComments(comments: readonly PageComment[]): string {
  return comments.length === 1 ? "1 comment" : `${comments.length} comments`;
}
