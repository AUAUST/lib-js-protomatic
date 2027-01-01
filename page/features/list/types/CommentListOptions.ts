import type { Answer, Judging } from "#exchange";
import type { PageComment } from "#page/authoring/client";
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
   * Whether it waits for nobody, which lists it apart.
   */
  isDone(comment: PageComment): boolean;
  /**
   * What one an agent handled waits for, `null` when there is nothing to judge.
   */
  judging(comment: PageComment): Judging | null;
  /**
   * What an agent answered to it as it stands, `null` when nothing.
   */
  answerTo(comment: PageComment): Answer | null;
  /**
   * The last thing said of it and by whom, `""` when nothing was.
   */
  describeLastSaid(comment: PageComment): string;
  summarize(comment: PageComment): string;
  /**
   * What the list opens beside, unless its author moved it.
   */
  anchor(): DOMRect;
  onOpen(id: string): void;
}
