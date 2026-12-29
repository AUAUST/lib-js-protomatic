import type { Answer } from "#exchange";
import type { PageComment } from "#page/authoring/client";

export interface CommentListOptions {
  /**
   * Whether a comment has an element, not showing in this page where it was left.
   */
  isAway(comment: PageComment): boolean;
  /**
   * Whether it waits for nobody, which lists it apart.
   */
  isDone(comment: PageComment): boolean;
  /**
   * What an agent answered to it as it stands, `null` when nothing.
   */
  answerTo(comment: PageComment): Answer | null;
  summarize(comment: PageComment): string;
  /**
   * What the list opens beside, unless its author moved it.
   */
  anchor(): DOMRect;
  onOpen(id: string): void;
}
