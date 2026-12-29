import type { PageComment } from "#page/authoring/client";

export interface CommentGroup {
  title: string;
  comments: readonly PageComment[];
}
