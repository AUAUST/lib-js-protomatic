import type { PageComment } from "#page/authoring/client";

export interface CommentListOptions {
  /**
   * Whether a comment has an element, not showing in this page where it was left.
   */
  isAway(comment: PageComment): boolean;
  /**
   * Whether the agent acted on it, which lists it apart.
   */
  isHandled(comment: PageComment): boolean;
  summarize(comment: PageComment): string;
  /**
   * What the list opens beside, unless its author moved it.
   */
  anchor(): DOMRect;
  onOpen(id: string): void;
}
