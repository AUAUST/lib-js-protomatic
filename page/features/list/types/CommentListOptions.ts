import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Standing } from "#page/authoring/tracking";

export interface CommentListOptions {
  /**
   * Whether a comment has an element, not showing though this page shows
   * its variant.
   */
  isAway(comment: PageComment): boolean;
  /**
   * Where it is, seen from this page.
   */
  standingOf(comment: PageComment): Standing;
  /**
   * What tells where each stands.
   */
  book: Pick<
    CommentBook<PageComment>,
    | "answerTo"
    | "describeLastSaid"
    | "isDone"
    | "isWaiting"
    | "judgement"
    | "judging"
  >;
  summarize(comment: PageComment): string;
  /**
   * What the list opens beside, unless its author moved it.
   */
  anchor(): DOMRect;
  onOpen(id: string): void;
}
