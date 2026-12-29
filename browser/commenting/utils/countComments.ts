import type { PageComment } from "../../client/index.ts";

export function countComments(comments: readonly PageComment[]): string {
  return comments.length === 1 ? "1 comment" : `${comments.length} comments`;
}
